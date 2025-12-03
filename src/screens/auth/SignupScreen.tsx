import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { Input } from '@/src/components/Input';
import { useLanguage } from '@/src/contexts/LanguageContext';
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
const signupSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignupFormData = z.infer<typeof signupSchema>;

export const SignupScreen = () => {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const { mutate } = useMutation({
    mutationKey: ['signup'],
    mutationFn: async (data: any) => {
      return await authService.signup(data);
    },
    onSuccess: async (res) => {
      if (res.data.success) {
        Toast.show({
          type: 'success',
          text1: 'Hayawani',
          text2: 'Account created successfully!',
        });
        router.replace('/login');
      } else if (res.data.error) {
        Toast.show({
          type: 'error',
          text1: 'Hayawani',
          text2: String(res.data.error),
        });
      }
    },
    onError: () => {
      Toast.show({
        type: 'error',
        text1: 'Hayawani',
        text2: 'Signup failed. Please try again.',
      });
    },
  });

  const onSubmit = (data: SignupFormData) => {
    mutate({
      firstname: data.firstName.trim(),
      secendname: data.lastName.trim(),
      email: data.email.trim(),
      password: data.password.trim(),
      role: 'user',
    });
  };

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
                H
              </Text>
            </Card>
            
            <Text style={{
              ...theme.typography.h1,
              color: theme.colors.textPrimary,
              marginBottom: theme.spacing.sm,
            }}>
              Create Account
            </Text>
            
            <Text style={{
              ...theme.typography.body,
              color: theme.colors.textSecondary,
              textAlign: 'center',
            }}>
              Join Hayawani to find your perfect pet companion
            </Text>
          </View>

          <View style={{ width: '100%', maxWidth: 500, alignSelf: 'center' }}>
            <Controller
              control={control}
              name="firstName"
              render={({ field: { onChange, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  placeholder="Enter your first name"
                  label="First Name"
                  error={errors.firstName?.message}
                  autoCapitalize="words"
                  style={{ marginBottom: theme.spacing.md }}
                />
              )}
            />

            <Controller
              control={control}
              name="lastName"
              render={({ field: { onChange, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  placeholder="Enter your last name"
                  label="Last Name"
                  error={errors.lastName?.message}
                  autoCapitalize="words"
                  style={{ marginBottom: theme.spacing.md }}
                />
              )}
            />

            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  placeholder="Enter your email"
                  label="Email Address"
                  error={errors.email?.message}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={{ marginBottom: theme.spacing.md }}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  placeholder="Create a password"
                  label="Password"
                  error={errors.password?.message}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  style={{ marginBottom: theme.spacing.md }}
                />
              )}
            />

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, value } }) => (
                <Input
                  value={value}
                  onChangeText={onChange}
                  placeholder="Confirm your password"
                  label="Confirm Password"
                  error={errors.confirmPassword?.message}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  style={{ marginBottom: theme.spacing.lg }}
                />
              )}
            />

            <Button
              title="Create Account"
              onPress={handleSubmit(onSubmit)}
              loading={isSubmitting}
              disabled={isSubmitting}
              style={{ marginBottom: theme.spacing.lg }}
            />

            <View style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <Text style={{
                ...theme.typography.body,
                color: theme.colors.textSecondary,
                marginRight: theme.spacing.sm,
              }}>
                Already have an account?
              </Text>
              
              <TouchableOpacity onPress={() => router.push('/login')}>
                <Text style={{
                  ...theme.typography.body,
                  color: theme.colors.primary,
                  fontWeight: '600',
                }}>
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};