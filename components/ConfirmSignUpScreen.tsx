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

type ConfirmSignUpScreenProps = {
  email: string;
  onConfirmComplete: () => void;
  onGoToLogin: () => void;
};

export default function ConfirmSignUpScreen({ email, onConfirmComplete, onGoToLogin }: ConfirmSignUpScreenProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { confirmSignUp } = useAuth();

  const handleConfirm = async () => {
    setError('');

    if (!code.trim()) {
      setError('Please enter the verification code');
      return;
    }

    setIsSubmitting(true);
    const result = await confirmSignUp(email, code);
    setIsSubmitting(false);

    if (result.success) {
      onConfirmComplete();
    } else if (result.error) {
      setError(result.error);
    }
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
          {/* Header */}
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
              Verify your email
            </Text>
          </View>

          {/* Instructions */}
          <View
            style={{
              backgroundColor: '#F0FDF4',
              borderRadius: 12,
              padding: 16,
              marginBottom: 24,
            }}
          >
            <Text style={{ fontSize: 16, color: '#166534', textAlign: 'center' }}>
              We sent a verification code to{'\n'}
              <Text style={{ fontWeight: '600' }}>{email}</Text>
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

          {/* Code Input */}
          <View style={{ marginBottom: 32 }}>
            <Text
              style={{
                fontSize: 18,
                color: '#374151',
                marginBottom: 8,
                fontWeight: '500',
              }}
            >
              Verification Code
            </Text>
            <TextInput
              value={code}
              onChangeText={setCode}
              placeholder="Enter 6-digit code"
              placeholderTextColor="#9CA3AF"
              keyboardType="number-pad"
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={6}
              style={{
                backgroundColor: '#F3F4F6',
                borderRadius: 16,
                padding: 16,
                fontSize: 24,
                color: 'black',
                borderWidth: 2,
                borderColor: '#E5E7EB',
                textAlign: 'center',
                letterSpacing: 8,
              }}
            />
          </View>

          {/* Verify Button */}
          <TouchableOpacity
            onPress={handleConfirm}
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
                Verify
              </Text>
            )}
          </TouchableOpacity>

          {/* Back to Sign In */}
          <TouchableOpacity
            onPress={onGoToLogin}
            style={{ marginTop: 24, alignItems: 'center' }}
          >
            <Text style={{ fontSize: 16, color: '#6B7280' }}>
              Back to{' '}
              <Text style={{ color: '#EAB308', fontWeight: '600' }}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
