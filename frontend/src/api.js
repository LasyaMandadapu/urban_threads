
import axios from "axios";
import Cookies from "js-cookie";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach access token to every API request
api.interceptors.request.use(
  (config) => {
    const accessToken = Cookies.get("access");

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Automatically refresh expired access tokens
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/api/users/login/") &&
      !originalRequest.url?.includes("/api/users/register/") &&
      !originalRequest.url?.includes("/api/users/logout/") &&
      !originalRequest.url?.includes("/api/users/token/refresh/")
    ) {
      originalRequest._retry = true;

      try {
        const refreshToken = Cookies.get("refresh");

        if (!refreshToken) {
          Cookies.remove("access");
  Cookies.remove("refresh");
  return Promise.reject(error);
        }

        const response = await axios.post(
          `${BASE_URL}/api/users/token/refresh/`,
          { refresh: refreshToken }
        );

        const newAccess = response.data.access;
        const newRefresh = response.data.refresh;

        Cookies.set("access", newAccess, { expires: 1 });

        if (newRefresh) {
          Cookies.set("refresh", newRefresh, { expires: 30 });
        }

        originalRequest.headers.Authorization = `Bearer ${newAccess}`;

        return api(originalRequest);
      } catch (refreshError) {
  Cookies.remove("access");
  Cookies.remove("refresh");

  return Promise.reject(error);

      }
    }

    return Promise.reject(error);
  }
);

export default api;
