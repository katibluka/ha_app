import PawLoading from '@/clientComponent/loading';
import { useContextApp } from '@/src/contexts/AppContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Fields } from '@/types/types';
import { AntDesign, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo } from 'react';
import { Dimensions, FlatList, Image, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import img from '../images/f_1.jpg';
// Import React Query hooks
import { useProductsByCategory } from '@/src/hooks/query';

const { width, height } = Dimensions.get("window")

const ShawingProducts = () => {
  const { id, name } = useLocalSearchParams<{ id: string, name: string }>()
  const { loading, setloading } = useContextApp()
  const { theme } = useAppTheme();
  const { colors, gradientColors } = theme;
  
  // Use React Query hook instead of manual state management
  const categoryId = useMemo(() => id ? Number(id) : undefined, [id]);
  const { data: productsResponse, isLoading, error, refetch, isRefetching } = useProductsByCategory(categoryId ?? 0);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  // Extract product data from response
  const processedData = useMemo(() => {
    // Handle both possible response formats
    if (!productsResponse) return [];
    if (Array.isArray(productsResponse)) {
      return productsResponse;
    }
    // If it's an object with a data property
    if ('data' in productsResponse && Array.isArray(productsResponse.data)) {
      return productsResponse.data;
    }
    return [];
  }, [productsResponse]);

  // Memoized product count
  const productCount = useMemo(() => {
    return processedData.length;
  }, [processedData]);

  useEffect(() => {
    setloading(false);
  }, [isLoading, setloading]);

  if (loading || isLoading) {
    return <PawLoading />
  }

  if (error) {
    return (
      <LinearGradient colors={gradientColors} style={styles.container}>
        <SafeAreaView edges={["bottom", "top"]} style={styles.safeArea}>
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyTitle, { color: colors.textOnPrimary }]}>
              Failed to load products
            </Text>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: colors.primary }]}
              onPress={() => refetch()}
            >
              <Text style={[styles.actionText, { color: colors.textOnPrimary }]}>
                Retry
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const renderProductCard = useCallback(({ item, index }: { item: Fields; index: number }) => {
    return (
      <Animated.View
        entering={FadeInDown.delay(index * 80).springify().damping(14)}
        style={styles.cardWrapper}
      >
        <TouchableOpacity
          activeOpacity={0.95}
          onPress={() =>
            router.push({
              pathname: '/deatails',
              params: { query: item.id },
            })
          }
        >
          <LinearGradient
            colors={[colors.cardBackground, colors.backgroundSecondary || colors.cardBackground]}
            style={styles.card}
          >
            {/* Image Section */}
            <View style={styles.imageWrapper}>
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  style={styles.productImage}
                  onError={(error) => { /* Error handling for image load */ }}
                />
              ) : (
                <Image
                  source={img}
                  style={styles.productImage}
                />
              )}
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.6)']}
                style={styles.imageGradient}
              />

              {/* Rating Badge */}
              <View style={styles.ratingBadge}>
                <AntDesign name="star" size={width * 0.035} color={colors.accent || '#FFD700'} />
                <Text style={[styles.ratingValue, { color: colors.textOnPrimary }]}>
                  {item.stars || '4.5'}
                </Text>
              </View>

              {/* Quick View Badge */}
              <View style={[styles.quickViewBadge, { backgroundColor: colors.cardBackground }]}>
                <Ionicons name="eye" size={width * 0.04} color={colors.primary} />
              </View>
            </View>

            {/* Content Section */}
            <View style={styles.contentSection}>
              <View style={styles.productInfo}>
                <Text style={[styles.productName, { color: colors.textPrimary }]} numberOfLines={2}>
                  {item?.title_i18n?.en || 'Product Name'}
                </Text>
                
                <View style={[styles.animalTag, { backgroundColor: colors.backgroundSecondary || colors.cardBackground }]}>
                  <MaterialCommunityIcons 
                    name="paw" 
                    size={width * 0.035} 
                    color={colors.primary} 
                  />
                  <Text style={[styles.animalText, { color: colors.textSecondary }]}>
                    {item.animal_id || 'Pet'}
                  </Text>
                </View>
              </View>

              {/* Price and Action Section */}
              <View style={styles.bottomSection}>
                <View style={styles.priceContainer}>
                  <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Price</Text>
                  <Text style={[styles.priceValue, { color: colors.primary }]}>
                    {item.price ? `${item.price} Da` : 'Free'}
                  </Text>
                </View>

                {/* Action Section */}
                <View style={styles.actionSection}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    activeOpacity={0.8}
                    onPress={() => {
                      if (name) {
                        router.push({
                          pathname: "/deatailsofproduct",
                          params: { id: item.id },
                        });
                      } else {
                        router.push({
                          pathname: "/updateproduct",
                          params: { id: item.id },
                        });
                      }
                    }}
                  >
                    <LinearGradient
                      colors={[colors.primary, colors.primaryLight || colors.primary]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.actionGradient}
                    >
                      <Ionicons 
                        name={name ? "information-circle" : "create"} 
                        size={width * 0.045} 
                        color={colors.textOnPrimary} 
                      />
                      <Text style={[styles.actionText, { color: colors.textOnPrimary }]}>
                        {name ? 'View Details' : 'Update'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Decorative Elements */}
            <View style={[styles.decorativeElement1, { backgroundColor: colors.primary + '0A' }]} />
            <View style={[styles.decorativeElement2, { backgroundColor: colors.primary + '0A' }]} />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  }, [name, colors]);

  return (
    <LinearGradient
      colors={gradientColors}
      style={styles.container}
    >
      <SafeAreaView edges={["bottom", "top"]} style={styles.safeArea}>
        {/* Header */}
        <Animated.View 
          entering={FadeInRight.duration(600)}
          style={styles.header}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backButton, { backgroundColor: colors.cardBackground + '33' }]}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={width * 0.06} color={colors.textOnPrimary} />
          </TouchableOpacity>

          <View style={styles.headerContent}>
            <View style={styles.headerIconContainer}>
              <LinearGradient
                colors={[colors.cardBackground + '4D', colors.cardBackground + '1A']}
                style={styles.headerIcon}
              >
                <MaterialCommunityIcons 
                  name="package-variant" 
                  size={width * 0.08} 
                  color={colors.textOnPrimary} 
                />
              </LinearGradient>
            </View>
            <View style={styles.headerTextContainer}>
              <Text style={[styles.headerSubtitle, { color: colors.textOnPrimary + 'CC' }]}>
                Browse
              </Text>
              <Text style={[styles.headerTitle, { color: colors.textOnPrimary }]}>
                All Products
              </Text>
            </View>
          </View>

          {/* Product Count Badge */}
          <View style={[styles.countBadge, { 
            backgroundColor: colors.cardBackground + '40', 
            borderColor: colors.cardBackground + '66' 
          }]}>
            <Text style={[styles.countText, { color: colors.textOnPrimary }]}>
              {productCount}
            </Text>
          </View>
        </Animated.View>

        {/* Products List */}
        <FlatList
          data={processedData}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={renderProductCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Animated.View entering={FadeIn} style={styles.emptyContainer}>
              <View style={[styles.emptyIconCircle, { 
                backgroundColor: colors.textOnPrimary + '1A',
                borderColor: colors.textOnPrimary + '33'
              }]}>
                <MaterialCommunityIcons 
                  name="package-variant-closed" 
                  size={width * 0.2} 
                  color={colors.textOnPrimary + '4D'} 
                />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.textOnPrimary }]}>
                No Products Available
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textOnPrimary + 'B3' }]}>
                Products will appear here once added to this category
              </Text>
            </Animated.View>
          }
          // Performance optimizations
          initialNumToRender={6}
          maxToRenderPerBatch={4}
          windowSize={3}
          removeClippedSubviews={true}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.textOnPrimary}
              progressBackgroundColor={colors.cardBackground}
            />
          }
        />
      </SafeAreaView>
    </LinearGradient>
  );
};

