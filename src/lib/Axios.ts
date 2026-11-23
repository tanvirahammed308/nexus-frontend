
import axios from "axios";

const api = axios.create({
  baseURL: "https://nest-test-api-d.vercel.app/api",
  headers: {
    Accept: "application/json",
  },
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("accessToken");

    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }
  }

  
  if (config.data instanceof FormData) {
    config.headers.delete("Content-Type");
  }

  return config;
});

export default api;
