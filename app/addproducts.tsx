
import PawLoading from '@/clientComponent/loading';
import { useLanguage } from '@/src/contexts/LanguageContext'; // Import language context
import { useAppTheme } from '@/src/contexts/ThemeContext'; // Import theme context
import { productService } from '@/src/services/api/productService';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Picker } from '@react-native-picker/picker';
import { useMutation, useQuery } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { JSX, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { z } from 'zod';

const { width, height } = Dimensions.get('window');

// FIXED: Made fileName truly optional and removed conflicts
const imageAssetSchema = z.object({
  uri: z.string().url({ message: "Invalid image URI" }),
  width: z.number().positive(),
  height: z.number().positive(),
  fileSize: z.number().optional(),
  type: z.string().optional(),
  fileName: z.string().optional().nullable(), 
  mimeType: z.string().optional(),
  base64: z.string().optional().nullable()
});

// FIXED: Changed price to number and made validators more flexible
const productSchema = z.object({
  title_fr: z.string().min(2, 'French title is required'),
  title_en: z.string().min(2, 'English title is required'),
  title_ar: z.string().min(2, 'Arabic title is required'),
  description_fr: z.string().min(2, 'French description is required'),
  description_en: z.string().min(2, 'English description is required'),
  description_ar: z.string().min(2, 'Arabic description is required'),
  price: z.string().min(1, "Price is required").refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Price must be a valid positive number"
  }),
  animal_type: z.number().refine((val) => val > 0, { message: 'Animal type is required' }),
  category_group: z.number().refine((val) => val > 0, { message: 'Category group is required' }),
  category_item: z.number().refine((val) => val > 0, { message: 'Category item is required' }),
  image: z.object({
    uri: z.string().min(1, 'Image is required'),
    width: z.number(),
    height: z.number(),
    type: z.string().optional(),
    fileName: z.string().optional().nullable(),
    fileSize: z.number().optional(),
    mimeType: z.string().optional(),
    base64: z.string().optional().nullable()
  }).nullable().refine((img) => img !== null && img.uri.length > 0, {
    message: 'Main product image is required'
  }),
  images: z.array(imageAssetSchema).min(1, "At least one gallery image is required"),
  stars: z.number().min(1, 'Rating must be between 1-5').max(5, 'Rating must be between 1-5'),
});

type ProductFormData = z.infer<typeof productSchema>;
type AddProducts = {
  data?: FormData,
  token: string
}

const translations = {
  en: {
    title: 'Add New Product',
    titleFr: 'Title (French)',
    titleEn: 'Title (English)',
    titleAr: 'Title (Arabic)',
    descriptionFr: 'Description (French)',
    descriptionEn: 'Description (English)',
    descriptionAr: 'Description (Arabic)',
    animalType: 'Animal Type',
    categoryGroup: 'Category Group',
    categoryItem: 'Category Item',
    imageUrl1: 'Main Product Image',
    imageUrl2: 'Product Gallery',
    stars: 'Rating',
    submit: 'Add Product',
    selectAnimal: 'Select an animal',
    selectCategory: 'Select a category',
    selectItem: 'Select an item',
    reset: 'Reset Form',
    price: 'Price (DA)'
  }
} as const;

