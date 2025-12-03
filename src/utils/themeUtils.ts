import { ColorPalette } from "@/src/contexts/ThemeContext";

/**
 * Utility functions for working with themes
 */

/**
 * Get a color with opacity
 * @param color - The base color in hex format
 * @param opacity - Opacity value between 0 and 1
 * @returns RGBA color string
 */
export const getColorWithOpacity = (color: string, opacity: number): string => {
  if (!color.startsWith('#')) {
    return color; // Not a hex color, return as is
  }

  // Remove the # symbol
  const hex = color.replace('#', '');

  // Parse r, g, b values
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

/**
 * Get gradient colors based on theme
 * @param isDark - Whether dark mode is active
 * @returns Array of gradient colors
 */
export const getGradientColors = (isDark: boolean): [string, string, string] => {
  if (isDark) {
    return ['#001BB7', '#0046FF', '#0066FF']; // Dark mode gradient
  }
  return ['#0066FF', '#0046FF', '#001BB7']; // Light mode gradient
};

/**
 * Get status color based on value
 * @param value - Numeric value to determine status
 * @param colors - Theme colors
 * @returns Color string for status
 */
export const getStatusColor = (value: number, colors: ColorPalette): string => {
  if (value > 0) return colors.success;
  if (value < 0) return colors.error;
  return colors.warning;
};

/**
 * Get text color based on background
 * @param backgroundColor - Background color
 * @param colors - Theme colors
 * @returns Appropriate text color
 */
export const getTextColorForBackground = (backgroundColor: string, colors: ColorPalette): string => {
  // Simple heuristic: if background is dark, use light text
  // This is a simplified version - in practice, you might want to calculate luminance
  const darkBackgrounds = [colors.primary, colors.primaryDark, colors.black, colors.backgroundCard];
  return darkBackgrounds.includes(backgroundColor) ? colors.textOnPrimary : colors.textPrimary;
};

/**
 * Create a consistent shadow style based on theme
 * @param isDark - Whether dark mode is active
 * @returns Shadow style object
 */
export const getThemedShadow = (isDark: boolean) => {
  if (isDark) {
    return {
      shadowColor: '#FFFFFF',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    };
  }
  return {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  };
};

/**
 * Get border color with appropriate contrast
 * @param isDark - Whether dark mode is active
 * @param colors - Theme colors
 * @returns Border color
 */
export const getBorderColor = (isDark: boolean, colors: ColorPalette): string => {
  return isDark ? colors.borderDark : colors.borderLight;
};