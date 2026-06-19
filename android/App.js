import React, { useEffect, useMemo, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AuthContext from './src/context/AuthContext';
import HomeScreen from './src/screens/HomeScreen';
import BookingsScreen from './src/screens/BookingsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ServicesScreen from './src/screens/ServicesScreen';
import BookingScreen from './src/screens/BookingScreen';
import PartnerDashboardScreen from './src/screens/partner/PartnerDashboardScreen';
import PartnerEarningsScreen from './src/screens/partner/PartnerEarningsScreen';
import PartnerProfileScreen from './src/screens/partner/PartnerProfileScreen';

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
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#f59e0b',
        tabBarInactiveTintColor: '#777',
        tabBarStyle: { backgroundColor: '#ffffff', borderTopColor: '#e5e7eb' },
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Home') {
            iconName = 'home-city';
          } else if (route.name === 'Services') {
            iconName = 'format-list-bulleted';
          } else if (route.name === 'MyBookings') {
            iconName = 'calendar-check';
          } else if (route.name === 'Profile') {
            iconName = 'account-circle';
          }
          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Services" component={ServicesScreen} />
      <Tab.Screen name="MyBookings" component={BookingsScreen} options={{ title: 'My Bookings' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function PartnerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#f59e0b',
        tabBarInactiveTintColor: '#777',
        tabBarStyle: { backgroundColor: '#ffffff', borderTopColor: '#e5e7eb' },
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Dashboard') {
            iconName = 'view-dashboard';
          } else if (route.name === 'Earnings') {
            iconName = 'cash-multiple';
          } else if (route.name === 'Profile') {
            iconName = 'account-circle';
          }
          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={PartnerDashboardScreen} />
      <Tab.Screen name="Earnings" component={PartnerEarningsScreen} />
      <Tab.Screen name="Profile" component={PartnerProfileScreen} />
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
  const [isLoading, setIsLoading] = useState(true);
  const [authState, setAuthState] = useState({ user: null, token: null });

  const signIn = (userData) => {
    setAuthState({ user: userData, token: userData.access_token || null });
  };

  const signOut = () => {
    setAuthState({ user: null, token: null });
  };

  const authContext = useMemo(
    () => ({
      user: authState.user,
      token: authState.token,
      signIn,
      signOut,
    }),
    [authState],
  );

  useEffect(() => {
    const requestWithTimeout = (promise, ms) => {
      return Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('permission_timeout')), ms)),
      ]);
    };

    (async () => {
      try {
        try {
          const foreground = await requestWithTimeout(Location.requestForegroundPermissionsAsync(), 7000);
          if (!foreground || foreground.status !== 'granted') {
            console.log('Location permission denied or not granted');
          }
        } catch (e) {
          console.log('Foreground location permission error:', e?.message || e);
        }

        try {
          const background = await requestWithTimeout(Location.requestBackgroundPermissionsAsync(), 7000);
          if (!background || background.status !== 'granted') {
            console.log('Background location permission not granted or unavailable');
          }
        } catch (e) {
          console.log('Background location permission error or not supported in this environment:', e?.message || e);
        }

        try {
          const notification = await requestWithTimeout(Notifications.requestPermissionsAsync(), 7000);
          if (!notification || notification.status !== 'granted') {
            console.log('Notification permission denied or not granted');
          }
        } catch (e) {
          console.log('Notification permission error:', e?.message || e);
        }

        try {
          const media = await requestWithTimeout(ImagePicker.requestMediaLibraryPermissionsAsync(), 7000);
          if (!media || media.status !== 'granted') {
            console.log('Media library permission denied or not granted');
          }
        } catch (e) {
          console.log('Media library permission error:', e?.message || e);
        }
      } catch (e) {
        console.log('Unexpected permission error:', e?.message || e);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fcfcfd' }}>
        <ActivityIndicator size="large" color="#f59e0b" />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={authContext}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {authState.user ? (
              authState.user.role === 'partner' ? (
                <Stack.Screen name="Partner" component={PartnerStack} />
              ) : (
                <Stack.Screen name="Customer" component={CustomerStack} />
              )
            ) : (
              <Stack.Screen name="Auth" component={AuthStack} />
            )}
          </Stack.Navigator>
        </NavigationContainer>
        <StatusBar style="dark" />
      </SafeAreaProvider>
    </AuthContext.Provider>
  );
}