export default function App(): JSX.Element {
  const { theme } = useAppTheme(); // Get theme from context
  const { t: translations } = useLanguage(); // Get translations from context
  const t = translations.addProduct; // Use addProduct translations
  
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    // FIXED: Changed defaults to avoid validation errors initially
    defaultValues: {
      title_fr: '',
      title_en: '',
      title_ar: '',
      description_fr: '',
      description_en: '',
      description_ar: '',
      animal_type: 0, // Will be validated on submit
      category_group: 0,
      category_item: 0,
      image: null,
      images: [],
      stars: 5,
      price: ""
    }
  });

  const [selectedAnimal, setSelectedAnimal] = useState<number>(0);
  const [selectedgroup, setSelectedgroup] = useState<number>(0);
  const [allimages, setimages] = useState<{ url: string }[]>([]);
  const [image, setimage] = useState<{ url?: string }>({});

  const watchedAnimalType = watch("animal_type");
  const watchedCategoryGroup = watch("category_group");

  const { data: category, isLoading: category_loading } = useQuery({
    queryKey: ["allcategorys"],
    queryFn: async () => {
      const response = await productService.getCategories();
      return response.data;
    },
  });

  const { data: groups, isLoading: groups_loading } = useQuery({
    queryKey: ["allgroups"],
    queryFn: async () => {
      const response = await productService.getGroups();
      return response.data;
    },
  });

  const { data: itmes, isLoading: itmes_loading } = useQuery({
    queryKey: ["allitems"],
    queryFn: async () => {
      const response = await productService.getItems();
      return response.data;
    },
  });

  const { mutate: mutateaddproducts, isPending } = useMutation({
    mutationKey: ["addnewproducts"],
    mutationFn: async (data: AddProducts) => {
      if (!data.data) {
        throw new Error('No data provided');
      }
      return await productService.addProduct(data.data);
    },
    onSuccess: (res) => {
      // The response structure from productService.addProduct
      const response = res.data as any;
      
      if (response.Success) {
        Toast.show({
          type: "success",
          text1: "Success!",
          text2: response.SuccessInformation || "Product added successfully",
        });
        handleReset();
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: response.ErrorInformation || "Failed to add product",
        });
      }
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.ErrorInformation || error?.response?.data?.message || "Failed to add product";
      Toast.show({
        type: "error",
        text1: "Error",
        text2: errorMessage,
      });
    }
  });

  const allcategorys = useMemo(() => category?.data, [category?.data]);
  const allgroups = useMemo(() => groups?.data, [groups?.data]);
  const allitems = useMemo(() => itmes?.data, [itmes?.data]);

  const availablegroups = useMemo(() => {
    return allgroups?.data?.data?.filter((item: any) => item?.animal_id === Number(watchedAnimalType)) ?? [];
  }, [allgroups, watchedAnimalType]);
  
  const availableitmes = useMemo(() => {
    return allitems?.data?.data?.filter((item: any) => item?.group_id === Number(watchedCategoryGroup)) ?? [];
  }, [allitems, watchedCategoryGroup]);

  useEffect(() => {
    if (watchedAnimalType !== selectedAnimal) {
      setValue("category_group", 0);
      setValue("category_item", 0);
      setSelectedAnimal(watchedAnimalType);
      setSelectedgroup(0);
    }
  }, [watchedAnimalType, selectedAnimal, setValue]);

  useEffect(() => {
    if (watchedCategoryGroup !== selectedgroup) {
      setValue("category_item", 0);
      setSelectedgroup(watchedCategoryGroup);
    }
  }, [watchedCategoryGroup, selectedgroup, setValue]);

  const onSubmit = async (data: ProductFormData): Promise<void> => {
    try {
      const formData = new FormData();
      
      formData.append('title_fr', data.title_fr);
      formData.append('title_en', data.title_en);
      formData.append('title_ar', data.title_ar);
      formData.append('description_fr', data.description_fr);
      formData.append('description_en', data.description_en);
      formData.append('description_ar', data.description_ar);
      formData.append('animal_type', String(data.animal_type));
      formData.append('category_group', String(data.category_group));
      formData.append('category_item', String(data.category_item));
      formData.append('price', data.price);
      formData.append('stars', String(data.stars));

      if (data.image?.uri) {
        formData.append('image', {
          uri: data.image.uri,
          type: data.image.mimeType || 'image/jpeg',
          name: data.image.fileName || `image-${Date.now()}.jpg`,
        } as any);
      }

      data.images.forEach((img, index) => {
        formData.append('images', {
          uri: img.uri,
          type: img.mimeType || 'image/jpeg',
          name: img.fileName || `image-${index}-${Date.now()}.jpg`,
        } as any);
      });

      const productdata: AddProducts = {
        data: formData,
        token: '' // Token is now handled by the apiClient interceptor
      };

      mutateaddproducts(productdata);
    } catch (error) {
      Alert.alert('Error', t.mainImageRequired);
    }
  };

  const takeImage = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permission.granted) {
        Alert.alert(translations.auth.loginFailed, translations.auth.validation.invalidEmail);
        return;
      }

      const cameraResult = await ImagePicker.launchCameraAsync({
        mediaTypes: "images",
        quality: 0.8,
        allowsEditing: true,
      });

      if (!cameraResult.canceled && cameraResult.assets?.length > 0) {
        const asset = cameraResult.assets[0];
        setimage({ url: asset.uri });
        // FIXED: Ensure all required fields are present
        setValue("image", {
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          type: asset.type,
          fileName: asset.fileName || null,
          fileSize: asset.fileSize,
          mimeType: asset.mimeType,
          base64: asset.base64 || null
        });
      }
    } catch (error) {
      Alert.alert('Error', t.takePhoto);
    }
  };

  const pickImage = async () => {
    try {
      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        quality: 0.8,
        allowsMultipleSelection: true,
        selectionLimit: 8,
      });

      if (!pickerResult.canceled && pickerResult.assets?.length > 0) {
        setValue("images", pickerResult.assets);
        const imageUrls = pickerResult.assets.map(item => ({ url: item.uri }));
        setimages(imageUrls);
      }
    } catch (error) {
      Alert.alert('Error', t.selectGalleryImages);
    }
  };

  const removeImage = (index: number) => {
    const currentImages = getValues("images");
    const newImages = currentImages.filter((_, i) => i !== index);
    setValue("images", newImages);
    const newImageUrls = newImages.map(item => ({ url: item.uri }));
    setimages(newImageUrls);
  };

  const handleReset = () => {
    reset();
    setSelectedAnimal(0);
    setSelectedgroup(0);
    setimage({});
    setimages([]);
  };

  if (category_loading || groups_loading || itmes_loading || isPending) {
    return <PawLoading />;
  }

  return (
    <LinearGradient
      colors={theme.gradientColors}
      style={styles.container}
    >
      <StatusBar style="light" />
      <SafeAreaView edges={["top", "bottom"]} style={styles.safeArea}>
        {/* Header */}
        <Animated.View entering={FadeInRight.duration(600)} style={styles.header}>
          <View style={styles.headerContent}>
            <LinearGradient
              colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
              style={styles.headerIcon}
            >
              <MaterialCommunityIcons name="package-variant-closed" size={width * 0.08} color={theme.colors.textOnPrimary} />
            </LinearGradient>
            <View style={styles.headerTextContainer}>
              <Text style={[styles.headerSubtitle, { color: 'rgba(255,255,255,0.8)' }]}>
                {translations.addProduct.title}
              </Text>
              <Text style={[styles.headerTitle, { color: theme.colors.textOnPrimary }]}>
                {translations.addProduct.title}
              </Text>
            </View>
          </View>
        </Animated.View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            
            {/* Title Section */}
            <Animated.View entering={FadeInDown.delay(100)} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="text" size={width * 0.05} color={theme.colors.primary} />
                <Text style={[styles.sectionTitle, { color: theme.colors.textOnPrimary }]}>
                  {translations.addProduct.title} {translations.addProduct.titleEnglish}
                </Text>
              </View>

              <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>
                    <FontAwesome5 name="flag" size={12} color={theme.colors.textSecondary} /> {t.titleEnglish}
                  </Text>
                  <Controller
                    control={control}
                    name="title_en"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        style={[styles.input, 
                          errors.title_en && styles.inputError,
                          { 
                            backgroundColor: theme.colors.inputBackground,
                            borderColor: errors.title_en ? theme.colors.error : theme.colors.inputBorder,
                            color: theme.colors.textPrimary
                          }
                        ]}
                        value={value}
                        onChangeText={onChange}
                        placeholder={t.titleEnglish}
                        placeholderTextColor={theme.colors.inputPlaceholder}
                        multiline
                      />
                    )}
                  />
                  {errors.title_en && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.title_en.message || t.required}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>
                    <FontAwesome5 name="flag" size={12} color={theme.colors.textSecondary} /> {t.titleFrench}
                  </Text>
                  <Controller
                    control={control}
                    name="title_fr"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        style={[styles.input, 
                          errors.title_fr && styles.inputError,
                          { 
                            backgroundColor: theme.colors.inputBackground,
                            borderColor: errors.title_fr ? theme.colors.error : theme.colors.inputBorder,
                            color: theme.colors.textPrimary
                          }
                        ]}
                        value={value}
                        onChangeText={onChange}
                        placeholder={t.titleFrench}
                        placeholderTextColor={theme.colors.inputPlaceholder}
                        multiline
                      />
                    )}
                  />
                  {errors.title_fr && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.title_fr.message || t.required}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>
                    <FontAwesome5 name="flag" size={12} color={theme.colors.textSecondary} /> {t.titleArabic}
                  </Text>
                  <Controller
                    control={control}
                    name="title_ar"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        style={[styles.input, 
                          errors.title_ar && styles.inputError,
                          { 
                            backgroundColor: theme.colors.inputBackground,
                            borderColor: errors.title_ar ? theme.colors.error : theme.colors.inputBorder,
                            color: theme.colors.textPrimary,
                            textAlign: 'right'
                          }
                        ]}
                        value={value}
                        onChangeText={onChange}
                        placeholder={t.titleArabic}
                        placeholderTextColor={theme.colors.inputPlaceholder}
                        multiline
                      />
                    )}
                  />
                  {errors.title_ar && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.title_ar.message || t.required}</Text>}
                </View>
              </View>
            </Animated.View>

            {/* Description Section */}
            <Animated.View entering={FadeInDown.delay(200)} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="document-text" size={width * 0.05} color={theme.colors.primary} />
                <Text style={[styles.sectionTitle, { color: theme.colors.textOnPrimary }]}>
                  {translations.profileEdit.headerTitle} {translations.addProduct.descriptionEnglish}
                </Text>
              </View>

              <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{t.descriptionEnglish}</Text>
                  <Controller
                    control={control}
                    name="description_en"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        style={[styles.textArea, 
                          errors.description_en && styles.inputError,
                          { 
                            backgroundColor: theme.colors.inputBackground,
                            borderColor: errors.description_en ? theme.colors.error : theme.colors.inputBorder,
                            color: theme.colors.textPrimary
                          }
                        ]}
                        value={value}
                        onChangeText={onChange}
                        placeholder={t.descriptionEnglish}
                        placeholderTextColor={theme.colors.inputPlaceholder}
                        multiline
                        numberOfLines={4}
                      />
                    )}
                  />
                  {errors.description_en && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.description_en.message || t.required}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{t.descriptionFrench}</Text>
                  <Controller
                    control={control}
                    name="description_fr"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        style={[styles.textArea, 
                          errors.description_fr && styles.inputError,
                          { 
                            backgroundColor: theme.colors.inputBackground,
                            borderColor: errors.description_fr ? theme.colors.error : theme.colors.inputBorder,
                            color: theme.colors.textPrimary
                          }
                        ]}
                        value={value}
                        onChangeText={onChange}
                        placeholder={t.descriptionFrench}
                        placeholderTextColor={theme.colors.inputPlaceholder}
                        multiline
                        numberOfLines={4}
                      />
                    )}
                  />
                  {errors.description_fr && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.description_fr.message || t.required}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{t.descriptionArabic}</Text>
                  <Controller
                    control={control}
                    name="description_ar"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        style={[styles.textArea, 
                          errors.description_ar && styles.inputError,
                          { 
                            backgroundColor: theme.colors.inputBackground,
                            borderColor: errors.description_ar ? theme.colors.error : theme.colors.inputBorder,
                            color: theme.colors.textPrimary,
                            textAlign: 'right'
                          }
                        ]}
                        value={value}
                        onChangeText={onChange}
                        placeholder={t.descriptionArabic}
                        placeholderTextColor={theme.colors.inputPlaceholder}
                        multiline
                        numberOfLines={4}
                      />
                    )}
                  />
                  {errors.description_ar && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.description_ar.message || t.required}</Text>}
                </View>
              </View>
            </Animated.View>

            {/* Categories Section */}
            <Animated.View entering={FadeInDown.delay(300)} style={styles.section}>
              <View style={styles.sectionHeader}>
                <MaterialCommunityIcons name="shape" size={width * 0.05} color={theme.colors.primary} />
                <Text style={[styles.sectionTitle, { color: theme.colors.textOnPrimary }]}>
                  {translations.addProduct.animalType} & {translations.addProduct.price}
                </Text>
              </View>

              <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>
                    <MaterialCommunityIcons name="paw" size={14} color={theme.colors.textSecondary} /> {t.animalType}
                  </Text>
                  <Controller
                    control={control}
                    name="animal_type"
                    render={({ field: { onChange, value } }) => (
                      <View style={[styles.pickerContainer, 
                        errors.animal_type && styles.inputError,
                        { 
                          backgroundColor: theme.colors.inputBackground,
                          borderColor: errors.animal_type ? theme.colors.error : theme.colors.inputBorder
                        }
                      ]}>
                        <Picker
                          selectedValue={value}
                          onValueChange={onChange}
                          style={[styles.picker, { color: theme.colors.textPrimary }]}
                        >
                          <Picker.Item label={t.selectAnimal} value={0} color={theme.colors.textSecondary} />
                          {allcategorys?.data?.data?.map((animal: any) => (
                            <Picker.Item key={animal.id} label={animal.code} value={animal.id} color={theme.colors.textPrimary} />
                          ))}
                        </Picker>
                      </View>
                    )}
                  />
                  {errors.animal_type && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.animal_type.message || t.required}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{t.categoryGroup}</Text>
                  <Controller
                    control={control}
                    name="category_group"
                    render={({ field: { onChange, value } }) => (
                      <View style={[styles.pickerContainer, 
                        errors.category_group && styles.inputError,
                        { 
                          backgroundColor: theme.colors.inputBackground,
                          borderColor: errors.category_group ? theme.colors.error : theme.colors.inputBorder
                        }
                      ]}>
                        <Picker
                          selectedValue={value}
                          onValueChange={onChange}
                          style={[styles.picker, { color: theme.colors.textPrimary }]}
                          enabled={watchedAnimalType > 0}
                        >
                          <Picker.Item label={t.selectCategory} value={0} color={theme.colors.textSecondary} />
                          {availablegroups.map((category: any) => (
                            <Picker.Item key={category.id} label={category.code} value={category.id} color={theme.colors.textPrimary} />
                          ))}
                        </Picker>
                      </View>
                    )}
                  />
                  {errors.category_group && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.category_group.message || t.required}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{t.categoryItem}</Text>
                  <Controller
                    control={control}
                    name="category_item"
                    render={({ field: { onChange, value } }) => (
                      <View style={[styles.pickerContainer, 
                        errors.category_item && styles.inputError,
                        { 
                          backgroundColor: theme.colors.inputBackground,
                          borderColor: errors.category_item ? theme.colors.error : theme.colors.inputBorder
                        }
                      ]}>
                        <Picker
                          selectedValue={value}
                          onValueChange={onChange}
                          style={[styles.picker, { color: theme.colors.textPrimary }]}
                          enabled={watchedCategoryGroup > 0}
                        >
                          <Picker.Item label={t.selectItem} value={0} color={theme.colors.textSecondary} />
                          {availableitmes?.map((item: any) => (
                            <Picker.Item key={item.id} label={item.code} value={item.id} color={theme.colors.textPrimary} />
                          ))}
                        </Picker>
                      </View>
                    )}
                  />
                  {errors.category_item && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.category_item.message || t.required}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>
                    <FontAwesome5 name="money-bill-wave" size={12} color={theme.colors.textSecondary} /> {t.price}
                  </Text>
                  <Controller
                    control={control}
                    name="price"
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        style={[styles.input, 
                          errors.price && styles.inputError,
                          { 
                            backgroundColor: theme.colors.inputBackground,
                            borderColor: errors.price ? theme.colors.error : theme.colors.inputBorder,
                            color: theme.colors.textPrimary
                          }
                        ]}
                        value={value}
                        onChangeText={onChange}
                        placeholder="1000"
                        placeholderTextColor={theme.colors.inputPlaceholder}
                        keyboardType="numeric"
                      />
                    )}
                  />
                  {errors.price && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.price.message || t.priceRequired}</Text>}
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>
                    <FontAwesome5 name="star" size={12} color="#FFD700" /> {t.rating}
                  </Text>
                  <Controller
                    control={control}
                    name="stars"
                    render={({ field: { onChange, value } }) => (
                      <View style={[styles.pickerContainer, 
                        errors.stars && styles.inputError,
                        { 
                          backgroundColor: theme.colors.inputBackground,
                          borderColor: errors.stars ? theme.colors.error : theme.colors.inputBorder
                        }
                      ]}>
                        <Picker 
                          selectedValue={value} 
                          onValueChange={onChange} 
                          style={[styles.picker, { color: theme.colors.textPrimary }]}
                        >
                          <Picker.Item label="⭐" value={1} color={theme.colors.textPrimary} />
                          <Picker.Item label="⭐⭐" value={2} color={theme.colors.textPrimary} />
                          <Picker.Item label="⭐⭐⭐" value={3} color={theme.colors.textPrimary} />
                          <Picker.Item label="⭐⭐⭐⭐" value={4} color={theme.colors.textPrimary} />
                          <Picker.Item label="⭐⭐⭐⭐⭐" value={5} color={theme.colors.textPrimary} />
                        </Picker>
                      </View>
                    )}
                  />
                  {errors.stars && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.stars.message || t.ratingRequired}</Text>}
                </View>
              </View>
            </Animated.View>

            {/* Images Section */}
            <Animated.View entering={FadeInDown.delay(400)} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="images" size={width * 0.05} color={theme.colors.primary} />
                <Text style={[styles.sectionTitle, { color: theme.colors.textOnPrimary }]}>
                  {translations.addProduct.mainImage}
                </Text>
              </View>

              <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{t.mainImage}</Text>
                  <TouchableOpacity 
                    onPress={takeImage} 
                    style={[styles.imageButton, 
                      errors.image && styles.inputError,
                      { 
                        backgroundColor: theme.colors.surfaceVariant, 
                        borderColor: errors.image ? theme.colors.error : theme.colors.primary 
                      }
                    ]}
                  >
                    <Ionicons name="camera" size={width * 0.06} color={theme.colors.primary} />
                    <Text style={[styles.imageButtonText, { color: theme.colors.primary }]}>
                      {t.takePhoto}
                    </Text>
                  </TouchableOpacity>
                  {errors.image && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.image.message || t.mainImageRequired}</Text>}
                </View>

                {image.url && (
                  <View style={styles.mainImageContainer}>
                    <Image source={{ uri: image.url }} style={styles.mainImage} resizeMode="cover" />
                    <TouchableOpacity 
                      style={styles.removeButton}
                      onPress={() => {
                        setimage({});
                        setValue("image", null);
                      }}
                    >
                      <Ionicons name="close-circle" size={width * 0.07} color={theme.colors.error} />
                    </TouchableOpacity>
                  </View>
                )}

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: theme.colors.textPrimary }]}>{t.galleryImages}</Text>
                  <TouchableOpacity 
                    onPress={pickImage}  
                    style={[styles.imageButton, 
                      errors.images && styles.inputError,
                      { 
                        backgroundColor: theme.colors.surfaceVariant, 
                        borderColor: errors.images ? theme.colors.error : theme.colors.primary 
                      }
                    ]}
                  >
                    <Ionicons name="images" size={width * 0.06} color={theme.colors.primary} />
                    <Text style={[styles.imageButtonText, { color: theme.colors.primary }]}>
                      {t.selectGalleryImages}
                    </Text>
                  </TouchableOpacity>
                  {errors.images && <Text style={[styles.errorText, { color: theme.colors.error }]}>{errors.images.message || t.galleryImagesRequired}</Text>}
                </View>

                {allimages.length > 0 && (
                  <FlatList
                    data={allimages}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    renderItem={({ item, index }) => (
                      <View style={styles.galleryImageContainer}>
                        <Image source={{ uri: item.url }} style={styles.galleryImage} resizeMode="cover" />
                        <TouchableOpacity 
                          style={styles.removeGalleryButton}
                          onPress={() => removeImage(index)}
                        >
                          <Ionicons name="close-circle" size={width * 0.06} color={theme.colors.error} />
                        </TouchableOpacity>
                      </View>
                    )}
                    keyExtractor={(item, index) => index.toString()}
                    contentContainerStyle={styles.galleryList}
                  />
                )}
              </View>
            </Animated.View>

            {/* Action Buttons */}
            <Animated.View entering={FadeInDown.delay(500)} style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.resetButton}
                onPress={handleReset}
                disabled={isPending}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[theme.colors.error, theme.colors.error]}
                  style={styles.buttonGradient}
                >
                  <Ionicons name="refresh" size={width * 0.05} color={theme.colors.textOnPrimary} />
                  <Text style={[styles.buttonText, { color: theme.colors.textOnPrimary }]}>{t.reset}</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmit(onSubmit)}
                disabled={isSubmitting || isPending}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={[theme.colors.success, theme.colors.success]}
                  style={styles.buttonGradient}
                >
                  <Ionicons name="checkmark-circle" size={width * 0.05} color={theme.colors.textOnPrimary} />
                  <Text style={[styles.buttonText, { color: theme.colors.textOnPrimary }]}>
                    {(isSubmitting || isPending) ? t.adding : t.submit}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>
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
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: width * 0.14,
    height: width * 0.14,
    borderRadius: width * 0.07,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: width * 0.04,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerSubtitle: {
    fontSize: width * 0.035,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: width * 0.06,
    color: '#FFF',
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: width * 0.05,
    paddingBottom: height * 0.1,
  },
  section: {
    marginBottom: height * 0.025,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.015,
    paddingHorizontal: width * 0.02,
  },
  sectionTitle: {
    fontSize: width * 0.045,
    fontWeight: '700',
    color: '#FFF',
    marginLeft: width * 0.025,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: width * 0.04,
    padding: width * 0.045,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  inputGroup: {
    marginBottom: height * 0.02,
  },
  label: {
    fontSize: width * 0.038,
    fontWeight: '600',
    color: '#333',
    marginBottom: height * 0.008,
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: width * 0.025,
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.015,
    fontSize: width * 0.04,
    color: '#333',
    minHeight: height * 0.055,
  },
  textArea: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: width * 0.025,
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.015,
    fontSize: width * 0.04,
    color: '#333',
    minHeight: height * 0.12,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#FF6B6B',
    borderWidth: 2,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: width * 0.032,
    marginTop: height * 0.005,
    fontWeight: '500',
  },
  pickerContainer: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: width * 0.025,
    overflow: 'hidden',
  },
  picker: {
    height: height * 0.065,
    color: '#333',
  },
  imageButton: {
    backgroundColor: '#F0F7FF',
    borderWidth: 2,
    borderColor: '#2196F3',
    borderRadius: width * 0.025,
    paddingVertical: height * 0.02,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: width * 0.025,
  },
  imageButtonText: {
    color: '#2196F3',
    fontSize: width * 0.04,
    fontWeight: '600',
  },
  mainImageContainer: {
    marginVertical: height * 0.015,
    position: 'relative',
    borderRadius: width * 0.04,
    overflow: 'hidden',
  },
  mainImage: {
    width: '100%',
    height: height * 0.25,
    borderRadius: width * 0.04,
  },
  removeButton: {
    position: 'absolute',
    top: width * 0.025,
    right: width * 0.025,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: width * 0.05,
  },
  galleryList: {
    paddingVertical: height * 0.01,
  },
  galleryImageContainer: {
    marginRight: width * 0.03,
    position: 'relative',
  },
  galleryImage: {
    width: width * 0.35,
    height: width * 0.35,
    borderRadius: width * 0.03,
  },
  removeGalleryButton: {
    position: 'absolute',
    top: width * 0.015,
    right: width * 0.015,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: width * 0.04,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: width * 0.03,
    marginTop: height * 0.02,
  },
  resetButton: {
    flex: 1,
    borderRadius: width * 0.03,
    overflow: 'hidden',
  },
  submitButton: {
    flex: 1,
    borderRadius: width * 0.03,
    overflow: 'hidden',
  },
  buttonGradient: {
    paddingVertical: height * 0.018,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: width * 0.02,
  },
  buttonText: {
    color: '#FFF',
    fontSize: width * 0.042,
    fontWeight: '700',
  },
});