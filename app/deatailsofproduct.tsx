
import PawLoading from '@/clientComponent/loading';
import { getValueFor } from '@/clientComponent/token';
import { useContextApp } from '@/src/contexts/AppContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Types
type ProductImage = {
  id: string;
  url: string;
};

type ProductData = {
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
  animal_name_i18n: {
    ar: string;
    en: string;
    fr: string;
  };
  group_name_i18n: {
    ar: string;
    en: string;
    fr: string;
  };
  item_name_i18n: {
    ar: string;
    en: string;
    fr: string;
  };
  price: string;
  image: string;
  images: ProductImage[];
  stars: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type APIResponse = {
  SuccessInformation: string;
  data: ProductData;
};

const ProductDetailsScreen = () => {
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const { loading, setloading } = useContextApp();
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [language, setLanguage] = useState<'ar' | 'en' | 'fr'>('en');
  
  // Add ThemeContext
  const { theme } = useAppTheme();
  const { colors, gradientColors } = theme;

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['getdeatailsofproductforeadingonly', id],
    queryFn: async () => {
      const thetocken = await getValueFor('thetoken');
      if (thetocken?.payload?.token && thetocken.succes) {
        return axios.get<APIResponse>(`http://localhost:4000/app/Getproductbyid`, {
          params: {
            id: id,
          },
          headers: {
            Authorization: `Bearer ${thetocken?.payload?.token}`,
            'Content-Type': 'application/json',
          },
        });
      }
    },
    enabled: !!id,
  });

  useEffect(() => {
    setloading(false);
  }, [isLoading]);

  useEffect(() => {
    if (data?.data?.data?.image) {
      setSelectedImage(data.data.data.image);
    }
  }, [data]);

  if (loading || isLoading) {
    return <PawLoading />;
  }

  const product = data?.data?.data;

  if (!product) {
    return (
      <LinearGradient
        colors={gradientColors}
        style={{ flex: 1 }}
      >
        <SafeAreaView edges={['bottom', 'top']} style={styles.container}>
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Product not found</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Text key={i} style={styles.star}>
          {i <= rating ? '⭐' : '☆'}
        </Text>
      );
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };

  const allImages = [
    product.image,
    ...(product.images?.map((img) => img.url) || []),
  ];

  return (
    <LinearGradient
      colors={gradientColors}
      style={{ flex: 1 }}
    >
      <SafeAreaView edges={['bottom', 'top']} style={styles.container}>
        <ScrollView style={styles.scrollView}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Product Details</Text>
          </View>

          {/* Language Selector */}
          <View style={styles.languageSelector}>
            {(['en', 'ar', 'fr'] as const).map((lang) => (
              <TouchableOpacity
                key={lang}
                style={[
                  styles.langButton,
                  language === lang && styles.langButtonActive,
                ]}
                onPress={() => setLanguage(lang)}
              >
                <Text
                  style={[
                    styles.langButtonText,
                    language === lang && styles.langButtonTextActive,
                  ]}
                >
                  {lang.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Main Image */}
          <View style={styles.imageContainer}>
            {
              selectedImage && (
                <>
                 <Image
                    source={{ uri: selectedImage }}
                    style={styles.mainImage}
                    resizeMode="cover"
                  />
                </>
              )
            }
            <View style={styles.priceTag}>
              <Text style={styles.priceText}>${product.price}</Text>
            </View>
          </View>

          {/* Thumbnail Images */}
          {allImages.length > 1 && (
            <FlatList
              horizontal
              data={allImages}
              keyExtractor={(item, index) => `img-${index}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbnailList}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => setSelectedImage(item)}
                  style={[
                    styles.thumbnail,
                    selectedImage === item && styles.thumbnailActive,
                  ]}
                >
                  <Image
                    source={{ uri: item }}
                    style={styles.thumbnailImage}
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              )}
            />
          )}

          {/* Product Info Card */}
          <View style={styles.infoCard}>
            {/* Title */}
            <Text style={styles.title}>{product.title_i18n[language]}</Text>

            {/* Rating */}
            <View style={styles.ratingContainer}>
              {renderStars(product.stars)}
              <Text style={styles.ratingText}>
                {product.stars}.0 / 5.0
              </Text>
            </View>

            {/* Status Badge */}
            <View
              style={[
                styles.statusBadge,
                product.is_active ? styles.activeBadge : styles.inactiveBadge,
              ]}
            >
              <Text style={styles.statusText}>
                {product.is_active ? 'Active' : 'Inactive'}
              </Text>
            </View>

            {/* Description */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>
                {product.description_i18n[language]}
              </Text>
            </View>

            {/* Category Information */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Category Information</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Animal Type:</Text>
                <Text style={styles.infoValue}>
                  {product.animal_name_i18n[language]}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Category Group:</Text>
                <Text style={styles.infoValue}>
                  {product.group_name_i18n[language]}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Category Item:</Text>
                <Text style={styles.infoValue}>
                  {product.item_name_i18n[language]}
                </Text>
              </View>
            </View>

            {/* Product ID */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Product Information</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Product ID:</Text>
                <Text style={styles.infoValue}>{product.id}</Text>
              </View>
            </View>

            {/* Dates */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Timestamps</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Created:</Text>
                <Text style={styles.infoValue}>
                  {new Date(product.created_at).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Updated:</Text>
                <Text style={styles.infoValue}>
                  {new Date(product.updated_at).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              onPress={() => {
                router.push({
                  pathname: '/updateproduct',
                  params: {
                    id: product.id,
                  },
                });
              }}
              style={styles.editButton}
            >
              <Text style={styles.editButtonText}>Edit Product</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton}>
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default ProductDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: width * 0.04,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: width * 0.06,
    fontWeight: '700',
    color: '#fff',
  },
  languageSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: width * 0.02,
    marginBottom: height * 0.02,
    paddingHorizontal: width * 0.04,
  },
  langButton: {
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.02,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  langButtonActive: {
    backgroundColor: '#fff',
  },
  langButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: width * 0.035,
  },
  langButtonTextActive: {
    color: "",
  },
  imageContainer: {
    position: 'relative',
    width: width,
    height: height * 0.4,
    marginBottom: height * 0.02,
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  priceTag: {
    position: 'absolute',
    top: width * 0.04,
    right: width * 0.04,
    backgroundColor: '#4CAF50',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.02,
  },
  priceText: {
    color: '#fff',
    fontSize: width * 0.05,
    fontWeight: '700',
  },
  thumbnailList: {
    paddingHorizontal: width * 0.04,
    gap: width * 0.02,
    marginBottom: height * 0.02,
  },
  thumbnail: {
    width: width * 0.2,
    height: width * 0.2,
    borderRadius: width * 0.02,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
    marginRight: width * 0.02,
  },
  thumbnailActive: {
    borderColor: '#fff',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  infoCard: {
    backgroundColor: '#fff',
    marginHorizontal: width * 0.04,
    borderRadius: width * 0.04,
    padding: width * 0.04,
    marginBottom: height * 0.02,
  },
  title: {
    fontSize: width * 0.055,
    fontWeight: '700',
    color:"",
    marginBottom: height * 0.01,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.015,
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: width * 0.02,
  },
  star: {
    fontSize: width * 0.045,
  },
  ratingText: {
    fontSize: width * 0.035,
    color: '#666',
    fontWeight: '600',
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.008,
    borderRadius: width * 0.02,
    marginBottom: height * 0.02,
  },
  activeBadge: {
    backgroundColor: '#4CAF50',
  },
  inactiveBadge: {
    backgroundColor: '#F44336',
  },
  statusText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: width * 0.03,
  },
  section: {
    marginBottom: height * 0.02,
  },
  sectionTitle: {
    fontSize: width * 0.045,
    fontWeight: '700',
    color: "",
    marginBottom: height * 0.01,
  },
  description: {
    fontSize: width * 0.04,
    color: '#333',
    lineHeight: width * 0.06,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: height * 0.008,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: width * 0.038,
    color: '#666',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: width * 0.038,
    color: '#333',
    flex: 1,
    textAlign: 'right',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: width * 0.04,
    gap: width * 0.03,
    marginBottom: height * 0.03,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    padding: width * 0.04,
    borderRadius: width * 0.02,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: width * 0.04,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#F44336',
    padding: width * 0.04,
    borderRadius: width * 0.02,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: width * 0.04,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: '#fff',
    fontSize: width * 0.05,
    fontWeight: '600',
  },
});