import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL
const BASE_URL = 'http://172.20.10.2:5000/api';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      // If AsyncStorage fails, proceed without the token
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove(['token', 'user']);
    }
    return Promise.reject(error);
  },
);

export default api;