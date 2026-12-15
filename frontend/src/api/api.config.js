import axios from "axios";

export const instance = axios.create({
    withCredentials: true,
    baseURL: import.meta.env.VITE_API_URL || "/api"
});

const AUTH_URLS = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"];

let refreshPromise = null;
let isRedirectingToLogin = false; // Защита от множественных редиректов

const refreshSession = () => {
    if (!refreshPromise) {
        refreshPromise = instance.post("/auth/refresh").finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
};

instance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const isAuthRequest = AUTH_URLS.some((url) => originalRequest?.url?.includes(url));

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

                if (!isRedirectingToLogin && window.location.pathname !== "/login") {
                    isRedirectingToLogin = true;
                    window.dispatchEvent(new CustomEvent('auth:logout'));
                }
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);
