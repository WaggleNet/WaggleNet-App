import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { ReactNode, useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';

const STORAGE_KEY = '@dev_auth_users';
const SESSION_KEY = '@dev_auth_session';

const SEED_USERS: Record<string, string> = {
  'test@illinois.edu': 'test1234',
};

type DevAuthProviderProps = {
  children: ReactNode;
};

export function DevAuthProvider({ children }: DevAuthProviderProps) {
  const [user, setUser] = useState<{ email: string; username: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState<Record<string, string>>(SEED_USERS);

  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      const storedUsers = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedUsers) {
        setUsers({ ...SEED_USERS, ...JSON.parse(storedUsers) });
      }

      const session = await AsyncStorage.getItem(SESSION_KEY);
      if (session) {
        setUser(JSON.parse(session));
      }
    } catch {
      // Ignore storage errors on init
    } finally {
      setIsLoading(false);
    }
  };

  const persistUsers = async (updatedUsers: Record<string, string>) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUsers));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSignIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const normalizedEmail = email.toLowerCase().trim();

    if (!users[normalizedEmail]) {
      return { success: false, error: 'No account found with that email.' };
    }

    if (users[normalizedEmail] !== password) {
      return { success: false, error: 'Incorrect email or password.' };
    }

    const loggedInUser = { email: normalizedEmail, username: normalizedEmail };
    setUser(loggedInUser);
    try {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(loggedInUser));
    } catch {
      // Ignore storage errors
    }
    return { success: true };
  };

  const handleSignUp = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const normalizedEmail = email.toLowerCase().trim();

    if (users[normalizedEmail]) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    if (password.length < 8) {
      return { success: false, error: 'Password must be at least 8 characters.' };
    }

    if (!normalizedEmail.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    const updatedUsers = { ...users, [normalizedEmail]: password };
    setUsers(updatedUsers);
    await persistUsers(updatedUsers);
    return { success: true };
  };

  const handleConfirmSignUp = async (_email: string, _code: string): Promise<{ success: boolean; error?: string }> => {
    // Dev mode: auto-confirm, no email verification needed
    return { success: true };
  };

  const handleSignOut = async () => {
    setUser(null);
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        signIn: handleSignIn,
        signOut: handleSignOut,
        signUp: handleSignUp,
        confirmSignUp: handleConfirmSignUp,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
