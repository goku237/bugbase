import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api",
  timeout: 20000
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    if (status === 401 && typeof window !== "undefined") {
      const url = window.location.pathname;
      if (url !== "/login" && url !== "/register") {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    }
    const message =
      error.response?.data?.message ||
      error.response?.data?.errors?.[0]?.msg ||
      (error.code === "ECONNABORTED"
        ? "Request timed out. Please try again."
        : error.message === "Network Error"
          ? "Cannot reach the server. Is the backend running?"
          : "Something went wrong. Please try again.");
    return Promise.reject({ ...error, friendlyMessage: message });
  }
);

export default api;
