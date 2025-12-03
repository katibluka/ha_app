// src/contexts/themeColor.ts
import { useAppTheme } from '@/src/contexts/ThemeContext';

// Export the existing theme hook as useTheme for consistency
export const useTheme = useAppTheme;

// Export types for theme
export type { AppTheme, ColorPalette } from '@/src/contexts/ThemeContext';

// Export the theme context if needed
export { default as ThemeContext } from '@/src/contexts/ThemeContext';

// Export ThemeProvider
export { ThemeProvider } from '@/src/contexts/ThemeContext';