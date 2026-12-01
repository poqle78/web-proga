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
        const response = await instance.post("/auth/refresh");
        
        if (response.status === 401) {
          throw new Error("Не удалось обновить токен"); 
        }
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
