import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Dimensions } from 'react-native';
import { BaseToast, ErrorToast } from 'react-native-toast-message';

// Customize success and error styles
let {width,height} = Dimensions.get("window")

// Create a function that returns toast config with access to theme
export const useToastConfig = () => {
  const { theme } = useAppTheme();
  const { colors } = theme;

  return {
    success: (props: any) => (
      <BaseToast
        {...props}
        style={{ borderLeftColor: colors.success, backgroundColor: colors.primary, zIndex : 1000000000 }}
        contentContainerStyle={{ paddingHorizontal: width*.04 }}
        text1Style={{
          fontSize: width*.05,
          fontWeight: 'bold',
          color: colors.textOnPrimary,
        }}
        text2Style={{
          fontSize: width*.03,
          color: colors.textOnPrimary,
        }}
      />
    ),
    error: (props: any) => (
      <ErrorToast
        {...props}
        style={{ borderLeftColor: colors.error, zIndex : 1000000000 }}
        contentContainerStyle={{ }}
        text1Style={{
          fontSize: width*.035,
          fontWeight: 'bold',
          color: colors.textPrimary,
        }}
        text2Style={{
          fontSize: width*.025,
          color: colors.textPrimary,
          textAlign:"center",
          width:width*.7
        }}
      />
    ),
  };
};

// Fallback static config for cases where hook can't be used
export const toastConfig = {
  success: (props: any) => (
    <BaseToast
      {...props}
      style={{ borderLeftColor: '#4CAF50', backgroundColor: '#0046FF', zIndex : 1000000000 }}
      contentContainerStyle={{ paddingHorizontal: width*.04 }}
      text1Style={{
        fontSize: width*.05,
        fontWeight: 'bold',
        color: '#FFFFFF',
      }}
      text2Style={{
        fontSize: width*.03,
        color: '#FFFFFF',
      }}
    />
  ),
  error: (props: any) => (
    <ErrorToast
      {...props}
      style={{ borderLeftColor: '#F44336', zIndex : 1000000000 }}
      contentContainerStyle={{ }}
      text1Style={{
        fontSize: width*.035,
        fontWeight: 'bold',
        color: '#212121',
      }}
      text2Style={{
        fontSize: width*.025,
        color: '#212121',
        textAlign:"center",
        width:width*.7
      }}
    />
  ),
};