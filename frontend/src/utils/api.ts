import axios from "axios";
import { useAuthStore } from "@/store/authStore";

const api = axios.create({ baseURL: "/api", timeout: 120_000 });

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(res => res, async (error) => {
  const orig = error.config;
  if (error.response?.status === 401 && !orig._retry) {
    orig._retry = true;
    const { refreshToken, setTokens, logout } = useAuthStore.getState();
    if (refreshToken) {
      try {
        const { data } = await axios.post("/api/auth/refresh", null, { params: { refresh_token: refreshToken } });
        setTokens(data.access_token, data.refresh_token);
        orig.headers.Authorization = `Bearer ${data.access_token}`;
        return api(orig);
      } catch { logout(); }
    }
  }
  return Promise.reject(error);
});

export default api;
