import axios from "axios";

export const instance = axios.create({
  withCredentials: true,
  baseURL: import.meta.env.VITE_API_URL || "/api"
});


instance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
   if (
      error.response &&
      error.response.status === 401 && 
      originalRequest &&
      !originalRequest._isRetry
    ) {
      originalRequest._isRetry = true;
      try {
        await instance.post("/auth/refresh");
        return instance.request(originalRequest);
      } catch (refreshError) {
        console.error("AUTH ERROR: Не удалось обновить токен", refreshError);
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);
