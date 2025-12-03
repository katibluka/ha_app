import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width, height } = Dimensions.get('window');

interface QueryErrorHandlerProps {
  error: Error;
  onRetry: () => void;
  onDismiss?: () => void;
}

const QueryErrorHandler: React.FC<QueryErrorHandlerProps> = ({ error, onRetry, onDismiss }) => {
  const { theme } = useAppTheme();
  const { colors } = theme;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: colors.cardBackground }]}>
          <Ionicons name="alert-circle" size={width * 0.15} color="#FF6B6B" />
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Something went wrong</Text>
        <Text style={[styles.message, { color: colors.textSecondary }]}>
          {error.message || 'An unexpected error occurred'}
        </Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.retryButton, { backgroundColor: colors.primary }]} 
            onPress={onRetry}
            activeOpacity={0.8}
          >
            <Ionicons name="refresh" size={width * 0.05} color="#FFF" />
            <Text style={styles.buttonText}>Retry</Text>
          </TouchableOpacity>
          
          {onDismiss && (
            <TouchableOpacity 
              style={[styles.dismissButton, { borderColor: colors.border }]} 
              onPress={onDismiss}
              activeOpacity={0.8}
            >
              <Text style={[styles.dismissText, { color: colors.textSecondary }]}>Dismiss</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: width * 0.05,
  },
  content: {
    alignItems: 'center',
    width: '100%',
  },
  iconContainer: {
    width: width * 0.25,
    height: width * 0.25,
    borderRadius: (width * 0.25) / 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.03,
  },
  title: {
    fontSize: width * 0.06,
    fontWeight: 'bold',
    marginBottom: height * 0.01,
  },
  message: {
    fontSize: width * 0.04,
    textAlign: 'center',
    marginBottom: height * 0.04,
    lineHeight: width * 0.06,
  },
  buttonContainer: {
    width: '100%',
    gap: height * 0.02,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: width * 0.08,
    paddingVertical: height * 0.015,
    borderRadius: width * 0.02,
    gap: width * 0.02,
  },
  buttonText: {
    color: '#FFF',
    fontSize: width * 0.045,
    fontWeight: '600',
  },
  dismissButton: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: width * 0.08,
    paddingVertical: height * 0.015,
    borderRadius: width * 0.02,
  },
  dismissText: {
    fontSize: width * 0.045,
    fontWeight: '600',
  },
});

export default QueryErrorHandler;