import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const memberAPI = {
  getMe: () => api.get('/me'),
  getAll: () => api.get('/members'),
};

export const boardAPI = {
  getAll: () => api.get('/boards'),
  create: (data) => api.post('/boards', data),
  get: (id) => api.get(`/boards/${id}`),
  update: (id, data) => api.put(`/boards/${id}`, data),
  delete: (id) => api.delete(`/boards/${id}`),
  addMember: (id, memberId) => api.post(`/boards/${id}/members`, { memberId }),
  removeMember: (id, memberId) => api.delete(`/boards/${id}/members/${memberId}`),
  getActivity: (id) => api.get(`/boards/${id}/activity`),
  search: (id, params) => api.get(`/boards/${id}/search`, { params }),
};

export const listAPI = {
  create: (data) => api.post('/lists', data),
  update: (id, data) => api.put(`/lists/${id}`, data),
  delete: (id) => api.delete(`/lists/${id}`),
  reorder: (lists) => api.post('/lists/reorder', { lists }),
};

export const cardAPI = {
  create: (data) => api.post('/cards', data),
  get: (id) => api.get(`/cards/${id}`),
  update: (id, data) => api.put(`/cards/${id}`, data),
  delete: (id) => api.delete(`/cards/${id}`),
  reorder: (cards) => api.post('/cards/reorder', { cards }),
  addLabel: (id, labelId) => api.post(`/cards/${id}/labels`, { labelId }),
  removeLabel: (id, labelId) => api.delete(`/cards/${id}/labels/${labelId}`),
  addMember: (id, memberId) => api.post(`/cards/${id}/members`, { memberId }),
  removeMember: (id, memberId) => api.delete(`/cards/${id}/members/${memberId}`),
  createChecklist: (id, title) => api.post(`/cards/${id}/checklists`, { title }),
  deleteChecklist: (id, clId) => api.delete(`/cards/${id}/checklists/${clId}`),
  addItem: (id, clId, text) => api.post(`/cards/${id}/checklists/${clId}/items`, { text }),
  updateItem: (id, clId, itemId, data) => api.put(`/cards/${id}/checklists/${clId}/items/${itemId}`, data),
  deleteItem: (id, clId, itemId) => api.delete(`/cards/${id}/checklists/${clId}/items/${itemId}`),
  addComment: (id, text) => api.post(`/cards/${id}/comments`, { text }),
  updateComment: (id, cId, text) => api.put(`/cards/${id}/comments/${cId}`, { text }),
  deleteComment: (id, cId) => api.delete(`/cards/${id}/comments/${cId}`),
  addAttachment: (id, fd) => api.post(`/cards/${id}/attachments`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteAttachment: (id, aId) => api.delete(`/cards/${id}/attachments/${aId}`),
};

export default api;
