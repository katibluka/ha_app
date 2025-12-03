import { useContextApp } from '@/src/contexts/AppContext';
import { useLanguage } from "@/src/contexts/LanguageContext";
import { useLocalAuth } from "@/src/contexts/LocalAuthContext";
import { useAppTheme } from "@/src/contexts/ThemeContext";
import apiClient from '@/src/services/api/client';
import { Language } from "@/types/translations";
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from "expo-router";
import * as SecureStore from 'expo-secure-store';
import { useState } from "react";
import {
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from 'react-native-toast-message';

const { width, height } = Dimensions.get("window");

export default function SettingsScreen() {
  const { currentLanguage, t, isRTL, changeLanguage } = useLanguage();
  const { isEnabled, toggleAuth, lockTime, setLockTime, authenticate } = useLocalAuth();
  const { theme, isDarkMode, toggleTheme } = useAppTheme();
  const { logout } = useContextApp();
  const { colors, gradientColors } = theme;
  const [showTimeModal, setShowTimeModal] = useState(false);
  
  const [settings, setSettings] = useState({
    pushNotifications: true,
    emailNotifications: false,
    smsNotifications: true,
    profileVisibility: true,
    showEmail: true,
    showPhone: false,
    autoUpdate: true,
    dataSaver: false,
  });

  const toggleSetting = async (key: keyof typeof settings) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleTwoFactorToggle = async () => {
    if (!isEnabled) {
      // Enabling: authenticate first
      const auth = await authenticate();
      if (!auth) {
        Alert.alert(
          t.authenticationFailed || "Authentication Failed",
          t.authenticationFailedDesc || "Unable to verify your identity. Please try again.",
          [{ text: t.ok || "OK" }]
        );
        return;
      }
      // Show time selection modal after successful authentication
      setShowTimeModal(true);
    } else {
      // Disabling: confirm first
      Alert.alert(
        t.disableTwoFactor || "Disable Biometric Lock",
        t.disableTwoFactorDesc || "Are you sure you want to disable biometric authentication?",
        [
          { text: t.cancel || "Cancel", style: 'cancel' },
          { 
            text: t.disable || "Disable", 
            style: 'destructive', 
            onPress: async () => {
              await toggleAuth(false);
            }
          }
        ]
      );
    }
  };

  const handleTimeSelection = async (time: number | "until_change") => {
    await setLockTime(time);
    await toggleAuth(true);
    setShowTimeModal(false);
  };

  const handleLanguageChange = async (lang: Language) => {
    await changeLanguage(lang);
  };

  const handleLogout = async () => {
    Alert.alert(
      t.logout,
      t.logoutDesc,
      [
        { text: t.cancel, style: 'cancel' },
        { 
          text: t.logout, 
          style: 'destructive', 
          onPress: async () => {
            try {
              // Clear user data and navigate to login
              await SecureStore.deleteItemAsync('thetoken');
              await SecureStore.deleteItemAsync('locktime');
              Toast.show({
                type: 'success',
                text1: 'Logged Out',
                text2: 'You have been successfully logged out'
              });
              // Navigation will be handled by auth context
            } catch (error) {
              console.error('Logout error:', error);
              Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Failed to logout'
              });
            }
          }
        }
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      t.deleteAccount,
      t.deleteAccountDesc,
      [
        { text: t.cancel, style: 'cancel' },
        { 
          text: t.deleteAccount, 
          style: 'destructive', 
          onPress: () => {
            // Show confirmation dialog before proceeding
            Alert.alert(
              t.confirmDeletion || 'Confirm Account Deletion',
              t.deleteAccountWarning || 'Are you sure you want to delete your account? This action cannot be undone.',
              [
                { text: t.cancel, style: 'cancel' },
                { 
                  text: t.deleteAccount, 
                  style: 'destructive', 
                  onPress: async () => {
                    try {
                      // Call the API to delete the account
                      const response = await apiClient.delete('/delete-account');
                      
                      // If successful, log the user out
                      if (response.status === 200) {
                        await logout();
                        Toast.show({
                          type: 'success',
                          text1: t.accountDeleted || 'Account Deleted',
                          text2: t.accountDeletedDesc || 'Your account has been successfully deleted.'
                        });
                      } else {
                        throw new Error('Failed to delete account');
                      }
                    } catch (error) {
                      console.error('Account deletion error:', error);
                      Toast.show({
                        type: 'error',
                        text1: t.deletionFailed || 'Deletion Failed',
                        text2: t.deletionFailedDesc || 'Failed to delete account. Please try again later.'
                      });
                    }
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  const LanguageButton = ({ lang, flag }: { lang: Language, flag: string }) => (
    <TouchableOpacity
      style={[
        styles.languageButton,
        { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder },
        currentLanguage === lang && { borderColor: colors.primary, backgroundColor: colors.primary }
      ]}
      onPress={() => handleLanguageChange(lang)}
      activeOpacity={0.7}
    >
      <Text style={styles.languageFlag}>{flag}</Text>
      <Text style={[
        styles.languageText,
        { color: colors.textPrimary },
        currentLanguage === lang && { color: colors.textOnPrimary }
      ]}>
        {lang === 'en' ? t.english : lang === 'fr' ? t.french : t.arabic}
      </Text>
      {currentLanguage === lang && (
        <Ionicons name="checkmark-circle" size={20} color={colors.textOnPrimary} />
      )}
    </TouchableOpacity>
  );

  const SettingItem = ({ 
    icon, 
    title, 
    description, 
    value, 
    onToggle,
    showSwitch = true 
  }: { 
    icon: string, 
    title: string, 
    description: string, 
    value?: boolean, 
    onToggle?: () => void,
    showSwitch?: boolean 
  }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingIconContainer}>
        <LinearGradient
          colors={gradientColors}
          style={styles.settingIconGradient}
        >
          <Ionicons name={icon as any} size={20} color={colors.textOnPrimary} />
        </LinearGradient>
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, isRTL && styles.textRTL, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[styles.settingDescription, isRTL && styles.textRTL, { color: colors.textSecondary }]}>{description}</Text>
      </View>
      {showSwitch && (
        <Switch
          value={value}
          onValueChange={onToggle}
          trackColor={{ false: colors.divider, true: colors.primary }}
          thumbColor={value ? colors.textOnPrimary : colors.textSecondary}
        />
      )}
    </View>
  );

  const NavigationItem = ({ 
    icon, 
    title, 
    onPress,
    danger = false
  }: { 
    icon: string, 
    title: string, 
    onPress: () => void,
    danger?: boolean
  }) => (
    <TouchableOpacity 
      style={styles.navigationItem}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.settingIconContainer}>
        <LinearGradient
          colors={danger ? [colors.error, colors.error] : gradientColors}
          style={styles.settingIconGradient}
        >
          <Ionicons name={icon as any} size={20} color={colors.textOnPrimary} />
        </LinearGradient>
      </View>
      <Text style={[
        styles.settingTitle, 
        danger && styles.dangerText,
        isRTL && styles.textRTL,
        { color: danger ? colors.error : colors.textPrimary }
      ]}>{title}</Text>
      <Ionicons 
        name={isRTL ? "chevron-back" : "chevron-forward"} 
        size={20} 
        color={colors.textSecondary} 
      />
    </TouchableOpacity>
  );

  const SectionHeader = ({ title }: { title: string }) => (
    <Text style={[styles.sectionHeader, isRTL && styles.textRTL, { color: colors.textPrimary }]}>{title}</Text>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top", "bottom"]}>
      <LinearGradient
        colors={gradientColors}
        style={styles.gradient}
      >
        <ScrollView 
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.headerTitle, isRTL && styles.textRTL, { color: colors.textOnPrimary }]}>{t.settings}</Text>
            <Text style={[styles.headerSubtitle, isRTL && styles.textRTL, { color: colors.textSecondary }]}>{t.subtitle}</Text>
          </View>

          {/* Language Selection */}
          <View style={styles.section}>
            <SectionHeader title={t.language} />
            <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
              <Text style={[styles.languageDescription, isRTL && styles.textRTL, { color: colors.textSecondary }]}>{t.languageDesc}</Text>
              <View style={styles.languageContainer}>
                <LanguageButton lang="en" flag="🇬🇧" />
                <LanguageButton lang="fr" flag="🇫🇷" />
                <LanguageButton lang="ar" flag="🇩🇿" />
              </View>
            </View>
          </View>

          {/* Privacy & Security */}
          <View style={styles.section}>
            <SectionHeader title={t.privacy} />
            <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
              <SettingItem
                icon="shield-checkmark"
                title={t.twoFactor}
                description={t.twoFactorDesc}
                value={isEnabled}
                onToggle={handleTwoFactorToggle}
              />
              {isEnabled && (
                <>
                  <View style={[styles.divider, { backgroundColor: colors.divider }]} />
                  <TouchableOpacity 
                    style={styles.lockTimeItem}
                    onPress={async () => {
                      const auth = await authenticate();
                      if (auth) {
                        setShowTimeModal(true);
                      } else {
                        Alert.alert(
                          t.authenticationFailed || "Authentication Failed",
                          t.authenticationRequiredToChange || "Authentication is required to change lock time settings.",
                          [{ text: t.ok || "OK" }]
                        );
                      }
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={styles.settingIconContainer}>
                      <LinearGradient
                        colors={gradientColors}
                        style={styles.settingIconGradient}
                      >
                        <Ionicons name="time" size={20} color={colors.textOnPrimary} />
                      </LinearGradient>
                    </View>
                    <View style={styles.settingContent}>
                      <Text style={[styles.settingTitle, isRTL && styles.textRTL, { color: colors.textPrimary }]}>
                        {t.lockTime || "Lock Time"}
                      </Text>
                      <Text style={[styles.settingDescription, isRTL && styles.textRTL, { color: colors.textSecondary }]}>
                        {lockTime === "until_change"
                          ? (t.lockUntilChange || "Lock until I change it")
                          : `${t.lockTimeDesc || "Set auto-lock time"}: ${lockTime} ${t.minutes || "minutes"}`
                        }
                      </Text>
                    </View>
                    <Ionicons 
                      name={isRTL ? "chevron-back" : "chevron-forward"} 
                      size={20} 
                      color={colors.textSecondary} 
                    />
                  </TouchableOpacity>
                </>
              )}
              {/* <View style={styles.divider} /> */}
  
            </View>
          </View>

          {/* App Preferences */}
          <View style={styles.section}>
            <SectionHeader title={t.preferences} />
            <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
              <SettingItem
                icon="moon"
                title={t.darkMode}
                description={t.darkModeDesc}
                value={isDarkMode}
                onToggle={toggleTheme}
              />
              {/* <View style={styles.divider} /> */}
            </View>
          </View>

          {/* Support & Help */}
          <View style={styles.section}>

            <SectionHeader title={t.security} />
            <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>

              <NavigationItem
                icon="shield-checkmark"
                title={t.changePassword}
                onPress={ async() => {
                  if (!isEnabled) {
                    const auth = await authenticate();
                      if (auth) {
                        router.push("/changingpassword")
                      }else{
                        router.push("/changingpassword")
                      }
                  }else {
                    router.push("/changingpassword")
                  }
                }}
                />
            </View>
          </View>
          {/* Support & Help */}
          <View style={styles.section}>
            <SectionHeader title={t.support} />
            <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
              <NavigationItem
                icon="help-circle"
                title={t.helpCenter}
                onPress={() => Toast.show({
                  type: 'info',
                  text1: t.helpCenter,
                  text2: t.featureComingSoon
                })}
              />
              <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              <NavigationItem
                icon="chatbubbles"
                title={t.contactUs}
                onPress={() => Toast.show({
                  type: 'info',
                  text1: t.contactUs,
                  text2: 'Email: support@hayawani.com'
                })}
              />
              <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              <NavigationItem
                icon="bug"
                title={t.reportBug}
                onPress={() => { /* Report bug functionality */ }}
              />
              <View style={styles.divider} /> 
              <NavigationItem
                icon="star"
                title={t.rateApp}
                onPress={() => Toast.show({
                  type: 'info',
                  text1: t.rateApp,
                  text2: t.thankYouSupport
                })}
              />
            </View>
          </View>

          {/* About */}
          <View style={styles.section}>
            <SectionHeader title={t.about} />
            <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
              <View style={styles.versionItem}>
                <Text style={[styles.settingTitle, isRTL && styles.textRTL, { color: colors.textPrimary }]}>{t.version}</Text>
                <Text style={[styles.versionNumber, { color: colors.textSecondary }]}>1.0.0</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              <NavigationItem
                icon="document-text"
                title={t.termsOfService}
                onPress={() => Toast.show({
                  type: 'info',
                  text1: t.termsOfService,
                  text2: t.openingTerms
                })}
              />
              <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              <NavigationItem
                icon="shield"
                title={t.privacyPolicy}
                onPress={() => Toast.show({
                  type: 'info',
                  text1: t.privacyPolicy,
                  text2: t.openingPrivacyPolicy
                })}
              />
            </View>
          </View>

          {/* Delete Account */}
          <View style={styles.section}>
            <View style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
              <TouchableOpacity 
                style={styles.logoutItem}
                onPress={handleDeleteAccount}
                activeOpacity={0.7}
              >
                <Ionicons name="trash" size={24} color={colors.error} />
                <View style={styles.logoutContent}>
                  <Text style={[styles.dangerText, isRTL && styles.textRTL]}>{t.deleteAccount}</Text>
                  <Text style={[styles.logoutDescription, isRTL && styles.textRTL, { color: colors.textSecondary }]}>{t.deleteAccountDesc}</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Lock Time Selection Modal */}
        {showTimeModal && (
          <View style={[modalStyles.overlay, { backgroundColor: colors.overlay }]}>
            <View style={[modalStyles.box, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
              <Text style={[modalStyles.title, isRTL && styles.textRTL, { color: colors.textOnPrimary }]}>
                {t.selectLockTime || "Select Lock Time"}
              </Text>
              <Text style={[modalStyles.description, isRTL && styles.textRTL, { color: colors.textSecondary }]}>
                {t.lockTimeChangeDesc || "Choose how long the app stays unlocked before requiring authentication again"}
              </Text>

              {[1, 5, 10, 15, 30, 60, "until_change"].map((m) => (
                <TouchableOpacity
                  key={m}
                  style={[
                    modalStyles.button,
                    { backgroundColor: colors.cardBackground, borderColor: colors.primary },
                    lockTime === m && { backgroundColor: colors.primary }
                  ]}
                  onPress={() => handleTimeSelection(m as number | "until_change")}
                >
                  <Ionicons 
                    name={m === "until_change" ? "infinite" : "time"} 
                    size={20} 
                    color={lockTime === m ? colors.textOnPrimary : colors.textSecondary} 
                  />
                  <Text style={[
                    modalStyles.buttonText, 
                    { color: colors.textOnPrimary },
                    isRTL && styles.textRTL
                  ]}>
                    {m === "until_change"
                      ? (t.untilIChange || "Until I change it")
                      : `${m} ${t.minutes || "minutes"}`
                    }
                  </Text>
                  {lockTime === m && (
                    <Ionicons name="checkmark-circle" size={20} color={colors.textOnPrimary} />
                  )}
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                style={[modalStyles.cancel, { backgroundColor: colors.divider }]}
                onPress={() => setShowTimeModal(false)}
              >
                <Text style={[modalStyles.cancelText, isRTL && styles.textRTL, { color: colors.textOnPrimary }]}>
                  {t.cancel || "Cancel"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </LinearGradient>
    </SafeAreaView>
  );
}

const modalStyles = StyleSheet.create({
  description :{
    marginBottom : height*.005,
    textAlign :"center"
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  box: {
    width: "85%",
    maxWidth: 400,
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: "center",
  },
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 2,
  },
  buttonText: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  cancel: {
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
  },
  cancelText: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: '600',
  },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  container: {
    paddingHorizontal: width * 0.05,
  },
  header: {
    marginTop: height * 0.02,
    marginBottom: height * 0.03,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    marginBottom: height * 0.005,
  },
  headerSubtitle: {
    fontSize: width * 0.04,
  },
  section: {
    marginBottom: height * 0.025,
  },
  sectionHeader: {
    fontSize: width * 0.045,
    fontWeight: '700',
    marginBottom: height * 0.015,
    marginLeft: 5,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  languageDescription: {
    fontSize: width * 0.035,
    marginBottom: height * 0.02,
  },
  languageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  languageButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    padding: 12,
    borderWidth: 2,
    gap: 8,
  },
  languageFlag: {
    fontSize: 24,
  },
  languageText: {
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingIconContainer: {
    marginRight: 12,
  },
  settingIconGradient: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: width * 0.04,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: width * 0.032,
  },
  navigationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  lockTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  versionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  versionNumber: {
    fontSize: width * 0.04,
  },
  logoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  logoutContent: {
    flex: 1,
    marginLeft: 12,
  },
  logoutText: {
    fontSize: width * 0.04,
    fontWeight: '600',
    marginBottom: 2,
  },
  logoutDescription: {
    fontSize: width * 0.032,
  },
  dangerText: {
    fontWeight: '600',
  },
  textRTL: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});