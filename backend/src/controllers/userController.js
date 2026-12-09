import * as userService from '../services/userService.js';
import { clearAuthCookies } from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getMe = asyncHandler(async (req, res) => {
  const profile = await userService.getUserProfile(req.user._id);
  return sendSuccess(res, { user: profile });
});

export const updateMe = asyncHandler(async (req, res) => {
  const profile = await userService.updateUserProfile(req.user._id, req.body);
  return sendSuccess(res, { user: profile });
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await userService.changeUserPassword(req.user._id, req.body);
  return sendSuccess(res, result);
});

export const exportMyData = asyncHandler(async (req, res) => {
  const exported = await userService.exportUserData(req.user._id);
  return sendSuccess(res, exported);
});

export const deleteMe = asyncHandler(async (req, res) => {
  const result = await userService.deleteUserAccount(req.user._id, req.body);
  clearAuthCookies(res);
  return sendSuccess(res, result);
});
