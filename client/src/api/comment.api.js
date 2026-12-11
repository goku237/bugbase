import api from "./axios";

export const getCommentsByBug = (bugId) => api.get(`/comments/${bugId}`);
export const addComment = (bugId, message) =>
  api.post(`/comments/${bugId}`, { message });
