import { useAppTheme } from '@/src/contexts/ThemeContext';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface QuantitySelectorProps {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  style?: any;
}

export const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  onIncrement,
  onDecrement,
  min = 1,
  max = 99,
  disabled = false,
  style,
}) => {
  const { theme } = useAppTheme();
  
  return (
    <View style={[{
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.full,
      borderWidth: 1,
      borderColor: theme.colors.border,
    }, style]}>
      <TouchableOpacity
        style={{
          width: 36,
          height: 36,
          justifyContent: 'center',
          alignItems: 'center',
        }}
        onPress={onDecrement}
        disabled={disabled || quantity <= min}
      >
        <Text style={{
          fontSize: 24,
          color: disabled || quantity <= min ? theme.colors.textDisabled : theme.colors.primary,
          lineHeight: 24,
        }}>
          -
        </Text>
      </TouchableOpacity>
      
      <View style={{
        paddingHorizontal: theme.spacing.md,
        minWidth: 40,
        alignItems: 'center',
      }}>
        <Text style={{
          ...theme.typography.body,
          color: theme.colors.textPrimary,
          fontWeight: '600',
        }}>
          {quantity}
        </Text>
      </View>
      
      <TouchableOpacity
        style={{
          width: 36,
          height: 36,
          justifyContent: 'center',
          alignItems: 'center',
        }}
        onPress={onIncrement}
        disabled={disabled || quantity >= max}
      >
        <Text style={{
          fontSize: 24,
          color: disabled || quantity >= max ? theme.colors.textDisabled : theme.colors.primary,
          lineHeight: 24,
        }}>
          +
        </Text>
      </TouchableOpacity>
    </View>
  );
};