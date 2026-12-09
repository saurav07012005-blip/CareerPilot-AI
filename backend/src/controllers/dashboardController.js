import { getStudentDashboard } from '../services/dashboardService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getDashboard = asyncHandler(async (req, res) => {
  const data = await getStudentDashboard(req.user);
  return sendSuccess(res, data);
});
