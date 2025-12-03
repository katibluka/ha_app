import PawLoading from '@/clientComponent/loading'
import { useAppTheme } from '@/src/contexts/ThemeContext'
import { FontAwesome, Ionicons } from '@expo/vector-icons'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { LinearGradient } from 'expo-linear-gradient'
import { useLocalSearchParams, useRouter } from 'expo-router'
import React, { useState } from 'react'
import { Dimensions, FlatList, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'

let {width,height} = Dimensions.get("window")

type Product = {
  id: number;
  title_i18n: {
    ar: string;
    en: string;
    fr: string;
  };
  description_i18n: {
    ar: string;
    en: string;
    fr: string;
  };
  price: string;
  image: string;
  images: any[];
  stars: number;
  animal_id: number;
  group_id: number;
  item_id: number;
}

const FilterProducts = () => {
  // Use ThemeContext
  const { theme } = useAppTheme()
  const { colors } = theme
  
  const router = useRouter()
  let {data} = useLocalSearchParams<{data : string}>()
  const parsedData = data ? JSON.parse(data) : null
  
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [sortBy, setSortBy] = useState<'price-low' | 'price-high' | 'rating' | 'name'>('name')
  const [priceRange, setPriceRange] = useState<'all' | 'low' | 'mid' | 'high'>('all')
  const [selectedRating, setSelectedRating] = useState<number | null>(null)

  let {data:filterdata, isLoading, error} = useQuery({
    queryKey: ["getallcategorybyfiltering", parsedData],
    queryFn: async () => {
      // Use localhost instead of wifi variable
      return axios.get(`http://localhost:4000/app/filterdatabycategory`,{
        params : parsedData
      })
    },
    enabled : !!parsedData
  })

  if (isLoading) {
    return <PawLoading />
  }

  const products: Product[] = Array.isArray(filterdata?.data?.data) 
    ? filterdata.data.data 
    : []

  // Apply filters and sorting
  const getFilteredProducts = () => {
    if (!Array.isArray(products)) return []
    let filtered = [...products]
    
    // Filter by price range
    if (priceRange !== 'all') {
      filtered = filtered.filter(product => {
        const price = parseFloat(product.price)
        if (priceRange === "low") return price < 50
        if (priceRange === 'mid') return price >= 50 && price <= 150
        if (priceRange === 'high') return price > 150
        return true
      })
    }

    // Filter by rating
    if (selectedRating !== null) {
      filtered = filtered.filter(product => product.stars >= selectedRating)
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'price-low') return parseFloat(a.price) - parseFloat(b.price)
      if (sortBy === 'price-high') return parseFloat(b.price) - parseFloat(a.price)
      if (sortBy === 'rating') return b.stars - a.stars
      if (sortBy === 'name') return a.title_i18n.en.localeCompare(b.title_i18n.en)
      return 0
    })

    return filtered
  }

  const filteredProducts = getFilteredProducts()

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <FontAwesome
        key={i} 
        name={i < rating ? "star" : "star-o"} 
        size={width * 0.035} 
        // Use theme colors instead of colors_1
        color={i < rating ? colors.accent : colors.secondary} 
      />
    ))
  }

  const clearFilters = () => {
    setSortBy('name')
    setPriceRange('all')
    setSelectedRating(null)
  }

  const activeFiltersCount = 
    (priceRange !== 'all' ? 1 : 0) + 
    (selectedRating !== null ? 1 : 0) +
    (sortBy !== 'name' ? 1 : 0)

  return (
    <LinearGradient
      // Use theme gradient colors
      colors={[colors.primary, colors.primaryDark]}
      style={styles.headerContainer}
    >
      <SafeAreaView edges={["bottom", "top"]} style={styles.container}>
        {/* Header */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <TouchableOpacity 
            onPress={() => router.back()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            {/* Use theme colors */}
            <Ionicons name="arrow-back" size={width * 0.06} color={colors.white} />
          </TouchableOpacity>
          
          <View style={styles.headerCenter}>
            <Text style={[styles.headerTitle, { color: colors.white }]}>Products</Text>
            <Text style={[styles.headerSubtitle, { color: colors.white }]}>
              {filteredProducts.length} items found
            </Text>
          </View>

          <TouchableOpacity 
            onPress={() => setShowFilterModal(true)}
            style={styles.filterButton}
            activeOpacity={0.7}
          >
            <Ionicons name="filter" size={width * 0.06} color={colors.white} />
            {activeFiltersCount > 0 && (
              <View style={[styles.filterBadge, { backgroundColor: colors.error }]}>
                <Text style={[styles.filterBadgeText, { color: colors.textOnPrimary }]}>{activeFiltersCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* Active Filters Display */}
        {activeFiltersCount > 0 && (
          <Animated.View entering={FadeInDown.duration(400)} style={styles.activeFilters}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.filterChips}>
                {sortBy !== 'name' && (
                  <View style={[styles.filterChip, { backgroundColor: colors.surfaceVariant }]}>
                    <Text style={[styles.filterChipText, { color: colors.textPrimary }]}>
                      Sort: {sortBy === "price-low" ? 'Price ↑' : sortBy === 'price-high' ? 'Price ↓' : sortBy === 'rating' ? 'Rating' : 'Name'}
                    </Text>
                  </View>
                )}
                {priceRange !== 'all' && (
                  <View style={[styles.filterChip, { backgroundColor: colors.surfaceVariant }]}>
                    <Text style={[styles.filterChipText, { color: colors.textPrimary }]}>
                      {priceRange === 'low' ? '< 50 DZD' : priceRange === 'mid' ? '50-150 DZD' : '> 150 DZD'}
                    </Text>
                  </View>
                )}
                {selectedRating !== null && (
                  <View style={[styles.filterChip, { backgroundColor: colors.surfaceVariant }]}>
                    <Text style={[styles.filterChipText, { color: colors.textPrimary }]}>
                      {selectedRating}+ ⭐
                    </Text>
                  </View>
                )}
                <TouchableOpacity onPress={clearFilters} style={[styles.clearButton, { backgroundColor: colors.error }]}>
                  <Text style={[styles.clearButtonText, { color: colors.textOnPrimary }]}>Clear All</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Animated.View>
        )}

        {/* Products List */}
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity 
              onPress={() => router.push({
                pathname: '/deatailsofproduct',
                params: { id: item.id.toString() }
              })}
              activeOpacity={0.8}
              style={[styles.productCard, { 
                backgroundColor: colors.cardBackground,
                borderColor: colors.cardBorder
              }]}
            >
              <View style={styles.imageContainer}>
                <Image 
                  source={{ uri: item.image }} 
                  style={styles.productImage}
                  resizeMode="cover"
                />
              </View>
              
              <View style={styles.productInfo}>
                <Text style={[styles.productTitle, { color: colors.textPrimary }]} numberOfLines={2}>
                  {item.title_i18n.en}
                </Text>
                
                <View style={styles.ratingContainer}>
                  {renderStars(item.stars)}
                </View>
                
                <View style={styles.priceContainer}>
                  <Text style={[styles.price, { color: colors.primary }]}>{item.price} DZD</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="cube-outline" size={width * 0.2} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No products found</Text>
            </View>
          }
        />

        {/* Filter Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={showFilterModal}
          onRequestClose={() => setShowFilterModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: colors.modalBackground }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: colors.modalText }]}>Filters</Text>
                <TouchableOpacity 
                  onPress={() => setShowFilterModal(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={width * 0.06} color={colors.modalText} />
                </TouchableOpacity>
              </View>

              {/* Sort By */}
              <View style={styles.modalSection}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Sort By</Text>
                {(['name', 'price-low', 'price-high', 'rating'] as const).map((option) => (
                  <TouchableOpacity 
                    key={option}
                    style={[styles.optionRow, { borderBottomColor: colors.border }]}
                    onPress={() => setSortBy(option)}
                  >
                    <Text style={[styles.optionText, { color: colors.textPrimary }]}>
                      {option === "price-low" ? 'Price: Low to High' : 
                       option === 'price-high' ? 'Price: High to Low' : 
                       option === 'rating' ? 'Highest Rating' : 'Name'}
                    </Text>
                    {sortBy === option && (
                      <Ionicons name="checkmark" size={width * 0.05} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Price Range */}
              <View style={styles.modalSection}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Price Range</Text>
                {(['all', 'low', 'mid', 'high'] as const).map((range) => (
                  <TouchableOpacity 
                    key={range}
                    style={[styles.optionRow, { borderBottomColor: colors.border }]}
                    onPress={() => setPriceRange(range)}
                  >
                    <Text style={[styles.optionText, { color: colors.textPrimary }]}>
                      {range === 'all' ? 'All Prices' : 
                       range === 'low' ? 'Under 50 DZD' : 
                       range === 'mid' ? '50 - 150 DZD' : 'Over 150 DZD'}
                    </Text>
                    {priceRange === range && (
                      <Ionicons name="checkmark" size={width * 0.05} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Rating */}
              <View style={styles.modalSection}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Minimum Rating</Text>
                <View style={styles.ratingOptions}>
                  {[null, 1, 2, 3, 4, 5].map((rating) => (
                    <TouchableOpacity 
                      key={rating === null ? 'any' : rating}
                      style={[styles.ratingOption, { 
                        backgroundColor: selectedRating === rating ? colors.primary : colors.surfaceVariant,
                        borderColor: selectedRating === rating ? colors.primary : colors.border
                      }]}
                      onPress={() => setSelectedRating(rating)}
                    >
                      {rating === null ? (
                        <Text style={[styles.ratingText, { color: selectedRating === rating ? colors.textOnPrimary : colors.textPrimary }]}>
                          Any
                        </Text>
                      ) : (
                        <View style={styles.starContainer}>
                          {Array.from({ length: rating }).map((_, i) => (
                            <FontAwesome 
                              key={i} 
                              name="star" 
                              size={width * 0.04} 
                              color={selectedRating === rating ? colors.textOnPrimary : colors.accent} 
                            />
                          ))}
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  onPress={clearFilters}
                  style={[styles.actionButton, { backgroundColor: colors.buttonSecondary }]}
                >
                  <Text style={[styles.actionText, { color: colors.buttonSecondaryText }]}>Reset</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => setShowFilterModal(false)}
                  style={[styles.actionButton, { backgroundColor: colors.buttonPrimary }]}
                >
                  <Text style={[styles.actionText, { color: colors.buttonPrimaryText }]}>Apply</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  )
}

export default FilterProducts

const styles = StyleSheet.create({
  headerContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
  },
  backButton: {
    padding: width * 0.02,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: width * 0.055,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: width * 0.035,
    opacity: 0.9,
    marginTop: height * 0.005,
  },
  filterButton: {
    padding: width * 0.02,
  },
  filterBadge: {
    position: 'absolute',
    top: -width * 0.02,
    right: -width * 0.02,
    minWidth: width * 0.06,
    height: width * 0.06,
    borderRadius: width * 0.03,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    fontSize: width * 0.025,
    fontWeight: '700',
  },
  activeFilters: {
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.01,
  },
  filterChips: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.02,
  },
  filterChip: {
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.04,
  },
  filterChipText: {
    fontSize: width * 0.03,
    fontWeight: '600',
  },
  clearButton: {
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.04,
  },
  clearButtonText: {
    fontSize: width * 0.03,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.02,
  },
  productCard: {
    flex: 1,
    margin: width * 0.02,
    borderRadius: width * 0.04,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    height: height * 0.2,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  productInfo: {
    padding: width * 0.03,
  },
  productTitle: {
    fontSize: width * 0.038,
    fontWeight: '600',
    marginBottom: height * 0.01,
    minHeight: height * 0.05,
  },
  ratingContainer: {
    flexDirection: 'row',
    gap: width * 0.005,
    marginBottom: height * 0.01,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: width * 0.042,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: height * 0.1,
  },
  emptyText: {
    fontSize: width * 0.05,
    fontWeight: '700',
    marginTop: height * 0.02,
  },
  emptySubtext: {
    fontSize: width * 0.038,
    opacity: 0.7,
    marginTop: height * 0.01,
  },
  emptyButton: {
    marginTop: height * 0.03,
    paddingVertical: height * 0.015,
    paddingHorizontal: width * 0.08,
    borderRadius: width * 0.06,
  },
  emptyButtonText: {
    fontSize: width * 0.04,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: width * 0.08,
    borderTopRightRadius: width * 0.08,
    maxHeight: height * 0.8,
    paddingBottom: height * 0.02,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: width * 0.05,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: width * 0.055,
    fontWeight: '700',
  },
  closeButton: {
    padding: width * 0.02,
  },
  modalSection: {
    padding: width * 0.05,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: width * 0.045,
    fontWeight: '700',
    marginBottom: height * 0.015,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    borderBottomWidth: 1,
  },
  optionText: {
    fontSize: width * 0.038,
    fontWeight: '600',
  },
  ratingOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: width * 0.02,
  },
  ratingOption: {
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.03,
    borderWidth: 1,
  },
  ratingText: {
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  starContainer: {
    flexDirection: 'row',
    gap: width * 0.01,
  },
  modalActions: {
    flexDirection: 'row',
    padding: width * 0.05,
    gap: width * 0.03,
  },
  actionButton: {
    flex: 1,
    paddingVertical: height * 0.018,
    borderRadius: width * 0.03,
    alignItems: 'center',
  },
  actionText: {
    fontSize: width * 0.04,
    fontWeight: '700',
  },
})