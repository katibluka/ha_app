import { Button } from '@/src/components/Button';
import { Card } from '@/src/components/Card';
import { Input } from '@/src/components/Input';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface CartItem {
  id: number;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

export default function CheckoutScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors } = theme;
  
  // Form states
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');

  // Mock cart items
  const cartItems: CartItem[] = [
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
  ];

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const shippingCost = 0; // Free shipping
  const total = calculateSubtotal() + shippingCost;

  const handlePlaceOrder = () => {
    // Validate form
    if (!fullName || !address || !city || !zipCode) {
      Alert.alert(t.error || 'Error', t.fillAllFields || 'Please fill in all required fields');
      return;
    }

    if (paymentMethod === 'credit' && (!cardNumber || !expiryDate || !cvv)) {
      Alert.alert(t.error || 'Error', t.fillPaymentInfo || 'Please fill in all payment information');
      return;
    }

    // Place order logic would go here
    Alert.alert(
      t.orderPlaced || 'Order Placed!',
      t.orderConfirmation || 'Your order has been placed successfully!',
      [
        {
          text: 'OK',
          onPress: () => router.replace('/order-confirmation'),
        },
      ]
    );
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={styles.orderItem}>
      <Text style={[styles.itemName, { color: colors.textPrimary }]} numberOfLines={1}>
        {item.title}
      </Text>
      <View style={styles.itemDetails}>
        <Text style={[styles.itemPrice, { color: colors.textSecondary }]}>
          ${item.price.toFixed(2)} × {item.quantity}
        </Text>
        <Text style={[styles.itemTotal, { color: colors.textPrimary }]}>
          ${(item.price * item.quantity).toFixed(2)}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.checkout || 'Checkout'}
        </Text>
        <View style={{ width: 24 }} /> {/* Spacer for alignment */}
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.shippingAddress || 'Shipping Address'}
          </Text>
          <Card variant="elevated" style={styles.formCard}>
            <Input
              value={fullName}
              onChangeText={setFullName}
              placeholder={t.fullName || "Full Name"}
              style={styles.input}
            />
            <Input
              value={address}
              onChangeText={setAddress}
              placeholder={t.address || "Address"}
              style={styles.input}
            />
            <View style={styles.row}>
              <Input
                value={city}
                onChangeText={setCity}
                placeholder={t.city || "City"}
                style={[styles.input, styles.halfInput]}
              />
              <Input
                value={zipCode}
                onChangeText={setZipCode}
                placeholder={t.zipCode || "ZIP Code"}
                style={[styles.input, styles.halfInput, { marginLeft: 8 }]}
              />
            </View>
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.paymentMethod || 'Payment Method'}
          </Text>
          <Card variant="elevated" style={styles.formCard}>
            <View style={styles.paymentOptions}>
              <TouchableOpacity 
                style={[
                  styles.paymentOption, 
                  paymentMethod === 'credit' && styles.selectedPaymentOption,
                  { borderColor: paymentMethod === 'credit' ? colors.primary : colors.border }
                ]}
                onPress={() => setPaymentMethod('credit')}
              >
                <Feather name="credit-card" size={24} color={colors.textPrimary} />
                <Text style={[styles.paymentOptionText, { color: colors.textPrimary, marginLeft: 8 }]}>
                  {t.creditCard || 'Credit Card'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.paymentOption, 
                  paymentMethod === 'paypal' && styles.selectedPaymentOption,
                  { borderColor: paymentMethod === 'paypal' ? colors.primary : colors.border }
                ]}
                onPress={() => setPaymentMethod('paypal')}
              >
                <Feather name="smartphone" size={24} color={colors.textPrimary} />
                <Text style={[styles.paymentOptionText, { color: colors.textPrimary, marginLeft: 8 }]}>
                  {t.paypal || 'PayPal'}
                </Text>
              </TouchableOpacity>
            </View>

            {paymentMethod === 'credit' && (
              <>
                <Input
                  value={cardNumber}
                  onChangeText={setCardNumber}
                  placeholder={t.cardNumber || "Card Number"}
                  keyboardType="numeric"
                  style={styles.input}
                />
                <View style={styles.row}>
                  <Input
                    value={expiryDate}
                    onChangeText={setExpiryDate}
                    placeholder={t.expiryDate || "MM/YY"}
                    keyboardType="numeric"
                    style={[styles.input, styles.halfInput]}
                  />
                  <Input
                    value={cvv}
                    onChangeText={setCvv}
                    placeholder={t.cvv || "CVV"}
                    keyboardType="numeric"
                    secureTextEntry
                    style={[styles.input, styles.halfInput, { marginLeft: 8 }]}
                  />
                </View>
              </>
            )}
          </Card>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.orderSummary || 'Order Summary'}
          </Text>
          <Card variant="elevated" style={styles.summaryCard}>
            {cartItems.map(item => (
              <View key={item.id} style={styles.orderItem}>
                <Text style={[styles.itemName, { color: colors.textPrimary }]} numberOfLines={1}>
                  {item.title}
                </Text>
                <View style={styles.itemDetails}>
                  <Text style={[styles.itemPrice, { color: colors.textSecondary }]}>
                    ${item.price.toFixed(2)} × {item.quantity}
                  </Text>
                  <Text style={[styles.itemTotal, { color: colors.textPrimary }]}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </Text>
                </View>
              </View>
            ))}
            
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                {t.subtotal || 'Subtotal'}
              </Text>
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
                ${calculateSubtotal().toFixed(2)}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                {t.shipping || 'Shipping'}
              </Text>
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
                {shippingCost === 0 ? t.free || 'Free' : `$${shippingCost.toFixed(2)}`}
              </Text>
            </View>
            
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={[styles.totalLabel, { color: colors.textPrimary }]}>
                {t.total || 'Total'}
              </Text>
              <Text style={[styles.totalValue, { color: colors.primary }]}>
                ${total.toFixed(2)}
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.surface }]}>
        <Button 
          title={`${t.placeOrder || "Place Order"} • $${total.toFixed(2)}`} 
          onPress={handlePlaceOrder}
          style={styles.placeOrderButton}
        />
      </View>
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
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  formCard: {
    marginHorizontal: 16,
    padding: 16,
  },
  input: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
  },
  halfInput: {
    flex: 1,
  },
  paymentOptions: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  paymentOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
    marginRight: 8,
  },
  selectedPaymentOption: {
    borderWidth: 2,
  },
  paymentOptionText: {
    fontSize: 16,
    fontWeight: '600',
  },
  summaryCard: {
    marginHorizontal: 16,
    padding: 16,
  },
  orderItem: {
    marginBottom: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemPrice: {
    fontSize: 14,
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalRow: {
    marginBottom: 0,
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
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  placeOrderButton: {
    width: '100%',
  },
});