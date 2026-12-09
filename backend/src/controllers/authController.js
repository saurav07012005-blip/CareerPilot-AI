import * as authService from '../services/authService.js';
import { getUserProfile } from '../services/userService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerStudent(req.body, req.headers['user-agent']);
  authService.setAuthCookies(res, result.accessToken, result.refreshToken);
  return sendSuccess(
    res,
    {
      user: result.user,
      accessToken: result.accessToken,
      verification: result.verification
    },
    undefined,
    201
  );
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body, req.headers['user-agent']);
  authService.setAuthCookies(res, result.accessToken, result.refreshToken);
  return sendSuccess(res, {
    user: result.user,
    accessToken: result.accessToken
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const rawRefresh = req.cookies?.cp_refresh_token || req.body?.refreshToken;
  const result = await authService.refreshSession(rawRefresh, req.headers['user-agent']);
  authService.setAuthCookies(res, result.accessToken, result.refreshToken);
  return sendSuccess(res, {
    user: result.user,
    accessToken: result.accessToken
  });
});

export const logout = asyncHandler(async (req, res) => {
  const rawRefresh = req.cookies?.cp_refresh_token || req.body?.refreshToken;
  if (req.user) {
    await authService.logoutUser(req.user._id, rawRefresh);
  }
  authService.clearAuthCookies(res);
  return sendSuccess(res, { loggedOut: true });
});

export const me = asyncHandler(async (req, res) => {
  const profile = await getUserProfile(req.user._id);
  return sendSuccess(res, { user: profile });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.requestPasswordReset(req.body.email);
  return sendSuccess(res, result);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body);
  return sendSuccess(res, result);
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const result = await authService.verifyEmailToken(req.body.token);
  return sendSuccess(res, result);
});
