import axios from 'axios';
import Constants from 'expo-constants';

const BACKEND_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL;

const api = axios.create({
  baseURL: BACKEND_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const chatAPI = {
  sendMessage: async (message: string, sessionId?: string) => {
    const response = await api.post('/api/chat', { message, session_id: sessionId });
    return response.data;
  }
};

export const writeAPI = {
  generateContent: async (text: string, mode: string, sessionId?: string) => {
    const response = await api.post('/api/write', { text, mode, session_id: sessionId });
    return response.data;
  }
};

export const dataAPI = {
  getPricing: async () => {
    const response = await api.get('/api/pricing');
    return response.data;
  },
  getTestimonials: async () => {
    const response = await api.get('/api/testimonials');
    return response.data;
  },
  getComparison: async () => {
    const response = await api.get('/api/comparison');
    return response.data;
  },
  saveDemoRequest: async (email: string, feature: string) => {
    const response = await api.post('/api/demo-request', { email, feature });
    return response.data;
  }
};

export default api;