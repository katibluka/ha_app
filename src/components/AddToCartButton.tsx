import { useAppTheme } from '@/src/contexts/ThemeContext';
import { getButtonStyles } from '@/src/utils/designSystem';
import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity } from 'react-native';

interface AddToCartButtonProps {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  quantity?: number;
  showQuantity?: boolean;
  style?: any;
  textStyle?: any;
}

export const AddToCartButton: React.FC<AddToCartButtonProps> = ({
  onPress,
  loading = false,
  disabled = false,
  quantity = 0,
  showQuantity = false,
  style,
  textStyle,
}) => {
  const { theme } = useAppTheme();
  const buttonStyles = getButtonStyles(theme, 'primary', disabled || loading);
  
  return (
    <TouchableOpacity
      style={[{
        ...buttonStyles.container,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: theme.spacing.lg,
        minHeight: 40,
      }, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator 
          size="small" 
          color={theme.colors.buttonPrimaryText} 
        />
      ) : (
        <>
          <Text style={[buttonStyles.text, textStyle]}>
            {showQuantity && quantity > 0 ? `Add (${quantity})` : 'Add to Cart'}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};