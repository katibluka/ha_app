import { useAppTheme } from '@/src/contexts/ThemeContext';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface AdminActionButtonProps {
  title: string;
  icon: React.ReactNode;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
  style?: any;
}

export const AdminActionButton: React.FC<AdminActionButtonProps> = ({
  title,
  icon,
  onPress,
  color,
  disabled = false,
  style,
}) => {
  const { theme } = useAppTheme();
  const buttonColor = color || theme.colors.primary;
  
  return (
    <TouchableOpacity
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: disabled ? theme.colors.buttonDisabled : buttonColor + '20',
          borderRadius: theme.borderRadius.md,
          padding: theme.spacing.md,
          opacity: disabled ? 0.6 : 1,
        },
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <View style={{
        width: 40,
        height: 40,
        borderRadius: theme.borderRadius.md,
        backgroundColor: buttonColor,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: theme.spacing.md,
      }}>
        {icon}
      </View>
      
      <Text style={{
        ...theme.typography.body,
        color: disabled ? theme.colors.buttonDisabledText : theme.colors.textPrimary,
        fontWeight: '600',
        flex: 1,
      }}>
        {title}
      </Text>
      
      <View style={{
        width: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <View style={{
          width: 8,
          height: 8,
          borderRightWidth: 2,
          borderBottomWidth: 2,
          borderColor: theme.colors.textSecondary,
          transform: [{ rotate: '-45deg' }],
        }} />
      </View>
    </TouchableOpacity>
  );
};