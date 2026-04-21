import 'react-native-get-random-values';
import '@aws-amplify/react-native';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Amplify } from 'aws-amplify';
import { signIn, signOut, signUp, confirmSignUp, getCurrentUser } from 'aws-amplify/auth';
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: 'us-east-2_bRHvRAHfh',
      userPoolClientId: 'c4uvr9cr754jsfg0lk2h9mmn7',
    },
  },
});

type User = {
  email: string;
  username: string;
} | null;

type AuthContextType = {
  user: User;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  signUp: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  confirmSignUp: (email: string, code: string) => Promise<{ success: boolean; error?: string }>;
};

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser({
        email: currentUser.signInDetails?.loginId || '',
        username: currentUser.username,
      });
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      console.log('Attempting sign in for:', email);
      const { isSignedIn, nextStep } = await signIn({ username: email, password });
      console.log('Sign in result:', { isSignedIn, nextStep });

      if (nextStep?.signInStep === 'CONFIRM_SIGN_UP') {
        return { success: false, error: 'Please verify your email before signing in.' };
      }

      if (isSignedIn) {
        const currentUser = await getCurrentUser();
        setUser({ email, username: currentUser.username });
        return { success: true };
      }

      return { success: false, error: 'Sign in was not completed. Please try again.' };
    } catch (error: any) {
      console.log('Sign in error full:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
      console.log('Sign in error keys:', Object.keys(error));
      console.log('Sign in error cause:', error?.cause);
      console.log('Sign in error stack:', error?.stack);
      console.log('Sign in error code:', error?.code);
      console.log('Sign in error underlyingError:', error?.underlyingError);
      let message = 'Sign in failed. Please try again.';

      if (error?.name === 'UserNotConfirmedException') {
        message = 'Please verify your email before signing in.';
      } else if (error?.name === 'NotAuthorizedException') {
        message = 'Incorrect email or password.';
      } else if (error?.name === 'UserNotFoundException') {
        message = 'No account found with that email.';
      } else if (error?.name === 'UserAlreadyAuthenticatedException') {
        await checkAuthState();
        return { success: true };
      } else {
        // Surface the raw error so we can diagnose
        message = `Sign in failed [${error?.name || 'Unknown'}]: ${error?.message || String(error)}`;
      }

      return { success: false, error: message };
    }
  };

  const handleSignUp = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      await signUp({ username: email, password });
      return { success: true };
    } catch (error: any) {
      let message = 'Sign up failed. Please try again.';

      if (error?.name === 'UsernameExistsException') {
        message = 'An account with this email already exists.';
      } else if (error?.name === 'InvalidPasswordException') {
        message = 'Password must be at least 8 characters.';
      } else if (error?.name === 'InvalidParameterException') {
        message = 'Please enter a valid email address.';
      }

      return { success: false, error: message };
    }
  };

  const handleConfirmSignUp = async (email: string, code: string): Promise<{ success: boolean; error?: string }> => {
    try {
      await confirmSignUp({ username: email, confirmationCode: code });
      return { success: true };
    } catch (error: any) {
      let message = 'Verification failed. Please try again.';

      if (error?.name === 'CodeMismatchException') {
        message = 'Invalid verification code. Please try again.';
      } else if (error?.name === 'ExpiredCodeException') {
        message = 'Verification code has expired. Please sign up again.';
      }

      return { success: false, error: message };
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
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

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
