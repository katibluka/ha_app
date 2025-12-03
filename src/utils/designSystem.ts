import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { AppTheme } from '@/src/contexts/ThemeContext';

// Button variants
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

// Input variants
export type InputVariant = 'default' | 'filled' | 'outlined';

// Card variants
export type CardVariant = 'elevated' | 'outlined' | 'filled';

/**
 * Get button styles based on variant and theme
 */
export const getButtonStyles = (theme: AppTheme, variant: ButtonVariant = 'primary', disabled: boolean = false) => {
  const { colors, elevation, borderRadius } = theme;
  
  const baseStyles: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.md,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    minHeight: 48,
    ...elevation.medium,
  };
  
  const textStyles: TextStyle = {
    fontSize: theme.typography.body.fontSize,
    fontWeight: '600' as const,
  };
  
  switch (variant) {
    case 'primary':
      if (disabled) {
        return {
          container: {
            ...baseStyles,
            backgroundColor: colors.buttonDisabled,
          },
          text: {
            ...textStyles,
            color: colors.buttonDisabledText,
          },
        };
      }
      return {
        container: {
          ...baseStyles,
          backgroundColor: colors.buttonPrimary,
        },
        text: {
          ...textStyles,
          color: colors.buttonPrimaryText,
        },
      };
      
    case 'secondary':
      if (disabled) {
        return {
          container: {
            ...baseStyles,
            backgroundColor: colors.buttonDisabled,
            borderWidth: 1,
            borderColor: colors.buttonDisabled,
          },
          text: {
            ...textStyles,
            color: colors.buttonDisabledText,
          },
        };
      }
      return {
        container: {
          ...baseStyles,
          backgroundColor: colors.buttonSecondary,
          borderWidth: 1,
          borderColor: colors.buttonSecondary,
        },
        text: {
          ...textStyles,
          color: colors.buttonSecondaryText,
        },
      };
      
    case 'ghost':
      if (disabled) {
        return {
          container: {
            ...baseStyles,
            backgroundColor: 'transparent',
          },
          text: {
            ...textStyles,
            color: colors.textDisabled,
          },
        };
      }
      return {
        container: {
          ...baseStyles,
          backgroundColor: 'transparent',
        },
        text: {
          ...textStyles,
          color: colors.primary,
        },
      };
      
    case 'danger':
      if (disabled) {
        return {
          container: {
            ...baseStyles,
            backgroundColor: colors.buttonDisabled,
          },
          text: {
            ...textStyles,
            color: colors.buttonDisabledText,
          },
        };
      }
      return {
        container: {
          ...baseStyles,
          backgroundColor: colors.error,
        },
        text: {
          ...textStyles,
          color: colors.textOnPrimary,
        },
      };
      
    default:
      return {
        container: baseStyles,
        text: textStyles,
      };
  }
};

/**
 * Get input styles based on variant and theme
 */
export const getInputStyles = (theme: AppTheme, variant: InputVariant = 'default', hasError: boolean = false) => {
  const { colors, borderRadius, typography } = theme;
  
  const baseContainer: ViewStyle = {
    borderRadius: borderRadius.md,
    borderWidth: 1,
    minHeight: 48,
  };
  
  const baseInput: TextStyle = {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    fontSize: typography.body.fontSize,
    color: colors.textPrimary,
  };
  
  switch (variant) {
    case 'filled':
      return {
        container: {
          ...baseContainer,
          backgroundColor: colors.inputBackground,
          borderColor: hasError ? colors.error : colors.inputBorder,
        },
        input: baseInput,
        placeholder: {
          color: colors.inputPlaceholder,
        },
      };
      
    case 'outlined':
      return {
        container: {
          ...baseContainer,
          backgroundColor: 'transparent',
          borderColor: hasError ? colors.error : colors.inputBorder,
        },
        input: baseInput,
        placeholder: {
          color: colors.inputPlaceholder,
        },
      };
      
    case 'default':
    default:
      return {
        container: {
          ...baseContainer,
          backgroundColor: colors.inputBackground,
          borderColor: hasError ? colors.error : 'transparent',
        },
        input: baseInput,
        placeholder: {
          color: colors.inputPlaceholder,
        },
      };
  }
};

