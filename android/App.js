import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import useAuthStore from './src/stores/authStore';
import useBookingStore from './src/stores/bookingStore';
import useServiceStore from './src/stores/serviceStore';
import usePartnerStore from './src/stores/partnerStore';
import useUserStore from './src/stores/userStore';
import useThemeStore from './src/stores/themeStore';
import HomeScreen from './src/screens/HomeScreen';
import BookingsScreen from './src/screens/BookingsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ProfileDetailsScreen from './src/screens/ProfileDetailsScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ServicesScreen from './src/screens/ServicesScreen';
import BookingScreen from './src/screens/BookingScreen';
import PartnerDashboardScreen from './src/screens/partner/PartnerDashboardScreen';
import PartnerEarningsScreen from './src/screens/partner/PartnerEarningsScreen';
import PartnerProfileScreen from './src/screens/partner/PartnerProfileScreen';
import { useTheme } from './src/theme';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function CustomerTabs() {
  const { colors, isDark } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: isDark ? '#ffffff' : '#000000',
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = 'home-city';
          else if (route.name === 'Services') iconName = 'format-list-bulleted';
          else if (route.name === 'MyBookings') iconName = 'calendar-check';
          else if (route.name === 'Settings') iconName = 'cog-outline';
          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Services" component={ServicesScreen} />
      <Tab.Screen name="MyBookings" component={BookingsScreen} options={{ title: 'My Bookings' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function PartnerTabs() {
  const { colors, isDark } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: isDark ? '#ffffff' : '#000000',
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Dashboard') iconName = 'view-dashboard';
          else if (route.name === 'Earnings') iconName = 'cash-multiple';
          else if (route.name === 'Settings') iconName = 'cog-outline';
          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={PartnerDashboardScreen} />
      <Tab.Screen name="Earnings" component={PartnerEarningsScreen} />
      <Tab.Screen name="Settings" component={PartnerProfileScreen} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function CustomerStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
      <Stack.Screen name="Booking" component={BookingScreen} />
      <Stack.Screen name="ProfileDetails" component={ProfileDetailsScreen} />
    </Stack.Navigator>
  );
}

function PartnerStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PartnerTabs" component={PartnerTabs} />
    </Stack.Navigator>
  );
}

export default function App() {
  const user = useAuthStore((s) => s.user);
  const isRestoring = useAuthStore((s) => s.isRestoring);
  const restoreSession = useAuthStore((s) => s.restoreSession);
  const initTheme = useThemeStore((s) => s.initTheme);
  const { colors, isDark } = useTheme();
  const [permissionsReady, setPermissionsReady] = useState(false);

  useEffect(() => {
    initTheme();
    restoreSession();
  }, [initTheme, restoreSession]);

  useEffect(() => {
    const requestWithTimeout = (promise, ms) =>
      Promise.race([
        promise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('permission_timeout')), ms),
        ),
      ]);

    (async () => {
      try {
        try {
          await requestWithTimeout(Location.requestForegroundPermissionsAsync(), 7000);
        } catch (e) {
          console.log('Foreground location permission:', e?.message);
        }
        try {
          await requestWithTimeout(Location.requestBackgroundPermissionsAsync(), 7000);
        } catch (e) {
          console.log('Background location permission:', e?.message);
        }
        try {
          await requestWithTimeout(Notifications.requestPermissionsAsync(), 7000);
        } catch (e) {
          console.log('Notification permission:', e?.message);
        }
        try {
          await requestWithTimeout(ImagePicker.requestMediaLibraryPermissionsAsync(), 7000);
        } catch (e) {
          console.log('Media library permission:', e?.message);
        }
      } finally {
        setPermissionsReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!user) {
      useBookingStore.getState().clear();
      useServiceStore.getState().clear();
      usePartnerStore.getState().clear();
      useUserStore.getState().clearProfile();
    }
  }, [user]);

  if (isRestoring || !permissionsReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const navigationTheme = {
    ...DefaultTheme,
    dark: isDark,
    colors: {
      ...DefaultTheme.colors,
      primary: isDark ? '#ffffff' : '#000000',
      background: colors.background,
      card: colors.card,
      text: colors.textPrimary,
      border: colors.border,
      notification: colors.accent,
    },
  };

  return (
    <SafeAreaProvider>
      <NavigationContainer key={user ? `${user.role}-${user.id}` : 'guest'} theme={navigationTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {user ? (
            user.role === 'partner' ? (
              <Stack.Screen name="Partner" component={PartnerStack} />
            ) : (
              <Stack.Screen name="Customer" component={CustomerStack} />
            )
          ) : (
            <Stack.Screen name="Auth" component={AuthStack} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </SafeAreaProvider>
  );
}
