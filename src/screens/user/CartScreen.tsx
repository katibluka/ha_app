import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { QuantitySelector } from '@/src/components/QuantitySelector';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface CartItem {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

export default function CartScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors } = theme;
  const [cartItems, setCartItems] = useState<CartItem[]>([
    {
      id: 1,
      title: 'Premium Dog Food',
      price: 24.99,
      image: 'https://placehold.co/100x100/4A90E2/FFFFFF?text=Dog+Food',
      quantity: 2,
    },
    {
      id: 2,
      title: 'Cat Toy Set',
      price: 15.99,
      image: 'https://placehold.co/100x100/50C878/FFFFFF?text=Cat+Toys',
      quantity: 1,
    },
  ]);

  const handleQuantityChange = (id: number, newQuantity: number) => {
    if (newQuantity === 0) {
      // Remove item from cart
      setCartItems(cartItems.filter(item => item.id !== id));
    } else {
      // Update item quantity
      setCartItems(cartItems.map(item => 
        item.id === id ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleCheckout = () => {
    router.push('/checkout');
  };

  const handleRemoveItem = (id: number) => {
    Alert.alert(
      t.removeItem || 'Remove Item',
      t.removeItemConfirm || 'Are you sure you want to remove this item from your cart?',
      [
        { text: t.cancel || 'Cancel', style: 'cancel' },
        { 
          text: t.remove || 'Remove', 
          style: 'destructive',
          onPress: () => setCartItems(cartItems.filter(item => item.id !== id))
        },
      ]
    );
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <Card variant="elevated" style={styles.cartItem}>
      <View style={styles.itemContent}>
        <View style={[styles.itemImage, { backgroundColor: colors.surface }]}>
          <Text style={{ color: colors.textPrimary }}>📷</Text>
        </View>
        <View style={styles.itemDetails}>
          <Text style={[styles.itemTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.itemPrice, { color: colors.primary }]}>
            ${item.price.toFixed(2)}
          </Text>
        </View>
        <View style={styles.itemActions}>
          <QuantitySelector
            quantity={item.quantity}
            onIncrement={() => handleQuantityChange(item.id, item.quantity + 1)}
            onDecrement={() => handleQuantityChange(item.id, item.quantity - 1)}
            min={1}
          />
          <TouchableOpacity 
            onPress={() => handleRemoveItem(item.id)}
            style={styles.removeButton}
          >
            <Feather name="trash-2" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.shoppingCart || 'Shopping Cart'}
        </Text>
        <Text style={[styles.itemCount, { color: colors.textSecondary }]}>
          {cartItems.length} {cartItems.length === 1 ? t.item : t.items}
        </Text>
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Feather name="shopping-cart" size={64} color={colors.textSecondary} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t.cartEmpty || 'Your cart is empty'}
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
            {t.addItemsToCart || 'Add some items to your cart'}
          </Text>
          <Button 
            title={t.continueShopping || "Continue Shopping"} 
            onPress={() => router.push('/')} 
            style={styles.continueButton}
          />
        </View>
      ) : (
        <>
          {/* Cart Items */}
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderCartItem}
            contentContainerStyle={styles.cartList}
            showsVerticalScrollIndicator={false}
          />

          {/* Summary */}
          <View style={[styles.summary, { backgroundColor: colors.surface }]}>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                {t.subtotal || 'Subtotal'}
              </Text>
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
                ${calculateTotal().toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                {t.shipping || 'Shipping'}
              </Text>
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
                {t.free || 'Free'}
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={[styles.totalLabel, { color: colors.textPrimary }]}>
                {t.total || 'Total'}
              </Text>
              <Text style={[styles.totalValue, { color: colors.primary }]}>
                ${calculateTotal().toFixed(2)}
              </Text>
            </View>
            <Button 
              title={t.proceedToCheckout || "Proceed to Checkout"} 
              onPress={handleCheckout}
              style={styles.checkoutButton}
            />
          </View>
        </>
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
  itemCount: {
    fontSize: 16,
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
    width: '100%',
    maxWidth: 200,
  },
  cartList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  cartItem: {
    marginBottom: 16,
  },
  itemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  itemDetails: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemActions: {
    alignItems: 'flex-end',
  },
  removeButton: {
    marginTop: 8,
    padding: 8,
  },
  summary: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalRow: {
    marginBottom: 16,
  },
  summaryLabel: {
    fontSize: 16,
  },
  summaryValue: {
    fontSize: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  checkoutButton: {
    marginTop: 8,
  },
});