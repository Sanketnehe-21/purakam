import axios from 'axios';
import Constants from 'expo-constants';

// Resolve API base URL from multiple sources (priority order):
// 1. runtime environment variable `process.env.EXPO_PUBLIC_API_URL` (for local overrides)
// 2. Expo config extra (app.json -> extra.apiUrl)
// 3. fallback to localhost API
const expoExtra = (Constants.manifest && Constants.manifest.extra) || (Constants.expoConfig && Constants.expoConfig.extra) || {};
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  expoExtra.apiUrl ||
  'http://127.0.0.1:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

export default apiClient;
