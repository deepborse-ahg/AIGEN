export function sendSuccess(response, data, message, statusCode = 200) {
  return response.status(statusCode).json({
    success: true,
    data,
    message
  });
}
