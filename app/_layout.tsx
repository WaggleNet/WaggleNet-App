import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { DevAuthProvider } from '@/contexts/DevAuthContext';
import { AUTH_MODE } from '@/constants/authMode';
import LoginScreen from '@/components/LoginScreen';
import SignUpScreen from '@/components/SignUpScreen';
import ConfirmSignUpScreen from '@/components/ConfirmSignUpScreen';

export const unstable_settings = {
  anchor: '(tabs)',
};

type AuthScreen = 'login' | 'signUp' | 'confirmSignUp';

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, isLoading } = useAuth();
  const [authScreen, setAuthScreen] = useState<AuthScreen>('login');
  const [pendingEmail, setPendingEmail] = useState('');

  // Show loading screen while checking auth state
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'white' }}>
        <ActivityIndicator size="large" color="#EAB308" />
      </View>
    );
  }

  // Show auth screens if not authenticated
  if (!isAuthenticated) {
    let screen;
    if (authScreen === 'signUp') {
      screen = (
        <SignUpScreen
          onSignUpComplete={(email) => {
            setPendingEmail(email);
            setAuthScreen('confirmSignUp');
          }}
          onGoToLogin={() => setAuthScreen('login')}
        />
      );
    } else if (authScreen === 'confirmSignUp') {
      screen = (
        <ConfirmSignUpScreen
          email={pendingEmail}
          onConfirmComplete={() => setAuthScreen('login')}
          onGoToLogin={() => setAuthScreen('login')}
        />
      );
    } else {
      screen = (
        <LoginScreen onGoToSignUp={() => setAuthScreen('signUp')} />
      );
    }

    return (
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        {screen}
        <StatusBar style="auto" />
      </ThemeProvider>
    );
  }

  // Show main app if authenticated
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="modal"
          options={{
            presentation: 'modal',
            title: 'Modal',
            headerShown: true,
          }}
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const Provider = AUTH_MODE === 'dev' ? DevAuthProvider : AuthProvider;
  return (
    <Provider>
      <RootLayoutNav />
    </Provider>
  );
}