/**
 * Get card styles based on variant and theme
 */
export const getCardStyles = (theme: AppTheme, variant: CardVariant = 'elevated') => {
  const { colors, borderRadius, elevation } = theme;
  
  switch (variant) {
    case 'elevated':
      return {
        container: {
          backgroundColor: colors.cardBackground,
          borderRadius: borderRadius.lg,
          ...elevation.medium,
          borderWidth: 1,
          borderColor: colors.cardBorder,
        },
      };
      
    case 'outlined':
      return {
        container: {
          backgroundColor: colors.cardBackground,
          borderRadius: borderRadius.lg,
          borderWidth: 1,
          borderColor: colors.cardBorder,
        },
      };
      
    case 'filled':
      return {
        container: {
          backgroundColor: colors.cardBackground,
          borderRadius: borderRadius.lg,
        },
      };
      
    default:
      return {
        container: {
          backgroundColor: colors.cardBackground,
          borderRadius: borderRadius.lg,
          ...elevation.medium,
        },
      };
  }
};

/**
 * Get gradient colors based on type and theme
 */
export const getGradientColors = (theme: AppTheme, type: keyof AppTheme['gradients'] = 'primary') => {
  return theme.gradients[type];
};

/**
 * Create a responsive spacing function
 */
export const spacing = (theme: AppTheme, multiplier: number = 1) => {
  return theme.spacing.md * multiplier;
};

/**
 * Create a responsive border radius function
 */
export const borderRadius = (theme: AppTheme, level: keyof AppTheme['borderRadius'] = 'md') => {
  return theme.borderRadius[level];
};

/**
 * Get themed shadow styles
 */
export const getShadow = (theme: AppTheme, level: keyof AppTheme['elevation'] = 'medium') => {
  return theme.elevation[level];
};

/**
 * Get status badge styles
 */
export const getStatusBadgeStyles = (theme: AppTheme, status: 'success' | 'warning' | 'error' | 'info' | 'default') => {
  const { colors, borderRadius, typography } = theme;
  
  const baseStyles: ViewStyle = {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  };
  
  const textStyles: TextStyle = {
    fontSize: typography.caption.fontSize,
    fontWeight: '600' as const,
  };
  
  switch (status) {
    case 'success':
      return {
        container: {
          ...baseStyles,
          backgroundColor: colors.success + '20',
        },
        text: {
          ...textStyles,
          color: colors.success,
        },
      };
      
    case 'warning':
      return {
        container: {
          ...baseStyles,
          backgroundColor: colors.warning + '20',
        },
        text: {
          ...textStyles,
          color: colors.warning,
        },
      };
      
    case 'error':
      return {
        container: {
          ...baseStyles,
          backgroundColor: colors.error + '20',
        },
        text: {
          ...textStyles,
          color: colors.error,
        },
      };
      
    case 'info':
      return {
        container: {
          ...baseStyles,
          backgroundColor: colors.info + '20',
        },
        text: {
          ...textStyles,
          color: colors.info,
        },
      };
      
    case 'default':
    default:
      return {
        container: {
          ...baseStyles,
          backgroundColor: colors.primary + '20',
        },
        text: {
          ...textStyles,
          color: colors.primary,
        },
      };
  }
};

// Export common style helpers
export const commonStyles = (theme: AppTheme) => ({
  // Divider
  divider: {
    height: 1,
    backgroundColor: theme.colors.divider,
    marginVertical: theme.spacing.md,
  },
  
  // Screen container
  screenContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  
  // Screen content
  screenContent: {
    flex: 1,
    padding: theme.spacing.md,
  },
  
  // Section
  section: {
    marginBottom: theme.spacing.xl,
  },
  
  // Section header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  
  // Section title
  sectionTitle: {
    ...theme.typography.h3,
    color: theme.colors.textPrimary,
  },
});