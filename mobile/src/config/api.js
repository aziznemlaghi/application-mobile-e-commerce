// src/config/api.js
// ⚠️ Adapter l'adresse IP selon votre environnement :
//   - Émulateur Android  : 10.0.2.2
//   - Émulateur iOS      : localhost
//   - Appareil physique  : adresse IP locale de votre machine (ex: 192.168.1.x)

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const BASE_URL = 'http://10.0.2.2:5000/api';

// Instance Axios avec intercepteur JWT
const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
