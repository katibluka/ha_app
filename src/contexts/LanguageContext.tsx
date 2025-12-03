import { Language, Translations } from '@/types/translations';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Alert, I18nManager, Platform } from 'react-native';
import RNRestart from 'react-native-restart';

import arTranslations from '../../assets/language/ar.json';
import enTranslations from '../../assets/language/en.json';
import frTranslations from '../../assets/language/fr.json';

interface LanguageContextType {
  currentLanguage: Language;
  translations: Translations;
  changeLanguage: (language: Language) => Promise<void>;
  isRTL: boolean;
  t: Translations;
}

const translations: Record<Language, Translations> = {
  en: enTranslations,
  fr: frTranslations,
  ar: arTranslations,
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState<Language>('en');
  const [isRTL, setIsRTL] = useState<boolean>(false);

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('userLanguage');
      if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'fr' || savedLanguage === 'ar')) {
        const lang = savedLanguage as Language;
        setCurrentLanguage(lang);
        const shouldBeRTL = lang === 'ar';
        setIsRTL(shouldBeRTL);
        
        // Only set RTL on native platforms, not on web
        if (Platform.OS !== 'web') {
          // Check if RTL needs to be changed
          if (I18nManager.isRTL !== shouldBeRTL) {
            try {
              I18nManager.allowRTL(shouldBeRTL);
              I18nManager.forceRTL(shouldBeRTL);
            } catch (error) {
              console.error('Error setting RTL:', error);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error loading language:', error);
    }
  };

  const changeLanguage = async (language: Language) => {
    try {
      const wasRTL = currentLanguage === 'ar';
      const willBeRTL = language === 'ar';
      
      // Save language preference first
      await AsyncStorage.setItem('userLanguage', language);
      
      // If RTL direction changed, we need to reload the app
      if (wasRTL !== willBeRTL) {
        // Set RTL settings before restart
        if (Platform.OS !== 'web') {
          try {
            I18nManager.allowRTL(willBeRTL);
            I18nManager.forceRTL(willBeRTL);
          } catch (error) {
            console.error('Error setting RTL before restart:', error);
          }
        }
        
        // Show alert and restart app
        Alert.alert(
          willBeRTL ? 'إعادة تشغيل التطبيق' : 'Restart App',
          willBeRTL 
            ? 'سيتم إعادة تشغيل التطبيق لتطبيق التغييرات'
            : 'The app will restart to apply the language changes',
          [
            {
              text: willBeRTL ? 'حسناً' : 'OK',
              onPress: async () => {
                try {
                  // Use Expo Updates for reload if available, otherwise use RNRestart
                  if (Platform.OS === 'web') {
                    // For web, just reload the page
                    if (typeof window !== 'undefined') {
                      window.location.reload();
                    }
                  } else if (Updates.isEnabled) {
                    // Use Expo Updates to reload
                    await Updates.reloadAsync();
                  } else {
                    // Fallback to RNRestart
                    RNRestart.restart();
                  }
                } catch (error) {
                  console.error('Error restarting app:', error);
                  // Fallback to simple restart
                  RNRestart.restart();
                }
              }
            }
          ],
          { cancelable: false }
        );
      } else {
        // No RTL change, just update the language
        setCurrentLanguage(language);
        setIsRTL(willBeRTL);
      }
    } catch (error) {
      console.error('Error changing language:', error);
      Alert.alert(
        'Error',
        'Failed to change language. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  const value: LanguageContextType = {
    currentLanguage,
    translations: translations[currentLanguage],
    changeLanguage,
    isRTL,
    t: translations[currentLanguage],
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};