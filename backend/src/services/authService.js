import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env, isSmtpConfigured } from '../config/env.js';
import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { sendEmail } from '../providers/smtpProvider.js';
import { Errors } from '../utils/AppError.js';
import { generateRandomToken, hashToken } from '../utils/crypto.js';

const BCRYPT_ROUNDS = 12;

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      email: user.email
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

function signRefreshToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      type: 'refresh'
    },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );
}

function computeRefreshExpiry() {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

export function setAuthCookies(res, accessToken, refreshToken) {
  const baseOpts = {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSecure ? 'none' : 'lax',
    path: '/'
  };
  res.cookie('cp_access_token', accessToken, {
    ...baseOpts,
    maxAge: 15 * 60 * 1000
  });
  if (refreshToken) {
    res.cookie('cp_refresh_token', refreshToken, {
      ...baseOpts,
      maxAge: 7 * 24 * 60 * 60 * 1000
    });
  }
}

export function clearAuthCookies(res) {
  const baseOpts = {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSecure ? 'none' : 'lax',
    path: '/'
  };
  res.clearCookie('cp_access_token', baseOpts);
  res.clearCookie('cp_refresh_token', baseOpts);
}

export async function registerStudent(input, userAgent = '') {
  const normalizedEmail = input.email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw Errors.conflict('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const smtpConfigured = isSmtpConfigured();

  let rawVerifyToken = null;
  let verifyTokenHash = null;
  let verifyExpiresAt = null;

  if (smtpConfigured) {
    rawVerifyToken = generateRandomToken(32);
    verifyTokenHash = hashToken(rawVerifyToken);
    verifyExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  }

  const user = new User({
    name: input.name,
    email: normalizedEmail,
    passwordHash,
    role: 'student', // Public registration is strictly student-only
    emailVerifyTokenHash: verifyTokenHash,
    emailVerifyExpiresAt: verifyExpiresAt,
    college: input.college,
    degree: input.degree,
    branch: input.branch,
    graduationYear: input.graduationYear,
    cgpa: input.cgpa,
    preferredRole: input.preferredRole,
    skills: input.skills || [],
    location: input.location || '',
    portfolioUrl: input.portfolioUrl || '',
    githubUrl: input.githubUrl || '',
    linkedinUrl: input.linkedinUrl || ''
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: computeRefreshExpiry(),
    userAgent: String(userAgent).slice(0, 200)
  });

  await user.save();

  let verificationEmailStatus = {
    sent: false,
    status: 'not_configured',
    message: 'SMTP is not configured on this server; email verification is disabled.'
  };

  if (smtpConfigured && rawVerifyToken) {
    const verifyUrl = `${env.clientOrigins[0]}/login?verifyToken=${rawVerifyToken}`;
    verificationEmailStatus = await sendEmail({
      to: user.email,
      subject: 'Verify your CareerPilot AI account',
      text: `Welcome to CareerPilot AI! Verify your email using this link: ${verifyUrl}`,
      html: `<p>Welcome to <strong>CareerPilot AI</strong>!</p><p>Verify your email by clicking <a href="${verifyUrl}">Verify Email</a>.</p>`
    });
  }

  await Notification.create({
    userId: user._id,
    type: 'system',
    title: 'Welcome to CareerPilot AI',
    body: 'Complete your profile, upload your first resume, or build one using our ATS templates to get started.'
  });

  return {
    user: user.toSafeProfile(),
    accessToken,
    refreshToken,
    verification: verificationEmailStatus
  };
}

export async function loginUser({ email, password }, userAgent = '') {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash +refreshTokens');

  if (!user) {
    throw Errors.unauthorized('Invalid email or password');
  }
  if (!user.isActive) {
    throw Errors.forbidden('Your account has been deactivated. Contact an administrator.');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw Errors.unauthorized('Invalid email or password');
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  const now = new Date();
  user.refreshTokens = (user.refreshTokens || [])
    .filter((t) => t.expiresAt > now)
    .slice(-4);
  user.refreshTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: computeRefreshExpiry(),
    userAgent: String(userAgent).slice(0, 200)
  });
  user.lastActiveAt = now;
  await user.save();

  return {
    user: user.toSafeProfile(),
    accessToken,
    refreshToken
  };
}

export async function refreshSession(rawRefreshToken, userAgent = '') {
  if (!rawRefreshToken) {
    throw Errors.unauthorized('Refresh token is missing');
  }

  let payload;
  try {
    payload = jwt.verify(rawRefreshToken, env.jwtRefreshSecret);
  } catch {
    throw Errors.unauthorized('Refresh token is invalid or expired');
  }

  const user = await User.findById(payload.sub).select('+refreshTokens');
  if (!user || !user.isActive) {
    throw Errors.unauthorized('Account unavailable');
  }

  const incomingHash = hashToken(rawRefreshToken);
  const now = new Date();
  const matchingIndex = (user.refreshTokens || []).findIndex(
    (t) => t.tokenHash === incomingHash && t.expiresAt > now
  );

  if (matchingIndex === -1) {
    throw Errors.unauthorized('Refresh token has expired or been revoked');
  }

  // Rotate refresh token (single-use)
  user.refreshTokens.splice(matchingIndex, 1);
  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);
  user.refreshTokens = user.refreshTokens.filter((t) => t.expiresAt > now).slice(-4);
  user.refreshTokens.push({
    tokenHash: hashToken(newRefreshToken),
    expiresAt: computeRefreshExpiry(),
    userAgent: String(userAgent).slice(0, 200)
  });
  user.lastActiveAt = now;
  await user.save();

  return {
    user: user.toSafeProfile(),
    accessToken: newAccessToken,
    refreshToken: newRefreshToken
  };
}

