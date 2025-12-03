import { useDeviceType } from '@/src/hooks/useDeviceType';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Appearance, ColorSchemeName } from 'react-native';

// Define the color palette
export interface ColorPalette {
  // Primary colors with enhanced blue gradient spectrum
  primary: string;        // Vibrant Blue
  primaryLight: string;   // Light Blue
  primaryDark: string;    // Navy Blue
  primaryContrast: string; // High contrast color for text on primary
  
  // Secondary colors
  secondary: string;      // Teal
  secondaryLight: string; // Light Teal
  secondaryDark: string;  // Dark Teal
  
  // Accent colors
  accent: string;         // Gold
  accentLight: string;    // Light Gold
  accentDark: string;     // Dark Gold
  
  // Neutral colors
  white: string;
  black: string;
  grayLight: string;
  gray: string;
  grayDark: string;
  
  // Status colors
  success: string;        // Green
  warning: string;        // Orange
  error: string;          // Red
  info: string;           // Blue
  
  // Text colors
  textPrimary: string;
  textSecondary: string;
  textDisabled: string;
  textOnPrimary: string;
  textOnSecondary: string;
  
  // Background colors
  background: string;
  backgroundSecondary: string;
  backgroundCard: string;
  
  // Surface colors
  surface: string;
  surfaceVariant: string;
  
  // Card colors
  cardBackground: string;
  cardBorder: string;
  
  // Border colors
  border: string;
  borderLight: string;
  borderDark: string;
  
  // Other colors
  divider: string;
  // Overlay color for modals
  overlay: string;
  
  // Input colors
  inputBackground: string;
  inputBorder: string;
  inputPlaceholder: string;
  
  // Button colors
  buttonPrimary: string;
  buttonPrimaryText: string;
  buttonSecondary: string;
  buttonSecondaryText: string;
  buttonDisabled: string;
  buttonDisabledText: string;
  
  // Header colors
  headerBackground: string;
  headerText: string;
  
  // Modal colors
  modalBackground: string;
  modalText: string;
}

// Define theme interface with enhanced gradient support
export interface AppTheme {
  colors: ColorPalette;
  isDark: boolean;
  // Enhanced gradient definitions for different use cases
  gradients: {
    primary: [string, string];
    primaryExtended: [string, string, string];
    secondary: [string, string];
    accent: [string, string];
    background: [string, string];
    // New gradients for the redesign
    blueLinear: [string, string];
    blueLinearExtended: [string, string, string];
  };
  // Typography scale
  typography: {
    h1: { fontSize: number; fontWeight: 'bold' | 'normal'; lineHeight?: number };
    h2: { fontSize: number; fontWeight: 'bold' | 'normal'; lineHeight?: number };
    h3: { fontSize: number; fontWeight: 'bold' | 'normal'; lineHeight?: number };
    bodyLarge: { fontSize: number; fontWeight: 'bold' | 'normal'; lineHeight?: number };
    body: { fontSize: number; fontWeight: 'bold' | 'normal'; lineHeight?: number };
    bodySmall: { fontSize: number; fontWeight: 'bold' | 'normal'; lineHeight?: number };
    caption: { fontSize: number; fontWeight: 'bold' | 'normal'; lineHeight?: number };
  };
  // Spacing system
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  // Border radius scale
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    full: number;
  };
  // Elevation/shadow levels
  elevation: {
    none: {};
    low: { shadowColor: string; shadowOffset: { width: number; height: number }; shadowOpacity: number; shadowRadius: number; elevation: number };
    medium: { shadowColor: string; shadowOffset: { width: number; height: number }; shadowOpacity: number; shadowRadius: number; elevation: number };
    high: { shadowColor: string; shadowOffset: { width: number; height: number }; shadowOpacity: number; shadowRadius: number; elevation: number };
  };
}

