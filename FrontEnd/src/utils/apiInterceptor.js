import api from "./api.js";
import AuthService from "./authService.js";

api.interceptors.request.use(
  (config) => {
    const token = AuthService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      AuthService.logout();
      if (window.location.hash !== "#/login") {
        window.location.hash = "/login";
      }
    }
    return Promise.reject(error);
  }
);
