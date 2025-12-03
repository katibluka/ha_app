import { Card } from '@/src/components/Card';
import { OrderStatusBadge } from '@/src/components/OrderStatusBadge';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Order {
  id: string;
  date: string;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  total: number;
  itemCount: number;
}

export default function OrdersScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors } = theme;
  
  const [orders] = useState<Order[]>([
    {
      id: 'ORD-001',
      date: '2023-06-15',
      status: 'completed',
      total: 89.97,
      itemCount: 3,
    },
    {
      id: 'ORD-002',
      date: '2023-06-10',
      status: 'processing',
      total: 45.99,
      itemCount: 1,
    },
    {
      id: 'ORD-003',
      date: '2023-06-05',
      status: 'pending',
      total: 124.95,
      itemCount: 5,
    },
    {
      id: 'ORD-004',
      date: '2023-05-28',
      status: 'completed',
      total: 67.50,
      itemCount: 2,
    },
  ]);

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const handleOrderPress = (orderId: string) => {
    router.push(`/order/${orderId}`);
  };

  const renderOrder = ({ item }: { item: Order }) => (
    <Card 
      variant="elevated" 
      style={styles.orderCard}
      onPress={() => handleOrderPress(item.id)}
    >
      <View style={styles.orderHeader}>
        <Text style={[styles.orderId, { color: colors.textPrimary }]}>
          {item.id}
        </Text>
        <OrderStatusBadge status={item.status} />
      </View>
      
      <View style={styles.orderDetails}>
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
            {t.date || 'Date'}:
          </Text>
          <Text style={[styles.detailValue, { color: colors.textPrimary }]}>
            {formatDate(item.date)}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
            {t.items || 'Items'}:
          </Text>
          <Text style={[styles.detailValue, { color: colors.textPrimary }]}>
            {item.itemCount}
          </Text>
        </View>
        
        <View style={[styles.detailRow, styles.totalRow]}>
          <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
            {t.total || 'Total'}:
          </Text>
          <Text style={[styles.totalValue, { color: colors.primary }]}>
            ${item.total.toFixed(2)}
          </Text>
        </View>
      </View>
      
      <TouchableOpacity 
        style={styles.viewButton}
        onPress={() => handleOrderPress(item.id)}
      >
        <Text style={[styles.viewButtonText, { color: colors.primary }]}>
          {t.viewDetails || 'View Details'}
        </Text>
        <Feather name="chevron-right" size={16} color={colors.primary} />
      </TouchableOpacity>
    </Card>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.myOrders || 'My Orders'}
        </Text>
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="clipboard" size={64} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t.noOrders || 'No orders yet'}
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
            {t.startShopping || 'Start shopping to place your first order'}
          </Text>
          <TouchableOpacity 
            style={[styles.continueButton, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/')}
          >
            <Text style={[styles.continueButtonText, { color: colors.textOnPrimary }]}>
              {t.continueShopping || 'Continue Shopping'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderOrder}
          contentContainerStyle={styles.ordersList}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  continueButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  ordersList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  orderCard: {
    marginBottom: 16,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  orderDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalRow: {
    marginBottom: 0,
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
});