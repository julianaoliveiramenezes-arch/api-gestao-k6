export const ENV = {
  BASE_URL: __ENV.BASE_URL || 'http://localhost:3000',
  API_USER: __ENV.API_USER || 'admin',
  API_PASSWORD: __ENV.API_PASSWORD || '123456',
  CLOSED_MAX_VUS: Number(__ENV.CLOSED_MAX_VUS || 10),
  OPEN_TARGET_RATE: Number(__ENV.OPEN_TARGET_RATE || 10),
  THINK_TIME_SECONDS: Number(__ENV.THINK_TIME_SECONDS || 1),
};

export function authHeaders(token) {
  return {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  };
}

export function jsonHeaders() {
  return {
    headers: {
      'Content-Type': 'application/json',
    },
  };
}
