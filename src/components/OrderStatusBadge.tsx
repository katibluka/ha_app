import { useAppTheme } from '@/src/contexts/ThemeContext';
import { getStatusBadgeStyles } from '@/src/utils/designSystem';
import React from 'react';
import { Text, View } from 'react-native';

interface OrderStatusBadgeProps {
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  style?: any;
}

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({
  status,
  style,
}) => {
  const { theme } = useAppTheme();
  
  // Map order status to design system status
  const statusMap = {
    pending: 'warning',
    processing: 'info',
    completed: 'success',
    cancelled: 'error',
  } as const;
  
  // Map status to display text
  const statusText = {
    pending: 'Pending',
    processing: 'Processing',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };
  
  const badgeStyles = getStatusBadgeStyles(theme, statusMap[status]);
  
  return (
    <View style={[badgeStyles.container, style]}>
      <Text style={badgeStyles.text}>
        {statusText[status]}
      </Text>
    </View>
  );
};