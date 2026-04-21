import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';

type LoginScreenProps = {
  onGoToSignUp?: () => void;
};

export default function LoginScreen({ onGoToSignUp }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { signIn } = useAuth();

  const handleLogin = async () => {
    setError('');

    if (!email.trim()) {
      setError('Please enter your email');
      return;
    }

    if (!password.trim()) {
      setError('Please enter your password');
      return;
    }

    setIsSubmitting(true);
    const result = await signIn(email, password);
    setIsSubmitting(false);

    if (!result.success && result.error) {
      setError(result.error);
    }
    // Navigation is handled by root layout reacting to auth state change
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: 'white' }}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ padding: 24 }}>
          {/* Logo/Header */}
          <View style={{ alignItems: 'center', marginBottom: 48 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: '#EAB308',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Text style={{ fontSize: 48 }}>🐝</Text>
            </View>
            <Text
              style={{
                fontSize: 36,
                fontWeight: 'bold',
                color: 'black',
                marginBottom: 4,
              }}
            >
              WaggleNet
            </Text>
            <Text style={{ fontSize: 18, color: '#6B7280' }}>
              Sign in to your account
            </Text>
          </View>

          {/* Error Message */}
          {error ? (
            <View
              style={{
                backgroundColor: '#FEE2E2',
                borderRadius: 12,
                padding: 16,
                marginBottom: 24,
              }}
            >
              <Text style={{ color: '#DC2626', fontSize: 16, textAlign: 'center' }}>
                {error}
              </Text>
            </View>
          ) : null}

          {/* Email Input */}
          <View style={{ marginBottom: 20 }}>
            <Text
              style={{
                fontSize: 18,
                color: '#374151',
                marginBottom: 8,
                fontWeight: '500',
              }}
            >
              Email
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor="#9CA3AF"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                backgroundColor: '#F3F4F6',
                borderRadius: 16,
                padding: 16,
                fontSize: 18,
                color: 'black',
                borderWidth: 2,
                borderColor: '#E5E7EB',
              }}
            />
          </View>

          {/* Password Input */}
          <View style={{ marginBottom: 32 }}>
            <Text
              style={{
                fontSize: 18,
                color: '#374151',
                marginBottom: 8,
                fontWeight: '500',
              }}
            >
              Password
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="none"
              autoComplete="off"
              style={{
                backgroundColor: '#F3F4F6',
                borderRadius: 16,
                padding: 16,
                fontSize: 18,
                color: 'black',
                borderWidth: 2,
                borderColor: '#E5E7EB',
              }}
            />
          </View>

          {/* Login Button */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={isSubmitting}
            style={{
              backgroundColor: '#EAB308',
              paddingVertical: 18,
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: isSubmitting ? 0.7 : 1,
            }}
          >
            {isSubmitting ? (
              <ActivityIndicator color="black" size="small" />
            ) : (
              <Text style={{ fontSize: 20, fontWeight: '600', color: 'black' }}>
                Sign In
              </Text>
            )}
          </TouchableOpacity>

          {/* Sign Up Link */}
          {onGoToSignUp ? (
            <TouchableOpacity
              onPress={onGoToSignUp}
              style={{ marginTop: 24, alignItems: 'center' }}
            >
              <Text style={{ fontSize: 16, color: '#6B7280' }}>
                Don't have an account?{' '}
                <Text style={{ color: '#EAB308', fontWeight: '600' }}>Sign Up</Text>
              </Text>
            </TouchableOpacity>
          ) : null}

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
