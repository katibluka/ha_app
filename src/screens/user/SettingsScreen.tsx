import { Card } from '@/src/components/Card';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const router = useRouter();
  const { theme, toggleTheme, isDarkMode } = useAppTheme();
  const { t, isRTL, toggleLanguage } = useLanguage();
  const { colors } = theme;
  
  const [notifications, setNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);

  const generalSettings = [
    {
      id: 'language',
      title: t.language || 'Language',
      value: isRTL ? 'العربية' : 'English',
      icon: 'globe',
      onPress: toggleLanguage,
    },
    {
      id: 'theme',
      title: t.theme || 'Theme',
      value: isDarkMode ? t.dark || 'Dark' : t.light || 'Light',
      icon: isDarkMode ? 'moon' : 'sun',
      onPress: toggleTheme,
    },
  ];

  const notificationSettings = [
    {
      id: 'push',
      title: t.pushNotifications || 'Push Notifications',
      value: notifications,
      onValueChange: setNotifications,
    },
    {
      id: 'email',
      title: t.emailNotifications || 'Email Notifications',
      value: emailNotifications,
      onValueChange: setEmailNotifications,
    },
    {
      id: 'sms',
      title: t.smsNotifications || 'SMS Notifications',
      value: smsNotifications,
      onValueChange: setSmsNotifications,
    },
  ];

  const supportSettings = [
    {
      id: 'help',
      title: t.helpCenter || 'Help Center',
      icon: 'help-circle',
      onPress: () => router.push('/help'),
    },
    {
      id: 'faq',
      title: t.faq || 'FAQ',
      icon: 'message-circle',
      onPress: () => router.push('/faq'),
    },
    {
      id: 'contact',
      title: t.contactUs || 'Contact Us',
      icon: 'mail',
      onPress: () => router.push('/contact'),
    },
    {
      id: 'about',
      title: t.about || 'About',
      icon: 'info',
      onPress: () => router.push('/about'),
    },
  ];

  const renderGeneralSetting = ({ item }: { item: typeof generalSettings[0] }) => (
    <TouchableOpacity 
      style={[styles.settingItem, { borderBottomColor: colors.border }]}
      onPress={item.onPress}
    >
      <View style={styles.settingItemContent}>
        <Feather name={item.icon as any} size={20} color={colors.textPrimary} />
        <Text style={[styles.settingItemText, { color: colors.textPrimary }]}>
          {item.title}
        </Text>
      </View>
      <View style={styles.settingItemValue}>
        <Text style={[styles.settingItemValueText, { color: colors.textSecondary }]}>
          {item.value}
        </Text>
        <Feather name="chevron-right" size={20} color={colors.textSecondary} />
      </View>
    </TouchableOpacity>
  );

  const renderNotificationSetting = ({ item }: { item: typeof notificationSettings[0] }) => (
    <View 
      style={[styles.settingItem, { borderBottomColor: colors.border }]}
    >
      <View style={styles.settingItemContent}>
        <Text style={[styles.settingItemText, { color: colors.textPrimary }]}>
          {item.title}
        </Text>
      </View>
      <Switch
        trackColor={{ false: colors.switchTrackFalse, true: colors.switchTrackTrue }}
        thumbColor={item.value ? colors.switchThumbTrue : colors.switchThumbFalse}
        ios_backgroundColor={colors.switchTrackFalse}
        onValueChange={item.onValueChange}
        value={item.value}
      />
    </View>
  );

  const renderSupportSetting = ({ item }: { item: typeof supportSettings[0] }) => (
    <TouchableOpacity 
      style={[styles.settingItem, { borderBottomColor: colors.border }]}
      onPress={item.onPress}
    >
      <View style={styles.settingItemContent}>
        <Feather name={item.icon as any} size={20} color={colors.textPrimary} />
        <Text style={[styles.settingItemText, { color: colors.textPrimary }]}>
          {item.title}
        </Text>
      </View>
      <Feather name="chevron-right" size={20} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.settings || 'Settings'}
        </Text>
        <View style={{ width: 24 }} /> {/* Spacer for alignment */}
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* General Settings */}
        <Card variant="elevated" style={styles.settingsCard}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.general || 'General'}
          </Text>
          {generalSettings.map((item, index) => (
            <View key={item.id}>
              {renderGeneralSetting({ item })}
              {index < generalSettings.length - 1 && (
                <View style={[styles.settingDivider, { backgroundColor: colors.border }]} />
              )}
            </View>
          ))}
        </Card>

        {/* Notification Settings */}
        <Card variant="elevated" style={styles.settingsCard}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.notifications || 'Notifications'}
          </Text>
          {notificationSettings.map((item, index) => (
            <View key={item.id}>
              {renderNotificationSetting({ item })}
              {index < notificationSettings.length - 1 && (
                <View style={[styles.settingDivider, { backgroundColor: colors.border }]} />
              )}
            </View>
          ))}
        </Card>

        {/* Support Settings */}
        <Card variant="elevated" style={styles.settingsCard}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.support || 'Support'}
          </Text>
          {supportSettings.map((item, index) => (
            <View key={item.id}>
              {renderSupportSetting({ item })}
              {index < supportSettings.length - 1 && (
                <View style={[styles.settingDivider, { backgroundColor: colors.border }]} />
              )}
            </View>
          ))}
        </Card>

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={[styles.versionText, { color: colors.textSecondary }]}>
            {t.version || 'Version'} 1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    paddingBottom: 24,
  },
  settingsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    padding: 16,
    paddingBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  settingItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingItemText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 16,
  },
  settingItemValue: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingItemValueText: {
    fontSize: 16,
    marginRight: 8,
  },
  settingDivider: {
    height: 1,
    marginLeft: 16,
  },
  versionContainer: {
    alignItems: 'center',
    marginTop: 16,
  },
  versionText: {
    fontSize: 14,
  },
});