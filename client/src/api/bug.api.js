import api from "./axios";

export const getBugs = (params = {}) => api.get("/bugs", { params });
export const getBugById = (id) => api.get(`/bugs/${id}`);
export const createBug = (data) => api.post("/bugs", data);
export const updateBug = (id, data) => api.put(`/bugs/${id}`, data);
export const deleteBug = (id) => api.delete(`/bugs/${id}`);
export const getBugStats = () => api.get("/bugs/stats/summary");
