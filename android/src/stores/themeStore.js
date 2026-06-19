import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_STORAGE_KEY = 'purakam_theme_mode';

const useThemeStore = create((set) => ({
  themeMode: 'system', // 'light' | 'dark' | 'system'

  setThemeMode: async (themeMode) => {
    set({ themeMode });
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch (e) {
      console.log('Error saving theme mode:', e);
    }
  },

  initTheme: async () => {
    try {
      const savedMode = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedMode) {
        set({ themeMode: savedMode });
      }
    } catch (e) {
      console.log('Error loading theme mode:', e);
    }
  },
}));

export default useThemeStore;
