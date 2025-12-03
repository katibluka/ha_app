import { useMutation } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '@/src/contexts/ThemeContext';
import { authService } from '@/src/services/api/authService';


interface VerifyCodePageProps {
  identifier: string;
  verificationType: 'email' | 'phone';
  onVerifySuccess: (token: string) => void;
  onNavigateBack: () => void;
}

export default function VerifyCodePage({
  identifier,
  verificationType,
  onVerifySuccess,
  onNavigateBack,
}: VerifyCodePageProps) {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const { theme } = useAppTheme()
  const { colors } = theme

  // Timer countdown
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const verifyMutation = useMutation({
    mutationFn: () => authService.verifyCode(identifier, code.join('')),
    onSuccess: (response) => {
      Alert.alert('Success', response.message);
      onVerifySuccess(response.token);
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || 'Invalid verification code';
      Alert.alert('Error', errorMessage);
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    },
  });

  const resendMutation = useMutation({
    mutationFn: () => authService.resendCode(identifier, verificationType),
    onSuccess: (response) => {
      setTimer(60);
      setCanResend(false);
      Alert.alert('Success', response.message);
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to resend code';
      Alert.alert('Error', errorMessage);
    },
  });

  const handleCodeChange = (value: string, index: number) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all fields are filled
    if (newCode.every((digit) => digit !== '') && !verifyMutation.isPending) {
      setTimeout(() => {
        verifyMutation.mutate();
      }, 100);
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    if (canResend && !resendMutation.isPending) {
      resendMutation.mutate();
    }
  };

  const handleManualVerify = () => {
    if (code.every(d => d) && !verifyMutation.isPending) {
      verifyMutation.mutate();
    }
  };

  const maskIdentifier = () => {
    if (verificationType === 'email') {
      const [name, domain] = identifier.split('@');
      return `${name.slice(0, 2)}***@${domain}`;
    } else {
      return `***${identifier.slice(-4)}`;
    }
  };

  return (
    <SafeAreaView style={stylesVerify.container} edges={['top']}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e', '#0f3460']}
        style={stylesVerify.gradient}
      >
        <View style={stylesVerify.content}>
          {/* Header */}
          <View style={stylesVerify.header}>
            <Text style={stylesVerify.icon}>📬</Text>
            <Text style={stylesVerify.title}>Verify Code</Text>
            <Text style={stylesVerify.subtitle}>
              We've sent a verification code to{'\n'}
              <Text style={stylesVerify.identifier}>{maskIdentifier()}</Text>
            </Text>
          </View>

          {/* Code Input */}
          <View style={stylesVerify.codeContainer}>
            {code.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => { inputRefs.current[index] = ref; }}
                style={[
                  stylesVerify.codeInput,
                  digit && stylesVerify.codeInputFilled,
                ]}
                value={digit}
                onChangeText={(value) => handleCodeChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
              />
            ))}
          </View>

          {/* Resend Code */}
          <View style={stylesVerify.resendContainer}>
            {!canResend ? (
              <Text style={stylesVerify.timerText}>
                Resend code in {timer}s
              </Text>
            ) : (
              <TouchableOpacity
                onPress={handleResend}
                disabled={resendMutation.isPending}
                activeOpacity={0.7}
              >
                <Text style={stylesVerify.resendText}>
                  {resendMutation.isPending ? 'Sending...' : 'Resend Code'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Verify Button */}
          <TouchableOpacity
            style={[
              stylesVerify.submitButton,
              (verifyMutation.isPending || !code.every(d => d)) && stylesVerify.submitButtonDisabled
            ]}
            onPress={handleManualVerify}
            disabled={verifyMutation.isPending || !code.every(d => d)}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#e94560', '#c23656']}
              style={stylesVerify.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={stylesVerify.submitButtonText}>
                {verifyMutation.isPending ? 'Verifying...' : 'Verify Code'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Back Button */}
          <TouchableOpacity
            style={stylesVerify.backButton}
            onPress={onNavigateBack}
            activeOpacity={0.7}
          >
            <Text style={stylesVerify.backButtonText}>← Change {verificationType}</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const stylesVerify = StyleSheet.create({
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
    alignItems: 'center',
    marginBottom: 60,
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#a0a0a0',
    textAlign: 'center',
    lineHeight: 24,
  },
  identifier: {
    color: '#e94560',
    fontWeight: '600',
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  codeInput: {
    width: 50,
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  codeInputFilled: {
    borderColor: '#e94560',
    backgroundColor: 'rgba(233, 69, 96, 0.1)',
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  timerText: {
    fontSize: 14,
    color: '#a0a0a0',
  },
  resendText: {
    fontSize: 14,
    color: '#e94560',
    fontWeight: '600',
    textDecorationLine: 'underline',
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