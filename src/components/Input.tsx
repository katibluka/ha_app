import { useAppTheme } from '@/src/contexts/ThemeContext';
import { getInputStyles, InputVariant } from '@/src/utils/designSystem';
import React from 'react';
import { Text, TextInput, View } from 'react-native';

interface InputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  variant?: InputVariant;
  error?: string;
  label?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoCorrect?: boolean;
  style?: any;
  inputStyle?: any;
}

export const Input: React.FC<InputProps> = ({
  value,
  onChangeText,
  placeholder,
  variant = 'default',
  error,
  label,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  autoCorrect = false,
  style,
  inputStyle,
}) => {
  const { theme } = useAppTheme();
  const hasError = !!error;
  const inputStyles = getInputStyles(theme, variant, hasError);
  
  return (
    <View style={style}>
      {label && (
        <Text style={{
          marginBottom: theme.spacing.xs,
          fontSize: theme.typography.bodySmall.fontSize,
          color: hasError ? theme.colors.error : theme.colors.textSecondary,
          fontWeight: '600',
        }}>
          {label}
        </Text>
      )}
      
      <View style={[inputStyles.container, style]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={inputStyles.placeholder.color}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          style={[inputStyles.input, inputStyle]}
        />
      </View>
      
      {error && (
        <Text style={{
          marginTop: theme.spacing.xs,
          fontSize: theme.typography.caption.fontSize,
          color: theme.colors.error,
        }}>
          {error}
        </Text>
      )}
    </View>
  );
};