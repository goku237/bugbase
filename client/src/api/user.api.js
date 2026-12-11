import api from "./axios";

export const getUsers = () => api.get("/users");
export const getUserById = (id) => api.get(`/users/${id}`);
export const updateUserRole = (id, role) => api.put(`/users/${id}/role`, { role });
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const getDashboardStats = () => api.get("/users/dashboard/stats");
export const getAuditLogs = () => api.get("/audit-logs");
