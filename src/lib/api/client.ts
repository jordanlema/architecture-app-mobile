import axios, { isAxiosError } from 'axios';

import { toApiError } from '@/lib/api/error';
import { logout, useSessionStore } from '@/lib/session';

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 15000,
  headers: {
    // Necesario para saltarse la página de advertencia de ngrok en desarrollo.
    'ngrok-skip-browser-warning': 'true',
  },
});

api.interceptors.request.use((config) => {
  const session = useSessionStore.getState().session;
  if (session) config.headers.Authorization = `Bearer ${session.token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const apiError = toApiError(error);

    const session = useSessionStore.getState().session;
    const request = isAxiosError(error) ? error.config : undefined;

    if (
      apiError.status === 401 &&
      session &&
      !request?.signal?.aborted &&
      request?.headers.get('Authorization') === `Bearer ${session.token}`
    ) {
      logout().catch(() => undefined);
    }

    return Promise.reject(apiError);
  },
);
