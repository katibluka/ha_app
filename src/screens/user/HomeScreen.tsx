import { Card } from '@/src/components/Card';
import { CategoryCard } from '@/src/components/CategoryCard';
import { ProductCard } from '@/src/components/ProductCard';
import { SearchBar } from '@/src/components/SearchBar';
import { useContextApp } from '@/src/contexts/AppContext';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeInDown,
    FadeInUp
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
  rating: number;
  reviewCount: number;
}

interface Category {
  id: number;
  title: string;
  image: string;
  itemCount: number;
}

export default function UserHomeScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors } = theme;
  const { UserInformation } = useContextApp();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - in a real app this would come from an API
  const featuredProducts: Product[] = [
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
  ];

  const categories: Category[] = [
    {
      id: 1,
      title: 'Food',
      image: 'https://placehold.co/100x100/4A90E2/FFFFFF?text=Food',
      itemCount: 42,
    },
    {
      id: 2,
      title: 'Toys',
      image: 'https://placehold.co/100x100/50C878/FFFFFF?text=Toys',
      itemCount: 28,
    },
    {
      id: 3,
      title: 'Accessories',
      image: 'https://placehold.co/100x100/FF6B6B/FFFFFF?text=Access',
      itemCount: 35,
    },
    {
      id: 4,
      title: 'Health',
      image: 'https://placehold.co/100x100/9B59B6/FFFFFF?text=Health',
      itemCount: 19,
    },
  ];

  const onRefresh = () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const handleProductPress = (productId: number) => {
    router.push(`/product/${productId}`);
  };

  const handleCategoryPress = (categoryId: number) => {
    router.push(`/category/${categoryId}`);
  };

  const handleAddToCart = (productId: number) => {
    // Add to cart logic
    console.log('Added to cart:', productId);
  };

  const getCurrentGreeting = (): string => {
    const hour = new Date().getHours();
    if (hour < 12) return t.goodMorning || 'Good Morning';
    if (hour < 18) return t.goodAfternoon || 'Good Afternoon';
    return t.goodEvening || 'Good Evening';
  };

  const renderProductCard = ({ item }: { item: Product }) => (
    <ProductCard
      id={item.id}
      title={item.title}
      price={item.price}
      image={item.image}
      rating={item.rating}
      reviewCount={item.reviewCount}
      onPress={handleProductPress}
      onAddToCart={handleAddToCart}
      style={{ width: '48%', marginHorizontal: '1%' }}
    />
  );

  const renderCategoryCard = ({ item }: { item: Category }) => (
    <CategoryCard
      id={item.id}
      title={item.title}
      image={item.image}
      itemCount={item.itemCount}
      onPress={handleCategoryPress}
    />
  );

  return (
    <LinearGradient
      colors={[colors.background, colors.surface]}
      style={styles.container}
    >
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
        >
          {/* Header */}
          <Animated.View 
            entering={FadeInDown.duration(600).springify()}
            style={styles.header}
          >
            <View style={styles.headerContent}>
              <Text style={[styles.greeting, { color: colors.textSecondary }]}>
                {getCurrentGreeting()},
              </Text>
              <Text style={[styles.userName, { color: colors.textPrimary }]}>
                {UserInformation?.UserInformation?.firstname || t.guest || 'Guest'}
              </Text>
            </View>
            <TouchableOpacity 
              onPress={() => router.push('/(drawer)/profile')}
              style={[styles.avatarContainer, { backgroundColor: colors.surface }]}
            >
              <Feather name="user" size={24} color={colors.primary} />
            </TouchableOpacity>
          </Animated.View>

          {/* Search Bar */}
          <Animated.View 
            entering={FadeInDown.delay(200).springify()}
            style={styles.searchContainer}
          >
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={t.searchPlaceholder || "Search for products..."}
              onSubmitEditing={() => router.push(`/search?q=${searchQuery}`)}
            />
          </Animated.View>

          {/* Categories Section */}
          <Animated.View 
            entering={FadeInUp.delay(400).springify()}
            style={styles.section}
          >
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                {t.categories || 'Categories'}
              </Text>
              <TouchableOpacity onPress={() => router.push('/categories')}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>
                  {t.seeAll || 'See all'}
                </Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={categories}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderCategoryCard}
              contentContainerStyle={styles.categoriesList}
            />
          </Animated.View>

          {/* Featured Products */}
          <Animated.View 
            entering={FadeInUp.delay(600).springify()}
            style={styles.section}
          >
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                {t.featuredProducts || 'Featured Products'}
              </Text>
              <TouchableOpacity onPress={() => router.push('/products')}>
                <Text style={[styles.seeAll, { color: colors.primary }]}>
                  {t.seeAll || 'See all'}
                </Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={featuredProducts}
              numColumns={2}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderProductCard}
              scrollEnabled={false}
              contentContainerStyle={styles.productsList}
              columnWrapperStyle={styles.productsRow}
              showsVerticalScrollIndicator={false}
            />
          </Animated.View>

          {/* Special Offers */}
          <Animated.View 
            entering={FadeInUp.delay(800).springify()}
            style={[styles.section, { marginBottom: 20 }]}
          >
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                {t.specialOffers || 'Special Offers'}
              </Text>
            </View>
            <Card variant="elevated" style={styles.offerCard}>
              <LinearGradient
                colors={[colors.primary, colors.primaryLight]}
                style={styles.offerGradient}
              >
                <View style={styles.offerContent}>
                  <Text style={[styles.offerTitle, { color: colors.textOnPrimary }]}>
                    {t.summerSale || 'Summer Sale'}
                  </Text>
                  <Text style={[styles.offerSubtitle, { color: colors.textOnPrimary }]}>
                    {t.upTo50Off || 'Up to 50% off on selected items'}
                  </Text>
                  <TouchableOpacity 
                    style={[styles.offerButton, { backgroundColor: colors.textOnPrimary }]}
                    onPress={() => router.push('/products?offer=summer')}
                  >
                    <Text style={[styles.offerButtonText, { color: colors.primary }]}>
                      {t.shopNow || 'Shop Now'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </Card>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  headerContent: {
    flex: 1,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '500',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  categoriesList: {
    paddingHorizontal: 16,
  },
  productsList: {
    paddingHorizontal: 16,
  },
  productsRow: {
    justifyContent: 'space-between',
  },
  offerCard: {
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  offerGradient: {
    padding: 24,
    borderRadius: 16,
  },
  offerContent: {
    alignItems: 'flex-start',
  },
  offerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  offerSubtitle: {
    fontSize: 16,
    marginBottom: 16,
    opacity: 0.9,
  },
  offerButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    alignItems: 'center',
  },
  offerButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});