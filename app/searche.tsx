import PawLoading from "@/clientComponent/loading";
import { useLanguage } from "@/src/contexts/LanguageContext";
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { productService } from "@/src/services/api/productService";
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Animated,
  Dimensions,
  Easing,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

const { width, height } = Dimensions.get("window");

const searchSchema = z.object({
  query: z.string().min(1, "Search query cannot be empty").max(100, "Query too long"),
});

type SearchFormData = z.infer<typeof searchSchema>;

interface SearchResult {
  id: string;
  title_i18n: { en: string; fr: string; ar: string };
  description_i18n: { en: string; fr: string; ar: string };
  price: string;
  stars: number;
  image: string;
}

export default function SearchScreen() {
  const queryClient = useQueryClient();
  const [searchFocused, setSearchFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const { t, isRTL } = useLanguage();
  const { theme } = useAppTheme()
  const { colors } = theme
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const headerFloat = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const searchBoxScale = useRef(new Animated.Value(1)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const resultsAnim = useRef(new Animated.Value(0)).current;
  const cardAnims = useRef<Animated.Value[]>([]).current;

  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }, [])
  );

  // Initial animations
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Floating animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(headerFloat, {
          toValue: -15,
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(headerFloat, {
          toValue: 0,
          duration: 2500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<SearchFormData>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      query: "",
    },
  });

  const { data, isPending, mutate } = useMutation({
    mutationFn: async (searchname: { searchname: string }) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(shimmerAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(shimmerAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      return productService.searchProducts(searchname);
    },
    onSuccess: (res) => {
      shimmerAnim.setValue(0);
      
      if (res.data?.data && res.data.data.length > 0) {
        Animated.spring(resultsAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }).start();

        res.data.data.forEach((_: any, index: number) => {
          cardAnims[index] = new Animated.Value(0);
          Animated.spring(cardAnims[index], {
            toValue: 1,
            delay: index * 100,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }).start();
        });
      }
    },
    onError: () => {
      
    }
  });

  const searchQuery = watch("query");

  const onSearch = (formData: SearchFormData) => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(buttonScale, {
          toValue: 0.92,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(searchBoxScale, {
          toValue: 0.98,
          duration: 100,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.spring(buttonScale, {
          toValue: 1,
          tension: 100,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.spring(searchBoxScale, {
          toValue: 1,
          tension: 100,
          friction: 3,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    mutate({ searchname: formData.query });
  };

  const clearSearch = () => {
    reset();
    resultsAnim.setValue(0);
    cardAnims.forEach(anim => anim?.setValue(0));
  };

  const SearchResultCard = ({ item, index }: { item: SearchResult; index: number }) => {
    const cardAnim = cardAnims[index] || new Animated.Value(0);
    const pressAnim = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
      Animated.spring(pressAnim, {
        toValue: 0.95,
        tension: 100,
        friction: 3,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      Animated.spring(pressAnim, {
        toValue: 1,
        tension: 100,
        friction: 3,
        useNativeDriver: true,
      }).start();
    };

    return (
      <Animated.View
        style={[
          styles.resultCard,
          {
            opacity: cardAnim,
            transform: [
              {
                scale: Animated.multiply(
                  cardAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.3, 1],
                  }),
                  pressAnim
                ),
              },
              {
                translateY: cardAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, 0],
                }),
              },
              {
                rotateZ: cardAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['-3deg', '0deg'],
                }),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={()=>{
            router.push({
              pathname :"/deatails",
              params :{
                query : item.id
              }
            })
          }}
          style={styles.resultCardInner}
        >
          <View style={styles.resultImageContainer}>
            <Image 
              source={{ uri: item.image }} 
              style={styles.resultImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.7)']}
              style={styles.resultImageOverlay}
            />
            <Animated.View 
              style={[
                styles.hotBadge,
                {
                  transform: [{ scale: pulseAnim }],
                },
              ]}
            >
              <MaterialCommunityIcons name="fire" size={14} color="#fff" />
            </Animated.View>
          </View>

          <View style={styles.resultContent}>
            <Text style={styles.resultTitle} numberOfLines={2}>
              {item.title_i18n?.en || "Untitled"}
            </Text>
            <Text style={styles.resultDescription} numberOfLines={2}>
              {item.description_i18n?.en || "No description"}
            </Text>

            <View style={styles.resultFooter}>
              <View style={styles.priceTag}>
                <MaterialCommunityIcons name="currency-usd" size={16} color="#3b82f6" />
                <Text style={styles.resultPrice}>{item.price}</Text>
              </View>

              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={14} color="#fbbf24" />
                <Text style={styles.resultRating}>{item.stars}</Text>
              </View>
            </View>

            <View style={styles.resultIndicator}>
              <LinearGradient
                colors={['#3b82f6', '#8b5cf6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.indicatorGradient}
              />
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderSearchResult = ({ item, index }: { item: SearchResult; index: number }) => {
    return <SearchResultCard item={item} index={index} />;
  };

  const ShimmerCard = () => (
    <View style={styles.shimmerCard}>
      <Animated.View 
        style={[
          styles.shimmerOverlay,
          {
            transform: [{
              translateX: shimmerAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-width, width],
              }),
            }],
          },
        ]}
      >
        <LinearGradient
          colors={[
            'rgba(255,255,255,0.1)',
            'rgba(255,255,255,0.3)',
            'rgba(255,255,255,0.1)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.shimmerGradient}
        />
      </Animated.View>
    </View>
  );

  if (isPending && !data) {
    return <PawLoading />;
  }

  const hasResults = data?.data?.data && data.data.data?.length > 0;
  const showEmpty = !isPending && searchQuery.length > 0 && !hasResults;

  return (
    <LinearGradient
      colors={["",""]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        {/* Animated Background Elements */}
        <Animated.View 
          style={[
            styles.bgCircle1,
            {
              transform: [{ translateY: headerFloat }],
            },
          ]}
        />
        <Animated.View 
          style={[
            styles.bgCircle2,
            {
              transform: [{
                translateY: headerFloat.interpolate({
                  inputRange: [-15, 0],
                  outputRange: [0, 15],
                }),
              }],
            },
          ]}
        />

        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView 
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Enhanced Header */}
            <Animated.View 
              style={[
                styles.header,
                {
                  opacity: fadeAnim,
                  transform: [
                    { translateY: slideAnim },
                    { scale: scaleAnim },
                  ],
                },
              ]}
            >
              <Animated.View
                style={[
                  styles.headerIconContainer,
                  {
                    transform: [
                      { translateY: headerFloat },
                      { scale: pulseAnim },
                    ],
                  },
                ]}
              >
                <LinearGradient
                  colors={['#3b82f6', '#8b5cf6']}
                  style={styles.headerIconGradient}
                >
                  <MaterialCommunityIcons name="magnify" size={36} color="#fff" />
                </LinearGradient>
              </Animated.View>
              
              <Text style={styles.headerTitle}>{isRTL  ? t.headerTitle : t.headerTitle}</Text>
              <Text style={styles.headerSubtitle}>{isRTL  ? t.headerSubtitle : t.headerSubtitle}</Text>
            </Animated.View>

            {/* Search Container */}
            <Animated.View 
              style={[
                styles.searchContainer,
                {
                  opacity: fadeAnim,
                  transform: [
                    { translateY: slideAnim },
                    { scale: scaleAnim },
                  ],
                },
              ]}
            >
              {/* Search Input */}
              <Animated.View 
                style={[
                  styles.searchInputWrapper,
                  searchFocused && styles.searchInputWrapperFocused,
                  errors.query && styles.searchInputWrapperError,
                  {
                    transform: [{ scale: searchBoxScale }],
                  },
                ]}
              >
                <LinearGradient
                  colors={searchFocused ? ['#ffffff', '#f8fafc'] : ['#f8fafc', '#ffffff']}
                  style={styles.searchInputGradient}
                >
                  <Ionicons name="search" size={22} color="#3b82f6" style={styles.searchIcon} />
                  
                  <Controller
                    control={control}
                    name="query"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        ref={inputRef}
                        style={styles.searchInput}
                        placeholder={isRTL  ? t.searchPlaceholder : t.searchPlaceholder}
                        placeholderTextColor="#94a3b8"
                        value={value}
                        onChangeText={onChange}
                        onBlur={() => {
                          onBlur();
                          setSearchFocused(false);
                        }}
                        onFocus={() => setSearchFocused(true)}
                        returnKeyType="search"
                        onSubmitEditing={handleSubmit(onSearch)}
                      />
                    )}
                  />

                  {searchQuery.length > 0 && (
                    <TouchableOpacity 
                      onPress={clearSearch}
                      style={styles.clearButton}
                    >
                      <Ionicons name="close-circle" size={22} color="#64748b" />
                    </TouchableOpacity>
                  )}
                </LinearGradient>
              </Animated.View>

              {/* Error Message */}
              {errors.query && (
                <Animated.View 
                  style={[
                    styles.errorContainer,
                    {
                      opacity: fadeAnim,
                    },
                  ]}
                >
                  <Ionicons name="alert-circle" size={18} color="#ef4444" />
                  <Text style={styles.errorText}>{errors.query.message}</Text>
                </Animated.View>
              )}

              {/* Search Button */}
              <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
                <TouchableOpacity
                  style={styles.searchButton}
                  onPress={handleSubmit(onSearch)}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={['#3b82f6', '#8b5cf6', '#a855f7']}
                    style={styles.searchButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <MaterialCommunityIcons name="magnify" size={24} color="#fff" />
                    <Text style={styles.searchButtonText}>{isRTL  ? t.searchButton : t.searchButton}</Text>
                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            </Animated.View>

            {/* Initial Empty State */}
            {!isPending && searchQuery.length === 0 && !hasResults && (
              <Animated.View 
                style={[
                  styles.emptyState,
                  { 
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                  }
                ]}
              >
                <Animated.View
                  style={{
                    transform: [{ scale: pulseAnim }],
                  }}
                >
                  <LinearGradient
                    colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.2)']}
                    style={styles.emptyIconContainer}
                  >
                    <MaterialCommunityIcons name="magnify-expand" size={width * 0.1} color="#FFF" />
                  </LinearGradient>
                </Animated.View>
                <Text style={styles.emptyTitle}>{isRTL  ? t.emptyStartTitle : t.emptyStartTitle}</Text>
                <Text style={styles.emptyText}>
                  {isRTL  ? t.emptyStartText : t.emptyStartText}
                </Text>
              </Animated.View>
            )}

            {/* Loading Shimmer */}
            {isPending && (
              <View style={styles.shimmerContainer}>
                {[1, 2, 3].map((item) => (
                  <ShimmerCard key={item} />
                ))}
              </View>
            )}

            {/* Search Results */}
            {hasResults && !isPending && (
              <Animated.View 
                style={[
                  styles.resultsContainer,
                  {
                    opacity: resultsAnim,
                    transform: [{
                      translateY: resultsAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [30, 0],
                      }),
                    }],
                  },
                ]}
              >
                <View style={styles.resultsHeader}>
                  <View style={styles.resultsHeaderLeft}>
                    <MaterialCommunityIcons name="trophy" size={24} color="#fbbf24" />
                    <Text style={styles.resultsTitle}>
                      {isRTL ? t.resultsFound + data.data.data.length : t.resultsFound +  data.data.data.length  } 
                    </Text>
                  </View>
                  <TouchableOpacity onPress={clearSearch} style={styles.clearResultButton}>
                    <Text style={styles.clearResultsText}>Clear</Text>
                  </TouchableOpacity>
                </View>

                <FlatList
                  data={data.data.data}
                  renderItem={renderSearchResult}
                  keyExtractor={(item) => item.id.toString()}
                  scrollEnabled={false}
                  numColumns={2}
                  ItemSeparatorComponent={() => <View style={styles.resultSeparator} />}
                />
              </Animated.View>
            )}

            {/* No Results State */}
            {showEmpty && (
              <Animated.View 
                style={[
                  styles.emptyState,
                  { 
                    opacity: fadeAnim,
                    transform: [{ translateY: slideAnim }],
                  }
                ]}
              >
                <Animated.View
                  style={{
                    transform: [{ scale: pulseAnim }],
                  }}
                >
                  <LinearGradient
                    colors={['rgba(255, 255, 255, 0.2)', 'rgba(255, 255, 255, 0.2)']}
                    style={styles.emptyIconContainer}
                  >
                    <Ionicons name="cube-outline" size={width * 0.1} color="#FFF" />
                  </LinearGradient>
                </Animated.View>
                <Text style={styles.emptyTitle}>No Results Found</Text>
                <Text style={styles.emptyText}>
                  We couldn't find anything matching "{searchQuery}"{'\n'}Try a different search term
                </Text>
              </Animated.View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  bgCircle1: {
    position: 'absolute',
    top: -100,
    right: -50,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  bgCircle2: {
    position: 'absolute',
    bottom: -100,
    left: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  container: {
    paddingHorizontal: width * 0.035,
    paddingBottom: height * 0.03,
  },
  header: {
    marginTop: height * 0.02,
    marginBottom: height * 0.03,
    alignItems: 'center',
  },
  headerIconContainer: {
    marginBottom: 20,
  },
  headerIconGradient: {
    padding: 18,
    borderRadius: 28,
    shadowColor: "#3b82f6",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  headerTitle: {
    fontSize: 38,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 10,
    letterSpacing: -1,
  },
  headerSubtitle: {
    fontSize: 17,
    color: '#cbd5e1',
    fontWeight: '500',
  },
  searchContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    padding: 22,
    marginBottom: 24,
  },
  searchInputWrapper: {
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 15,
  },
  searchInputWrapperFocused: {
    shadowColor: "#3b82f6",
    shadowOpacity: 0.4,
  },
  searchInputWrapperError: {
    shadowColor: "#ef4444",
    shadowOpacity: 0.4,
  },
  searchInputGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 60,
  },
  searchIcon: {
    marginRight: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 17,
    color: '#1e293b',
    fontWeight: '600',
  },
  clearButton: {
    padding: 6,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingLeft: 6,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 15,
    marginLeft: 8,
    fontWeight: '600',
  },
  searchButton: {
    marginTop: 20,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: "#8b5cf6",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 15,
  },
  searchButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 12,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  shimmerContainer: {
    gap: 16,
    marginBottom: 24,
  },
  shimmerCard: {
    height: 200,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    overflow: 'hidden',
  },
  shimmerOverlay: {
    width: width,
    height: '100%',
  },
  shimmerGradient: {
    flex: 1,
  },
  resultsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: width*.08,
    padding: width*.02,
    
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  resultsHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resultsTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  clearResultButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearResultsText: {
    color: '#3b82f6',
    fontSize: 15,
    fontWeight: '700',
  },
  resultCard: {
    marginBottom: 4,
  },
  resultCardInner: {
    backgroundColor: "",
    width :width*.42,
    borderRadius: width*.04,
    overflow: 'hidden',
    shadowColor: "#000",
    marginRight :width*.035,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 12,
  },
  resultImageContainer: {
    height: 160,
    position: 'relative',
  },
  resultImage: {
    width: '100%',
    height: '100%',
  },
  resultImageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },
  hotBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    backgroundColor: '#ef4444',
    paddingHorizontal: width*.03,
    paddingVertical: 7,
    borderRadius: 14,
    shadowColor: "#ef4444",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
  },
  resultContent: {
    padding: 18,
  },
  resultTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 8,
    lineHeight: 22,
  },
  resultDescription: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 14,
    lineHeight: 20,
  },
  resultFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  priceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  resultPrice: {
    fontSize: width*.03,
    fontWeight: '900',
    color: "",
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: width*.02,
    paddingVertical: 7,
    borderRadius: width*.02,
    gap: width*.01,
  },
  resultRating: {
    fontSize: width*.03,
    fontWeight: '700',
    color: '#78350f',
  },
  resultIndicator: {
    height: 4,
    borderRadius: width*.02,
    overflow: 'hidden',
  },
  indicatorGradient: {
    flex: 1,
  },
  resultSeparator: {
    width :width*.03
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: height * 0.1,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    padding: 28,
    borderRadius: 36,
    marginBottom: 28,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 30,
    fontWeight: '900',
    marginBottom: 14,
  },
  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
    fontSize: 17,
    lineHeight: 26,
    fontWeight: '500',
  },
});