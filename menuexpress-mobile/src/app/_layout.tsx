import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { useState } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { CartProvider } from '@/context/CartContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import LoginScreen from '@/components/LoginScreen';
import SignUpScreen from '@/components/SignUpScreen';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}

function MainLayout() {
  const colorScheme = useColorScheme();
  const { isLoggedIn, setIsLoggedIn } = useAuth();
  const [showSignUp, setShowSignUp] = useState(false);

  return (
    <CartProvider>
      <ThemeProvider
        value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
      >
        <AnimatedSplashOverlay />

        {isLoggedIn ? (
          <AppTabs />
        ) : showSignUp ? (
          <SignUpScreen
            onSignIn={() => setShowSignUp(false)}
            onSignUp={() => setShowSignUp(false)}
          />
        ) : (
          <LoginScreen
            onLogin={() => setIsLoggedIn(true)}
            onSignUp={() => setShowSignUp(true)}
          />
        )}
      </ThemeProvider>
    </CartProvider>
  );
}