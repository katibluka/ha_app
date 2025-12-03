import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { Input } from '@/src/components/Input';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { authService } from '@/src/services/api/authService';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { z } from 'zod';

// Validation schema
const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const ForgotPasswordScreen = () => {
  const router = useRouter();
  const { theme } = useAppTheme();
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const { mutate } = useMutation({
    mutationKey: ['forgotPassword'],
    mutationFn: async (data: { email: string }) => {
      return await authService.forgotPassword(data);
    },
    onSuccess: (res) => {
      if (res.data.success) {
        setIsSubmitted(true);
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Verification code sent to your email',
        });
      } else if (res.data.error) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: res.data.error,
        });
      }
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to send verification code';
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
      });
    },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    mutate({ email: data.email.trim() });
  };

  if (isSubmitted) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              padding: theme.spacing.md,
              justifyContent: 'center',
            }}
          >
            <View style={{ alignItems: 'center', marginBottom: theme.spacing.xxl }}>
              <Card variant="elevated" style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: theme.spacing.xl,
                backgroundColor: theme.colors.success + '20',
              }}>
                <Text style={{
                  fontSize: 48,
                  color: theme.colors.success,
                  fontWeight: 'bold',
                }}>
                  ✓
                </Text>
              </Card>
              
              <Text style={{
                ...theme.typography.h1,
                color: theme.colors.textPrimary,
                marginBottom: theme.spacing.sm,
                textAlign: 'center',
              }}>
                Check Your Email
              </Text>
              
              <Text style={{
                ...theme.typography.body,
                color: theme.colors.textSecondary,
                textAlign: 'center',
                marginBottom: theme.spacing.xl,
              }}>
                We've sent a verification code to your email address. Please check your inbox and enter the code on the next screen.
              </Text>
              
              <Button
                title="Continue"
                onPress={() => router.push('/VerifyCode')}
                style={{ width: '100%', maxWidth: 300 }}
              />
              
              <TouchableOpacity
                onPress={() => setIsSubmitted(false)}
                style={{ marginTop: theme.spacing.lg }}
              >
                <Text style={{
                  color: theme.colors.primary,
                  ...theme.typography.body,
                }}>
                  Resend Code
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            padding: theme.spacing.md,
            justifyContent: 'center',
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: 'center', marginBottom: theme.spacing.xxl }}>
            <Card variant="elevated" style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: theme.spacing.xl,
              backgroundColor: theme.colors.primary + '10',
            }}>
              <Text style={{
                fontSize: 48,
                color: theme.colors.primary,
                fontWeight: 'bold',
              }}>
                ?
              </Text>
            </Card>
            
            <Text style={{
              ...theme.typography.h1,
              color: theme.colors.textPrimary,
              marginBottom: theme.spacing.sm,
            }}>
              Forgot Password?
            </Text>
            
            <Text style={{
              ...theme.typography.body,
              color: theme.colors.textSecondary,
              textAlign: 'center',
            }}>
              Enter your email address and we'll send you a verification code to reset your password
            </Text>
          </View>

          <View style={{ width: '100%', maxWidth: 500, alignSelf: 'center' }}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  placeholder="Enter your email address"
                  label="Email Address"
                  error={errors.email?.message}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={{ marginBottom: theme.spacing.lg }}
                />
              )}
            />

            <Button
              title="Send Verification Code"
              onPress={handleSubmit(onSubmit)}
              loading={isSubmitting}
              disabled={isSubmitting}
              style={{ marginBottom: theme.spacing.lg }}
            />

            <TouchableOpacity
              onPress={() => router.push('/login')}
              style={{
                alignSelf: 'center',
              }}
            >
              <Text style={{
                color: theme.colors.primary,
                ...theme.typography.body,
              }}>
                ← Back to Login
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};