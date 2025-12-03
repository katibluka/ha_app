import { authService } from '@/src/services/api/authService';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';



// Validation schema
const forgotPasswordSchema = z.object({
  identifier: z.string().min(1, 'Email or phone number is required'),
  verificationType: z.enum(['email', 'phone']),
});

type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

interface ForgotPasswordPageProps {
  onNavigateToVerify: (identifier: string, type: 'email' | 'phone') => void;
  onNavigateToLogin: () => void;
}

export default function ForgotPasswordPage({ 
  onNavigateToVerify, 
  onNavigateToLogin 
}: ForgotPasswordPageProps) {
  const [verificationType, setVerificationType] = useState<'email' | 'phone'>('email');
  
  const { control, handleSubmit, formState: { errors }, setValue } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      identifier: '',
      verificationType: 'email',
    },
  });

  const mutation = useMutation({
    mutationFn: (data: ForgotPasswordFormData) => 
      authService.sendVerificationCode(data.identifier, data.verificationType),
    onSuccess: (response, variables) => {
      Alert.alert('Success', response.message);
      onNavigateToVerify(variables.identifier, variables.verificationType);
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to send code';
      Alert.alert('Error', errorMessage);
    },
  });

  const onSubmit = (data: ForgotPasswordFormData) => {
    mutation.mutate({ ...data, verificationType });
  };

  const handleVerificationTypeChange = (type: 'email' | 'phone') => {
    setVerificationType(type);
    setValue('verificationType', type);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={styles.gradient}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitle}>
              Enter your email or phone number to receive a verification code
            </Text>
          </View>

          {/* Verification Type Selector */}
          <View style={styles.typeSelector}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                verificationType === 'email' && styles.typeButtonActive,
              ]}
              onPress={() => handleVerificationTypeChange('email')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  verificationType === 'email' && styles.typeButtonTextActive,
                ]}
              >
                📧 Email
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.typeButton,
                verificationType === 'phone' && styles.typeButtonActive,
              ]}
              onPress={() => handleVerificationTypeChange('phone')}
            >
              <Text
                style={[
                  styles.typeButtonText,
                  verificationType === 'phone' && styles.typeButtonTextActive,
                ]}
              >
                📱 Phone
              </Text>
            </TouchableOpacity>
          </View>

          {/* Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.label}>
              {verificationType === 'email' ? 'Email Address' : 'Phone Number'}
            </Text>
            <Controller
              control={control}
              name="identifier"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder={
                    verificationType === 'email' 
                      ? 'example@email.com' 
                      : '+1234567890'
                  }
                  placeholderTextColor="#666"
                  keyboardType={verificationType === 'email' ? 'email-address' : 'phone-pad'}
                  autoCapitalize="none"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.identifier && (
              <Text style={styles.errorText}>{errors.identifier.message}</Text>
            )}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, mutation.isPending && styles.submitButtonDisabled]}
            onPress={handleSubmit(onSubmit)}
            disabled={mutation.isPending}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#e94560', '#c23656']}
              style={styles.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.submitButtonText}>
                {mutation.isPending ? 'Sending...' : 'Send Verification Code'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Back to Login */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={onNavigateToLogin}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>← Back to Login</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    paddingTop: 60,
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#a0a0a0',
    lineHeight: 24,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  typeButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: 'rgba(233, 69, 96, 0.2)',
    borderColor: '#e94560',
  },
  typeButtonText: {
    fontSize: 16,
    color: '#a0a0a0',
    fontWeight: '600',
  },
  typeButtonTextActive: {
    color: '#e94560',
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  errorText: {
    color: '#e94560',
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  submitButton: {
    marginTop: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  buttonGradient: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#a0a0a0',
    fontSize: 14,
    fontWeight: '600',
  },
});
