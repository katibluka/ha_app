import { FilterBottomSheet } from '@/src/components/FilterBottomSheet';
import { ProductCard } from '@/src/components/ProductCard';
import { SearchBar } from '@/src/components/SearchBar';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Feather } from '@expo/vector-icons';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
  rating: number;
  reviewCount: number;
}

export default function ProductsScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors } = theme;
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([
    {
      id: 1,
      title: 'Premium Dog Food',
      price: 24.99,
      image: 'https://placehold.co/300x300/4A90E2/FFFFFF?text=Dog+Food',
      rating: 4.8,
      reviewCount: 124,
    },
    {
      id: 2,
      title: 'Cat Toy Set',
      price: 15.99,
      image: 'https://placehold.co/300x300/50C878/FFFFFF?text=Cat+Toys',
      rating: 4.6,
      reviewCount: 89,
    },
    {
      id: 3,
      title: 'Pet Bed Large',
      price: 39.99,
      image: 'https://placehold.co/300x300/FF6B6B/FFFFFF?text=Pet+Bed',
      rating: 4.9,
      reviewCount: 201,
    },
    {
      id: 4,
      title: 'Dog Leash',
      price: 12.99,
      image: 'https://placehold.co/300x300/FFD700/FFFFFF?text=Leash',
      rating: 4.5,
      reviewCount: 67,
    },
    {
      id: 5,
      title: 'Cat Litter',
      price: 18.99,
      image: 'https://placehold.co/300x300/9B59B6/FFFFFF?text=Litter',
      rating: 4.7,
      reviewCount: 142,
    },
    {
      id: 6,
      title: 'Aquarium Kit',
      price: 89.99,
      image: 'https://placehold.co/300x300/1ABC9C/FFFFFF?text=Fish+Tank',
      rating: 4.9,
      reviewCount: 89,
    },
  ]);
  
  const filterSheetRef = React.useRef<BottomSheetModal>(null);

  const handleProductPress = (productId: number) => {
    router.push(`/product/${productId}`);
  };

  const handleAddToCart = (productId: number) => {
    // Add to cart logic
    console.log('Added to cart:', productId);
  };

  const handleFilterPress = () => {
    filterSheetRef.current?.present();
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <ProductCard
      id={item.id}
      title={item.title}
      price={item.price}
      image={item.image}
      rating={item.rating}
      reviewCount={item.reviewCount}
      onPress={handleProductPress}
      onAddToCart={handleAddToCart}
      style={{ width: '48%', marginHorizontal: '1%', marginBottom: 16 }}
    />
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.products || 'Products'}
        </Text>
        <TouchableOpacity onPress={handleFilterPress} style={styles.filterButton}>
          <Feather name="filter" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={t.searchProducts || "Search products..."}
        />
      </View>

      {/* Products List */}
      <FlatList
        data={products}
        numColumns={2}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderProduct}
        contentContainerStyle={styles.productsList}
        columnWrapperStyle={styles.productsRow}
        showsVerticalScrollIndicator={false}
      />

      {/* Filter Bottom Sheet */}
      <FilterBottomSheet ref={filterSheetRef} />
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
  filterButton: {
    padding: 8,
    borderRadius: 8,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  productsList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  productsRow: {
    justifyContent: 'space-between',
  },
});