// Create color palettes with enhanced blue gradients
const lightPalette: ColorPalette = {
  // Primary colors - Enhanced Blue spectrum
  primary: '#0066FF',      // Vibrant Blue
  primaryLight: '#3399FF', // Light Blue
  primaryDark: '#0046B0',  // Deep Navy Blue
  primaryContrast: '#FFFFFF', // White text on primary
  
  // Secondary colors - Teal spectrum
  secondary: '#5EABD6',    // Teal
  secondaryLight: '#80C7E8', // Light Teal
  secondaryDark: '#3A8BB0',  // Dark Teal
  
  // Accent colors - Gold spectrum
  accent: '#FF9B00',       // Gold
  accentLight: '#FFB74D',  // Light Gold
  accentDark: '#F57C00',   // Dark Gold
  
  // Neutral colors
  white: '#FFFFFF',
  black: '#000000',
  grayLight: '#F5F5F5',
  gray: '#9E9E9E',
  grayDark: '#424242',
  
  // Status colors
  success: '#4CAF50',      // Green
  warning: '#FFC107',      // Orange
  error: '#F44336',        // Red
  info: '#2196F3',         // Blue
  
  // Text colors
  textPrimary: '#212121',
  textSecondary: '#757575',
  textDisabled: '#BDBDBD',
  textOnPrimary: '#FFFFFF',
  textOnSecondary: '#FFFFFF',
  
  // Background colors
  background: '#FFFFFF',
  backgroundSecondary: '#FAFAFA',
  backgroundCard: '#FFFFFF',
  
  // Surface colors
  surface: '#FFFFFF',
  surfaceVariant: '#F5F5F5',
  
  // Card colors
  cardBackground: 'rgba(0, 102, 255, 0.05)',
  cardBorder: 'rgba(0, 102, 255, 0.2)',
  
  // Border colors
  border: '#E0E0E0',
  borderLight: '#EEEEEE',
  borderDark: '#BDBDBD',
  
  // Other colors
  divider: '#E2E8F0',
  // Overlay color for modals
  overlay: 'rgba(0, 0, 0, 0.5)',
  
  // Input colors
  inputBackground: '#FFFFFF',
  inputBorder: '#E0E0E0',
  inputPlaceholder: '#9E9E9E',
  
  // Button colors
  buttonPrimary: '#0066FF',
  buttonPrimaryText: '#FFFFFF',
  buttonSecondary: '#5EABD6',
  buttonSecondaryText: '#0066FF',
  buttonDisabled: '#BDBDBD',
  buttonDisabledText: '#757575',
  
  // Header colors
  headerBackground: '#0066FF',
  headerText: '#FFFFFF',
  
  // Modal colors
  modalBackground: '#FFFFFF',
  modalText: '#212121'
};

const darkPalette: ColorPalette = {
  // Primary colors - Enhanced Blue spectrum for dark mode
  primary: '#3399FF',      // Bright Blue (lighter for dark mode)
  primaryLight: '#66B2FF', // Lighter Blue
  primaryDark: '#0066CC',  // Deep Blue
  primaryContrast: '#000000', // Black text on primary (for better contrast in dark mode)
  
  // Secondary colors - Teal spectrum
  secondary: '#5EABD6',    // Teal
  secondaryLight: '#80C7E8', // Light Teal
  secondaryDark: '#3A8BB0',  // Dark Teal
  
  // Accent colors - Gold spectrum
  accent: '#FFB74D',       // Light Gold (brighter for dark mode)
  accentLight: '#FFD54F',  // Even lighter Gold
  accentDark: '#FFA000',   // Dark Gold
  
  // Neutral colors
  white: '#FFFFFF',
  black: '#000000',
  grayLight: '#424242',
  gray: '#9E9E9E',
  grayDark: '#F5F5F5',
  
  // Status colors
  success: '#66BB6A',      // Green (lighter for dark mode)
  warning: '#FFD54F',      // Yellow (brighter for dark mode)
  error: '#EF5350',        // Red (lighter for dark mode)
  info: '#42A5F5',         // Blue (lighter for dark mode)
  
  // Text colors
  textPrimary: '#FFFFFF',
  textSecondary: '#BDBDBD',
  textDisabled: '#757575',
  textOnPrimary: '#000000',
  textOnSecondary: '#000000',
  
  // Background colors
  background: '#121212',
  backgroundSecondary: '#1E1E1E',
  backgroundCard: '#2D2D2D',
  
  // Surface colors
  surface: '#1E1E1E',
  surfaceVariant: '#2D2D2D',
  
  // Card colors
  cardBackground: 'rgba(51, 153, 255, 0.1)',
  cardBorder: 'rgba(51, 153, 255, 0.3)',
  
  // Border colors
  border: '#424242',
  borderLight: '#616161',
  borderDark: '#212121',
  
  // Other colors
  divider: '#334155',
  // Overlay color for modals
  overlay: 'rgba(0, 0, 0, 0.7)',
  
  // Input colors
  inputBackground: '#2D2D2D',
  inputBorder: '#424242',
  inputPlaceholder: '#BDBDBD',
  
  // Button colors
  buttonPrimary: '#3399FF',
  buttonPrimaryText: '#000000',
  buttonSecondary: '#5EABD6',
  buttonSecondaryText: '#FFFFFF',
  buttonDisabled: '#757575',
  buttonDisabledText: '#BDBDBD',
  
  // Header colors
  headerBackground: '#3399FF',
  headerText: '#000000',
  
  // Modal colors
  modalBackground: '#2D2D2D',
  modalText: '#FFFFFF'
};