export async function logoutUser(userId, rawRefreshToken) {
  if (!userId) return;
  if (rawRefreshToken) {
    const incomingHash = hashToken(rawRefreshToken);
    await User.updateOne(
      { _id: userId },
      { $pull: { refreshTokens: { tokenHash: incomingHash } } }
    );
  }
}

export async function requestPasswordReset(email) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+resetTokenHash +resetTokenExpiresAt');

  if (!isSmtpConfigured()) {
    // Still avoid leaking whether email exists, while being honest about SMTP state
    return {
      accepted: false,
      smtpConfigured: false,
      message:
        'SMTP email delivery is not configured on this server. Password reset emails cannot be sent until SMTP is configured.'
    };
  }

  if (user && user.isActive) {
    const rawToken = generateRandomToken(32);
    user.resetTokenHash = hashToken(rawToken);
    user.resetTokenExpiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 mins
    await user.save();

    const resetUrl = `${env.clientOrigins[0]}/reset-password?token=${rawToken}`;
    const delivery = await sendEmail({
      to: user.email,
      subject: 'CareerPilot AI - Password Reset Request',
      text: `Reset your password using this single-use link (expires in 30 minutes): ${resetUrl}`,
      html: `<p>Use this single-use link to reset your CareerPilot AI password (valid for 30 minutes):</p><p><a href="${resetUrl}">Reset Password</a></p>`
    });

    if (!delivery.sent) {
      return {
        accepted: false,
        smtpConfigured: true,
        message: 'Failed to send password reset email via configured SMTP provider.'
      };
    }
  }

  return {
    accepted: true,
    smtpConfigured: true,
    message: 'If an active account matches that email, a single-use password reset link has been sent.'
  };
}

export async function resetPassword({ token, password }) {
  const tokenHash = hashToken(token);
  const now = new Date();

  const user = await User.findOne({
    resetTokenHash: tokenHash,
    resetTokenExpiresAt: { $gt: now }
  }).select('+resetTokenHash +resetTokenExpiresAt +passwordHash +refreshTokens');

  if (!user) {
    throw Errors.badRequest('Password reset token is invalid, expired, or has already been used.');
  }

  user.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  user.resetTokenHash = null;
  user.resetTokenExpiresAt = null;
  user.refreshTokens = []; // Revoke all active refresh sessions
  await user.save();

  return { message: 'Password reset successful. You can now sign in with your new password.' };
}

export async function verifyEmailToken(token) {
  if (!isSmtpConfigured()) {
    throw Errors.badRequest('SMTP is not configured on this server; email verification is unavailable.');
  }
  const tokenHash = hashToken(token);
  const now = new Date();
  const user = await User.findOne({
    emailVerifyTokenHash: tokenHash,
    emailVerifyExpiresAt: { $gt: now }
  }).select('+emailVerifyTokenHash +emailVerifyExpiresAt');

  if (!user) {
    throw Errors.badRequest('Email verification token is invalid or expired.');
  }

  user.emailVerifiedAt = now;
  user.emailVerifyTokenHash = null;
  user.emailVerifyExpiresAt = null;
  await user.save();

  return { verified: true, emailVerifiedAt: user.emailVerifiedAt };
}
