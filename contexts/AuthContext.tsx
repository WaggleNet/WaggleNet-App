import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// TODO: Replace with actual Amplify imports when connecting to DynamoDB
// import { Amplify } from 'aws-amplify';
// import { signIn, signOut, getCurrentUser } from 'aws-amplify/auth';
// import amplifyconfig from '../amplifyconfiguration.json';

// Initialize Amplify (uncomment when ready to connect to AWS)
// Amplify.configure(amplifyconfig);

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
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on app load
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      // TODO: Replace with actual Amplify auth check when connecting to DynamoDB
      // const currentUser = await getCurrentUser();
      // setUser({ email: currentUser.signInDetails?.loginId || '', username: currentUser.username });

      // Placeholder: No persisted session for now
      setUser(null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);

      // TODO: Replace with actual Amplify signIn when connecting to DynamoDB
      // const { isSignedIn } = await signIn({ username: email, password });
      // if (isSignedIn) {
      //   const currentUser = await getCurrentUser();
      //   setUser({ email, username: currentUser.username });
      //   return { success: true };
      // }

      // PLACEHOLDER: Always pass authentication regardless of email/password
      // This simulates a successful login for development purposes
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay

      const mockUser = {
        email: email || 'user@example.com',
        username: email ? email.split('@')[0] : 'User'
      };

      setUser(mockUser);
      return { success: true };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Sign in failed';
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      setIsLoading(true);

      // TODO: Replace with actual Amplify signOut when connecting to DynamoDB
      // await signOut();

      // PLACEHOLDER: Clear user state
      await new Promise(resolve => setTimeout(resolve, 300)); // Simulate network delay
      setUser(null);

    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      setIsLoading(false);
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
