import { save } from '@/clientComponent/token';
import { registerForPushNotificationsAsync } from '@/database/querys';
import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { Input } from '@/src/components/Input';
import { useContextApp } from '@/src/contexts/AppContext';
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
const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginScreen = () => {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { Authentication } = useContextApp();
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { mutate: mutatePushToken } = useMutation({
    mutationKey: ['pushtokenserver'],
    mutationFn: async (data: any) => {
      return await authService.sendPushToken(data);
    }
  });

  const { mutate } = useMutation({
    mutationKey: ['login'],
    mutationFn: async (data: LoginFormData) => {
      return await authService.login(data);
    },
    onSuccess: async (res) => {
      if (res.data.success) {
        Toast.show({
          type: 'success',
          text1: 'Hayawani',
          text2: String(res.data.success),
        });
        const dataOfResults = {
          token: res.data.token,
        };
        await save('thetoken', dataOfResults);
        await Authentication();
        const pushtoken = await registerForPushNotificationsAsync();
        if (pushtoken) {
          let datatoken = {
            pushtoken: pushtoken,
          };
          mutatePushToken(datatoken);
        }
        router.replace('/(drawer)');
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
        text2: t.auth.loginFailed,
      });
    },
  });

  const onSubmit = (data: LoginFormData) => {
    mutate({ email: data.email.trim(), password: data.password.trim() });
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
              {t.auth.loginTitle}
            </Text>
            
            <Text style={{
              ...theme.typography.body,
              color: theme.colors.textSecondary,
              textAlign: 'center',
            }}>
              {t.auth.loginSubtitle}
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
                  placeholder={t.auth.emailPlaceholder}
                  label={t.auth.emailLabel}
                  error={errors.email?.message}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={{ marginBottom: theme.spacing.lg }}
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
                  placeholder={t.auth.passwordPlaceholder}
                  label={t.auth.passwordLabel}
                  error={errors.password?.message}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  style={{ marginBottom: theme.spacing.lg }}
                />
              )}
            />

            <TouchableOpacity
              onPress={() => router.push('/ForgotPassword')}
              style={{
                alignSelf: 'flex-end',
                marginBottom: theme.spacing.lg,
              }}
            >
              <Text style={{
                color: theme.colors.primary,
                ...theme.typography.body,
              }}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <Button
              title={t.auth.loginButton}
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
                {t.auth.signupLink}
              </Text>
              
              <TouchableOpacity onPress={() => router.push('/sing')}>
                <Text style={{
                  ...theme.typography.body,
                  color: theme.colors.primary,
                  fontWeight: '600',
                }}>
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};