export default ShawingProducts

// Styles (keeping all existing styles)
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: width * 0.05,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: width * 0.03,
  },
  headerIconContainer: {
    marginRight: width * 0.03,
  },
  headerIcon: {
    width: width * 0.12,
    height: width * 0.12,
    borderRadius: width * 0.06,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerSubtitle: {
    fontSize: width * 0.032,
    fontWeight: '500',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: width * 0.06,
    fontWeight: '800',
  },
  countBadge: {
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.05,
    borderWidth: 2,
    minWidth: width * 0.11,
    alignItems: 'center',
  },
  countText: {
    fontSize: width * 0.04,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: width * 0.05,
    paddingBottom: height * 0.02,
  },
  cardWrapper: {
    marginBottom: height * 0.02,
  },
  card: {
    borderRadius: width * 0.05,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
    position: 'relative',
  },
  imageWrapper: {
    width: '100%',
    height: height * 0.22,
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '40%',
  },
  ratingBadge: {
    position: 'absolute',
    top: width * 0.04,
    right: width * 0.04,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: width * 0.025,
    paddingVertical: height * 0.006,
    borderRadius: width * 0.04,
    gap: width * 0.012,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  ratingValue: {
    fontSize: width * 0.032,
    fontWeight: '700',
  },
  quickViewBadge: {
    position: 'absolute',
    top: width * 0.04,
    left: width * 0.04,
    width: width * 0.09,
    height: width * 0.09,
    borderRadius: width * 0.045,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  contentSection: {
    padding: width * 0.04,
  },
  productInfo: {
    marginBottom: height * 0.015,
  },
  productName: {
    fontSize: width * 0.045,
    fontWeight: '700',
    marginBottom: height * 0.008,
  },
  animalTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: width * 0.025,
    paddingVertical: height * 0.006,
    borderRadius: width * 0.03,
    gap: width * 0.015,
    alignSelf: 'flex-start',
  },
  animalText: {
    fontSize: width * 0.032,
    fontWeight: '600',
  },
  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: width * 0.03,
    marginBottom: 2,
  },
  priceValue: {
    fontSize: width * 0.045,
    fontWeight: '800',
  },
  actionSection: {
    flex: 1,
    marginLeft: width * 0.02,
  },
  actionButton: {
    borderRadius: width * 0.03,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  actionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: height * 0.015,
    gap: width * 0.02,
  },
  actionText: {
    fontSize: width * 0.038,
    fontWeight: '700',
  },
  decorativeElement1: {
    position: 'absolute',
    top: -width * 0.08,
    right: -width * 0.08,
    width: width * 0.25,
    height: width * 0.25,
    borderRadius: width * 0.125,
  },
  decorativeElement2: {
    position: 'absolute',
    bottom: -width * 0.04,
    left: -width * 0.04,
    width: width * 0.15,
    height: width * 0.15,
    borderRadius: width * 0.075,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: height * 0.15,
  },
  emptyIconCircle: {
    width: width * 0.35,
    height: width * 0.35,
    borderRadius: width * 0.175,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.03,
    borderWidth: 3,
  },
  emptyTitle: {
    fontSize: width * 0.055,
    fontWeight: '800',
    marginBottom: height * 0.01,
  },
  emptySubtitle: {
    fontSize: width * 0.04,
    textAlign: 'center',
    paddingHorizontal: width * 0.1,
  }
});