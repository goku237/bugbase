import api from "./axios";

export const getAttachmentsByBug = (bugId) =>
  api.get(`/attachments/${bugId}`);

export const uploadAttachment = (bugId, formData) =>
  api.post(`/attachments/${bugId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
