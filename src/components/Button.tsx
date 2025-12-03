import { useAppTheme } from '@/src/contexts/ThemeContext';
import { ButtonVariant, getButtonStyles } from '@/src/utils/designSystem';
import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: any;
  textStyle?: any;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  style,
  textStyle,
}) => {
  const { theme } = useAppTheme();
  const buttonStyles = getButtonStyles(theme, variant, disabled || loading);
  
  return (
    <TouchableOpacity
      style={[buttonStyles.container, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator 
          size="small" 
          color={variant === 'primary' ? theme.colors.buttonPrimaryText : theme.colors.textPrimary} 
        />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <View style={{ marginRight: theme.spacing.sm }}>
              {icon}
            </View>
          )}
          <Text style={[buttonStyles.text, textStyle]}>
            {title}
          </Text>
          {icon && iconPosition === 'right' && (
            <View style={{ marginLeft: theme.spacing.sm }}>
              {icon}
            </View>
          )}
        </>
      )}
    </TouchableOpacity>
  );
};