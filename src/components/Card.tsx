import { useAppTheme } from '@/src/contexts/ThemeContext';
import { CardVariant, getCardStyles } from '@/src/utils/designSystem';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  style?: any;
  onPress?: () => void;
  disabled?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  style,
  onPress,
  disabled = false,
}) => {
  const { theme } = useAppTheme();
  const cardStyles = getCardStyles(theme, variant);
  
  if (onPress) {
    return (
      <TouchableOpacity
        style={[cardStyles.container, style]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.8}
      >
        {children}
      </TouchableOpacity>
    );
  }
  
  return (
    <View style={[cardStyles.container, style]}>
      {children}
    </View>
  );
};

// Card subcomponents
interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  style?: any;
}

export const CardHeader: React.FC<CardHeaderProps> = ({
  title,
  subtitle,
  action,
  style,
}) => {
  const { theme } = useAppTheme();
  
  return (
    <View style={[{
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      padding: theme.spacing.md,
      paddingBottom: subtitle ? theme.spacing.xs : theme.spacing.md,
    }, style]}>
      <View style={{ flex: 1 }}>
        <Text style={{
          ...theme.typography.h3,
          color: theme.colors.textPrimary,
          marginBottom: subtitle ? theme.spacing.xs : 0,
        }}>
          {title}
        </Text>
        {subtitle && (
          <Text style={{
            ...theme.typography.bodySmall,
            color: theme.colors.textSecondary,
          }}>
            {subtitle}
          </Text>
        )}
      </View>
      {action && (
        <View style={{ marginLeft: theme.spacing.md }}>
          {action}
        </View>
      )}
    </View>
  );
};

interface CardContentProps {
  children: React.ReactNode;
  style?: any;
}

export const CardContent: React.FC<CardContentProps> = ({
  children,
  style,
}) => {
  const { theme } = useAppTheme();
  
  return (
    <View style={[{
      padding: theme.spacing.md,
    }, style]}>
      {children}
    </View>
  );
};

interface CardFooterProps {
  children: React.ReactNode;
  style?: any;
}

export const CardFooter: React.FC<CardFooterProps> = ({
  children,
  style,
}) => {
  const { theme } = useAppTheme();
  
  return (
    <View style={[{
      padding: theme.spacing.md,
      paddingTop: 0,
    }, style]}>
      {children}
    </View>
  );
};