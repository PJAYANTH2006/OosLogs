import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export const getLogs = (params) => api.get('/logs', { params }).then((res) => res.data);
export const createLog = (payload) => api.post('/logs', payload).then((res) => res.data);
export const updateLog = (id, payload) => api.put(`/logs/${id}`, payload).then((res) => res.data);
export const deleteLog = (id) => api.delete(`/logs/${id}`).then((res) => res.data);
