import axios from "axios";
import config from "../config";
import { getToken } from "./auth";

const api = axios.create({
  baseURL: config.API_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(async (reqConfig) => {
  try {
    const token = await getToken();
    reqConfig.headers.Authorization = `Bearer ${token}`;
  } catch {
    // No token available — will be handled by 401 response
  }
  return reqConfig;
});

export const taskApi = {
  getAll: () => api.get("/tasks"),
  getOne: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post("/tasks", data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  delete: (id) => api.delete(`/tasks/${id}`),
};

export default api;