// Create theme context
interface ThemeContextType {
  theme: AppTheme;
  toggleTheme: () => void;
  isDarkMode: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Theme provider component
export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isTablet } = useDeviceType();
  const [colorScheme, setColorScheme] = useState<ColorSchemeName>(Appearance.getColorScheme());
  
  // Listen for system theme changes
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setColorScheme(colorScheme);
    });
    
    return () => subscription.remove();
  }, []);
  
  // Toggle theme manually
  const toggleTheme = () => {
    setColorScheme(prev => prev === 'dark' ? 'light' : 'dark');
  };
  
  // Determine if dark mode is active
  const isDarkMode = colorScheme === 'dark';
  
  // Get current color palette
  const currentPalette = isDarkMode ? darkPalette : lightPalette;
  
  // Create theme object with enhanced design system
  const theme: AppTheme = {
    colors: currentPalette,
    isDark: isDarkMode,
    // Enhanced gradient definitions
    gradients: {
      primary: [currentPalette.primary, currentPalette.primaryDark],
      primaryExtended: [currentPalette.primaryLight, currentPalette.primary, currentPalette.primaryDark],
      secondary: [currentPalette.secondary, currentPalette.secondaryDark],
      accent: [currentPalette.accent, currentPalette.accentDark],
      background: [currentPalette.background, currentPalette.backgroundSecondary],
      // New gradients specifically for the redesign with blue linear gradients
      blueLinear: [currentPalette.primaryLight, currentPalette.primary],
      blueLinearExtended: [currentPalette.primaryLight, currentPalette.primary, currentPalette.primaryDark],
    },
    // Typography scale
    typography: {
      h1: { fontSize: 32, fontWeight: 'bold', lineHeight: 40 },
      h2: { fontSize: 28, fontWeight: 'bold', lineHeight: 36 },
      h3: { fontSize: 24, fontWeight: 'bold', lineHeight: 32 },
      bodyLarge: { fontSize: 18, fontWeight: 'normal', lineHeight: 24 },
      body: { fontSize: 16, fontWeight: 'normal', lineHeight: 22 },
      bodySmall: { fontSize: 14, fontWeight: 'normal', lineHeight: 20 },
      caption: { fontSize: 12, fontWeight: 'normal', lineHeight: 16 },
    },
    // Spacing system (based on 8-point grid)
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      xxl: 48,
    },
    // Border radius scale
    borderRadius: {
      sm: 4,
      md: 8,
      lg: 16,
      xl: 24,
      full: 999,
    },
    // Elevation system
    elevation: {
      none: {},
      low: {
        shadowColor: isDarkMode ? '#FFFFFF' : '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: isDarkMode ? 0.1 : 0.05,
        shadowRadius: 2,
        elevation: 2,
      },
      medium: {
        shadowColor: isDarkMode ? '#FFFFFF' : '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDarkMode ? 0.15 : 0.1,
        shadowRadius: 4,
        elevation: 4,
      },
      high: {
        shadowColor: isDarkMode ? '#FFFFFF' : '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: isDarkMode ? 0.2 : 0.15,
        shadowRadius: 8,
        elevation: 8,
      },
    },
  };
  
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use theme
export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }
  return context;
};

// Export the theme context for direct access if needed
export default ThemeContext;