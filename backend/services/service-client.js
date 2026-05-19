export function createServiceError(error, fallbackMessage) {
  const statusCode = error.response?.status || 502;
  const message = error.response?.data?.message || fallbackMessage;
  const serviceError = new Error(message);
  serviceError.statusCode = statusCode;
  return serviceError;
}

export async function requestService(operation, fallbackMessage) {
  try {
    return await operation();
  } catch (error) {
    throw createServiceError(error, fallbackMessage);
  }
}
