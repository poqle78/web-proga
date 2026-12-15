
import axios from 'axios';

export const instance = axios.create({
    baseURL: '/api',
    withCredentials: true
});

const AUTH_URLS = [
    '/auth/login',
    '/auth/register',
    '/auth/refresh',
    '/auth/logout'
];

let refreshPromise = null;
let isRedirectingToLogin = false;

const refreshSession = () => {
    if (!refreshPromise) {
        refreshPromise = instance.post('/auth/refresh')
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
};

instance.interceptors.response.use(
    response => response,

    async error => {
        const originalRequest = error.config;

        const isAuthRequest = AUTH_URLS.some(url =>
            originalRequest?.url?.includes(url)
        );

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._isRetry &&
            !isAuthRequest
        ) {
            originalRequest._isRetry = true;

            try {
                await refreshSession();
                return instance.request(originalRequest);
            } catch (refreshError) {
                if (
                    typeof window !== 'undefined' &&
                    !isRedirectingToLogin
                ) {
                    isRedirectingToLogin = true;
                    window.dispatchEvent(
                        new CustomEvent('auth:logout')
                    );
                    window.location.assign('/login');
                }

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);
