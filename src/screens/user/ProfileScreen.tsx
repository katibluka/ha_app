import { Card } from '@/src/components/Card';
import { UserAvatar } from '@/src/components/UserAvatar';
import { useContextApp } from '@/src/contexts/AppContext';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors } = theme;
  const { UserInformation, logout } = useContextApp();
  
  const [userData] = useState({
    firstName: UserInformation?.UserInformation?.firstname || 'John',
    lastName: UserInformation?.UserInformation?.lastname || 'Doe',
    email: UserInformation?.UserInformation?.email || 'john.doe@example.com',
    phone: UserInformation?.UserInformation?.phonenumber || '+1 (555) 123-4567',
    address: '123 Pet Street, Animal City, AC 12345',
    memberSince: 'January 2023',
  });

  const menuItems = [
    {
      id: 'orders',
      title: t.myOrders || 'My Orders',
      icon: 'clipboard',
      onPress: () => router.push('/myorders'),
    },
    {
      id: 'wishlist',
      title: t.wishlist || 'Wishlist',
      icon: 'heart',
      onPress: () => router.push('/wishlist'),
    },
    {
      id: 'addresses',
      title: t.addresses || 'Addresses',
      icon: 'map-pin',
      onPress: () => router.push('/addresses'),
    },
    {
      id: 'payment',
      title: t.paymentMethods || 'Payment Methods',
      icon: 'credit-card',
      onPress: () => router.push('/payment-methods'),
    },
    {
      id: 'notifications',
      title: t.notifications || 'Notifications',
      icon: 'bell',
      onPress: () => router.push('/notifications'),
    },
    {
      id: 'settings',
      title: t.settings || 'Settings',
      icon: 'settings',
      onPress: () => router.push('/settings'),
    },
  ];

  const handleLogout = () => {
    Alert.alert(
      t.logout || 'Logout',
      t.logoutConfirmation || 'Are you sure you want to logout?',
      [
        { text: t.cancel || 'Cancel', style: 'cancel' },
        { 
          text: t.logout || 'Logout', 
          style: 'destructive',
          onPress: logout
        },
      ]
    );
  };

  const handleEditProfile = () => {
    router.push('/edit-profile');
  };

  const renderMenuItem = ({ item }: { item: typeof menuItems[0] }) => (
    <TouchableOpacity 
      style={[styles.menuItem, { borderBottomColor: colors.border }]}
      onPress={item.onPress}
    >
      <View style={styles.menuItemContent}>
        <Feather name={item.icon as any} size={20} color={colors.textPrimary} />
        <Text style={[styles.menuItemText, { color: colors.textPrimary }]}>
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
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.profile || 'Profile'}
        </Text>
        <TouchableOpacity onPress={handleEditProfile}>
          <Feather name="edit" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Profile Info */}
        <Card variant="elevated" style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <UserAvatar 
              name={`${userData.firstName} ${userData.lastName}`}
              size="large"
            />
            <View style={styles.profileInfo}>
              <Text style={[styles.profileName, { color: colors.textPrimary }]}>
                {userData.firstName} {userData.lastName}
              </Text>
              <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
                {userData.email}
              </Text>
              <Text style={[styles.memberSince, { color: colors.textSecondary }]}>
                {t.memberSince || 'Member since'} {userData.memberSince}
              </Text>
            </View>
          </View>
          
          <View style={[styles.profileStats, { borderColor: colors.border }]}>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>12</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t.orders || 'Orders'}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>5</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t.wishlistItems || 'Wishlist'}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>3</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t.addresses || 'Addresses'}</Text>
            </View>
          </View>
        </Card>

        {/* Menu Items */}
        <Card variant="elevated" style={styles.menuCard}>
          {menuItems.map((item, index) => (
            <View key={item.id}>
              {renderMenuItem({ item })}
              {index < menuItems.length - 1 && (
                <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />
              )}
            </View>
          ))}
        </Card>

        {/* Logout Button */}
        <TouchableOpacity 
          style={[styles.logoutButton, { backgroundColor: colors.error }]}
          onPress={handleLogout}
        >
          <Feather name="log-out" size={20} color={colors.textOnPrimary} />
          <Text style={[styles.logoutText, { color: colors.textOnPrimary }]}>
            {t.logout || 'Logout'}
          </Text>
        </TouchableOpacity>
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
    fontSize: 24,
    fontWeight: 'bold',
  },
  content: {
    paddingBottom: 24,
  },
  profileCard: {
    margin: 16,
    padding: 20,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileInfo: {
    flex: 1,
    marginLeft: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 16,
    marginBottom: 4,
  },
  memberSince: {
    fontSize: 14,
  },
  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 20,
    borderTopWidth: 1,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
  },
  menuCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 0,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 16,
  },
  menuDivider: {
    height: 1,
    marginLeft: 16,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});