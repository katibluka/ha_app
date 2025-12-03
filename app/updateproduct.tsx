import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Picker } from '@react-native-picker/picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Dimensions, FlatList, Image, KeyboardAvoidingView, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PawLoading from '@/clientComponent/loading';
import { getValueFor } from '@/clientComponent/token';
import { useContextApp } from '@/src/contexts/AppContext';
import { dataofcateroys, dataofcateroysofgroups, dataofcateroysofgroupsofitmes } from '@/types/types';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import axios, { AxiosResponse } from 'axios';
import * as ImagePicker from "expo-image-picker";
import { Controller, useForm } from 'react-hook-form';
import { Alert, Platform } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { z } from 'zod';

const  {width,height} = Dimensions.get("window")

// ---------- Types ----------
interface Product {
  id: number
  animal_name_i18n: {
    ar: string
    en: string
    fr: string
  }
  group_name_i18n: {
    ar: string
    en: string
    fr: string
  }
  item_name_i18n: {
    ar: string
    en: string
    fr: string
  }
  description_i18n: {
    ar: string
    en: string
    fr: string
  }
  image: string
  images: { id?: string, url: string }[]
  is_active: boolean
  price: string
  stars: number
  title_i18n: {
    ar: string
    en: string
    fr: string
  }
  created_at: string
  updated_at: string
}

interface ApiResponse {
  SuccessInformation: string
  data: Product
}

// ---------- Validation schema ----------
const productSchema = z.object({
  toggle : z.boolean(),
  title_ar: z.string().min(2, 'Title is too short'),
  title_fr: z.string().min(2, 'Title is too short'),
  title_en: z.string().min(2, 'Title is too short'),
  desc_ar: z.string().min(5, 'Description is too short'),
  desc_fr: z.string().min(5, 'Description is too short'),
  desc_en: z.string().min(5, 'Description is too short'),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid price'),
  image: z.string().optional(),
  star : z.number(),
  images: z.array(
    z.object({
      id: z.string().optional(),
      url: z.string()
    })
  ).optional(),
  category_id: z.number().optional(),
  groups_id: z.number().optional(),
  itmes_id: z.number().optional(),
})

type ProductForm = z.infer<typeof productSchema>

// ---------- Component ----------
const UpdateProduct: React.FC = () => {
    const { id } = useLocalSearchParams<{ id: string }>()
    const { theme } = useAppTheme()
  const { colors } = theme
    
    const { data:categorys, isLoading:categoryisloading } = useQuery({
      queryKey: ["getcategoresinadminsforupdate"],
      queryFn: async () => {
        try {
          return await axios.get<dataofcateroys>(`http://${""}:4000/app/GetCategorys`);
        } catch (err) {
          throw new Error('Failed to fetch categories');
        }
      },
    });

    const { data: groups, isLoading: groups_loading } = useQuery({
        queryKey: ["allgroupsforupdateproduct"],
        queryFn: async () => {
          return await axios.get<dataofcateroysofgroups>(`http://${""}:4000/app/GetGroups`);
        },
      });
    
      const { data: itmes, isLoading: itmes_loading } = useQuery({
        queryKey: ["allitemsforupdateproduct"],
        queryFn: async () => {
          return await axios.get<dataofcateroysofgroupsofitmes>(`http://${""}:4000/app/GetGroupItmes`);
        },
      });

      
    
    const { data, isLoading, refetch } = useQuery<AxiosResponse<ApiResponse>>({
      queryKey: ['updatetheproductsfromadmin', id],
      queryFn: async () => {
        const thetocken = await getValueFor('thetoken')
        if (thetocken?.payload?.token && thetocken.succes) {
          return axios.get<ApiResponse>(`http://${""}:4000/app/Getproductbyid`, {
            params: { id },
            headers: {
              Authorization: `Bearer ${thetocken.payload.token}`,
              'Content-Type': 'application/json',
            },
          })
        }
        throw new Error('No token')
      },
      enabled: !!id,
    })


  const { loading, setloading } = useContextApp()
  const [image, setimage] = useState<{uri :string}>()
  const [images, setimages] = useState<{id?: string; originalUrl: string; currentUrl: string; isNew?: boolean}[]>([])
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [selecteditmes, setSelecteditmes] = useState<number | undefined>();
  const [selectedgroups, setSelectedgroups] = useState<number | undefined>();
  
  // Store the display names separately
  const [categoryDisplayName, setCategoryDisplayName] = useState<string>('Select Category');
  const [groupDisplayName, setGroupDisplayName] = useState<string>('Select Group');
  const [itemDisplayName, setItemDisplayName] = useState<string>('Select Item');
  
  const { control, handleSubmit, reset, setValue, watch, getValues, formState: { errors, isSubmitting } } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title_ar: '',
      title_en: '',
      title_fr: '',
      desc_en: '',
      desc_fr: '',
      desc_ar: '',
      price: '',
      image: '',
      images: [],
      category_id: undefined,
      groups_id: undefined,
      itmes_id: undefined,
    },
  })

  useEffect(() => {
    if (!data?.data?.data) return;

    const p = data.data.data
    reset({
      title_ar: p.title_i18n?.ar || "",
      title_fr: p.title_i18n?.fr || "",
      title_en: p.title_i18n?.en || "",
      desc_ar: p.description_i18n?.ar || "",
      desc_fr: p.description_i18n?.fr || "",
      desc_en: p.description_i18n?.en || "",
      price: p.price || "",
      image: p.image || "",
      images: Array.isArray(p.images) ? p.images : [],
      toggle : p.is_active,
      star : p.stars,
    })

    // Set display names from product data
    if (p.animal_name_i18n?.en) {
      setCategoryDisplayName(p.animal_name_i18n.en);
    }
    if (p.group_name_i18n?.en) {
      setGroupDisplayName(p.group_name_i18n.en);
    }
    if (p.item_name_i18n?.en) {
      setItemDisplayName(p.item_name_i18n.en);
    }

    if (Array.isArray(p.images)) {
      setimages(p.images.map((img, idx) => ({
        id: img.id || `existing-${idx}`,
        originalUrl: img.url,
        currentUrl: img.url,
        isNew: false
      })))
    }
  }, [data, reset])

  const mutation = useMutation({
    mutationFn: async (form: ProductForm) => {
      const thetocken = await getValueFor('thetoken')
      if (!thetocken?.payload?.token || !thetocken.succes) {
        throw new Error('No token')
      }

      let formData = new FormData()
      formData.append("id", String(id));
      
      if (selectedCategory) {
        formData.append("category_id", String(selectedCategory));
        formData.append("animal_id", String(selectedCategory));
      }
      if (selectedgroups) {
        formData.append("groups_id", String(selectedgroups));
      }
      if (selecteditmes) {
        formData.append("itmes_id", String(selecteditmes));
      }
      
      formData.append("is_active", String(getValues("toggle")));
      formData.append("star", String(getValues("star")));
      
      formData.append("title_i18n[title_en]", form.title_en);
      formData.append("title_i18n[title_ar]", form.title_ar);
      formData.append("title_i18n[title_fr]", form.title_fr);

      formData.append("description_i18n[desc_en]", form.desc_en);
      formData.append("description_i18n[desc_ar]", form.desc_ar);
      formData.append("description_i18n[desc_fr]", form.desc_fr);

      formData.append("price", form.price);

      if (form.image && form.image.startsWith("file://")) {
        formData.append("image", {
          uri: form.image,
          type: "image/jpeg",
          name: `main-${Date.now()}.jpg`,
        } as any)
      }

      images.forEach((img, index) => {
        if (img.isNew) {
          formData.append("newImages", {
            uri: img.currentUrl,
            type: "image/jpeg",
            name: `new-gallery-${index}-${Date.now()}.jpg`,
          } as any)
        } else if (img.currentUrl !== img.originalUrl) {
          formData.append("images", {
            uri: img.currentUrl,
            type: "image/jpeg",
            name: `gallery-${index}-${Date.now()}.jpg`,
          } as any)
          if (img.id) {
            formData.append("updatedImageIds", img.id);
          }
        }
      })
      
      return axios.post(
        `http://${""}:4000/app/updateproductbyid`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${thetocken.payload.token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      )
    },
    onSuccess: () => {
      Alert.alert('Success', '✅ Product updated successfully!')
      refetch()
    },
    onError: (error: any) => {
      Alert.alert('Error', `❌ Failed to update product: ${error.message}`)
    },
  })

  const changeimagesofproduct = async (theid: number) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Gallery permission is required');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        quality: 1,
        allowsEditing: true,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const asset = result.assets[0];
        setimages((prev) => {
          const copy = [...prev];
          copy[theid] = {...copy[theid], currentUrl: asset.uri};
          return copy;
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select image')
    }
  }

  const addNewGalleryImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Gallery permission is required');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        quality: 1,
        allowsEditing: true,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const asset = result.assets[0];
        const newImage = {
          id: `new-${Date.now()}`,
          originalUrl: asset.uri,
          currentUrl: asset.uri,
          isNew: true
        };
        setimages((prev) => [...prev, newImage]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add image');
    }
  };

  const removeGalleryImage = (index: number) => {
    Alert.alert(
      'Remove Image',
      'Are you sure you want to remove this image?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            setimages((prev) => prev.filter((_, i) => i !== index));
          },
        },
      ]
    );
  };

  const changeimagemain = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permission.granted) {
        Alert.alert('Permission needed', 'Gallery permission is required');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images",
        quality: 1,
        allowsEditing: true,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const asset = result.assets[0];
        setimage({ uri: asset.uri });
        setValue("image", asset.uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select image');
    }
  }

  if (loading || isLoading || categoryisloading || groups_loading || itmes_loading) {
    return <PawLoading />
  }

  return (
    <LinearGradient colors={["",""]} style={{ flex: 1 }}>
      <SafeAreaView edges={['bottom', 'top']} style={{ flex: 1 }}>
        <KeyboardAvoidingView 
          keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0} 
          style={{flex:1}}  
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {/* Modern Header */}
          <Animated.View entering={FadeInRight.duration(600)} style={styles.header}>
            <View style={styles.headerContent}>
              <LinearGradient
                colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                style={styles.headerIcon}
              >
                <MaterialCommunityIcons name="pencil-box" size={width * 0.08} color="#FFF" />
              </LinearGradient>
              <View style={styles.headerTextContainer}>
                <Text style={styles.headerSubtitle}>Edit</Text>
                <Text style={styles.headerTitle}>Update Product</Text>
              </View>
            </View>
          </Animated.View>

          <ScrollView 
            style={styles.scrollView} 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Titles Section */}
            <Animated.View entering={FadeInDown.delay(100)} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="text" size={width * 0.05} color={""} />
                <Text style={styles.sectionTitle}>Product Titles</Text>
              </View>

              <View style={styles.card}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    <FontAwesome5 name="flag" size={12} color="#666" /> Title (English)
                  </Text>
                  <Controller
                    control={control}
                    name="title_en"
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                      <>
                        <TextInput
                          style={[styles.input, error && styles.inputError]}
                          value={value}
                          onChangeText={onChange}
                          placeholder="Enter English title"
                          placeholderTextColor="#999"
                        />
                        {error && <Text style={styles.errorText}>{error.message}</Text>}
                      </>
                    )}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    <FontAwesome5 name="flag" size={12} color="#666" /> Title (French)
                  </Text>
                  <Controller
                    control={control}
                    name="title_fr"
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                      <>
                        <TextInput
                          style={[styles.input, error && styles.inputError]}
                          value={value}
                          onChangeText={onChange}
                          placeholder="Enter French title"
                          placeholderTextColor="#999"
                        />
                        {error && <Text style={styles.errorText}>{error.message}</Text>}
                      </>
                    )}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    <FontAwesome5 name="flag" size={12} color="#666" /> Title (Arabic)
                  </Text>
                  <Controller
                    control={control}
                    name="title_ar"
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                      <>
                        <TextInput
                          style={[styles.input, error && styles.inputError, { textAlign: 'right' }]}
                          value={value}
                          onChangeText={onChange}
                          placeholder="أدخل العنوان بالعربية"
                          placeholderTextColor="#999"
                        />
                        {error && <Text style={styles.errorText}>{error.message}</Text>}
                      </>
                    )}
                  />
                </View>
              </View>
            </Animated.View>

            {/* Descriptions Section */}
            <Animated.View entering={FadeInDown.delay(200)} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="document-text" size={width * 0.05} color={""} />
                <Text style={styles.sectionTitle}>Descriptions</Text>
              </View>

              <View style={styles.card}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Description (English)</Text>
                  <Controller
                    control={control}
                    name="desc_en"
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                      <>
                        <TextInput
                          style={[styles.textArea, error && styles.inputError]}
                          value={value}
                          onChangeText={onChange}
                          multiline
                          numberOfLines={4}
                          placeholder="Enter description..."
                          placeholderTextColor="#999"
                        />
                        {error && <Text style={styles.errorText}>{error.message}</Text>}
                      </>
                    )}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Description (French)</Text>
                  <Controller
                    control={control}
                    name="desc_fr"
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                      <>
                        <TextInput
                          style={[styles.textArea, error && styles.inputError]}
                          value={value}
                          onChangeText={onChange}
                          multiline
                          numberOfLines={4}
                          placeholder="Entrer la description..."
                          placeholderTextColor="#999"
                        />
                        {error && <Text style={styles.errorText}>{error.message}</Text>}
                      </>
                    )}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Description (Arabic)</Text>
                  <Controller
                    control={control}
                    name="desc_ar"
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                      <>
                        <TextInput
                          style={[styles.textArea, error && styles.inputError, { textAlign: 'right' }]}
                          value={value}
                          onChangeText={onChange}
                          multiline
                          numberOfLines={4}
                          placeholder="أدخل الوصف..."
                          placeholderTextColor="#999"
                        />
                        {error && <Text style={styles.errorText}>{error.message}</Text>}
                      </>
                    )}
                  />
                </View>
              </View>
            </Animated.View>

            {/* Settings Section */}
            <Animated.View entering={FadeInDown.delay(300)} style={styles.section}>
              <View style={styles.sectionHeader}>
                <MaterialCommunityIcons name="cog" size={width * 0.05} color={""} />
                <Text style={styles.sectionTitle}>Settings & Price</Text>
              </View>

              <View style={styles.card}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    <FontAwesome5 name="money-bill-wave" size={12} color="#666" /> Price
                  </Text>
                  <Controller
                    control={control}
                    name="price"
                    render={({ field: { onChange, value }, fieldState: { error } }) => (
                      <>
                        <TextInput
                          style={[styles.input, error && styles.inputError]}
                          value={value}
                          onChangeText={onChange}
                          keyboardType="numeric"
                          placeholder="1000.00"
                          placeholderTextColor="#999"
                        />
                        {error && <Text style={styles.errorText}>{error.message}</Text>}
                      </>
                    )}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    <MaterialCommunityIcons name="paw" size={14} color="#666" /> Category
                  </Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={selectedCategory}
                      style={styles.picker}
                      onValueChange={(itemValue, itemIndex) => {
                        if (itemValue) {
                          setSelectedCategory(itemValue);
                          setValue('category_id', itemValue);
                          // Update display name
                          const selected = categorys?.data?.data?.find(item => item.id === itemValue);
                          if (selected) {
                            setCategoryDisplayName(selected.code);
                          }
                        }
                      }}
                    >
                      <Picker.Item label={categoryDisplayName} value={selectedCategory} />
                      {categorys?.data.data && categorys.data.data
                        .filter(item => item.id !== selectedCategory)
                        .map((item) => (
                          <Picker.Item key={item.id} label={item.code} value={item.id} />
                        ))
                      }
                    </Picker>
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    <MaterialCommunityIcons name="group" size={14} color="#666" /> Group
                  </Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={selectedgroups}
                      style={styles.picker}
                      onValueChange={(itemValue, itemIndex) => {
                        if (itemValue) {
                          setSelectedgroups(itemValue);
                          setValue("groups_id", itemValue);
                          // Update display name
                          const selected = groups?.data?.data?.find(item => item.id === itemValue);
                          if (selected) {
                            setGroupDisplayName(selected.code);
                          }
                        }
                      }}
                    >
                      <Picker.Item label={groupDisplayName} value={selectedgroups} />
                      {groups?.data.data && groups.data.data
                        .filter(item => item.id !== selectedgroups)
                        .map((item) => (
                          <Picker.Item key={item.id} label={item.code} value={item.id} />
                        ))
                      }
                    </Picker>
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    <MaterialCommunityIcons name="package-variant" size={14} color="#666" /> Item
                  </Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={selecteditmes}
                      style={styles.picker}
                      onValueChange={(itemValue, itemIndex) => {
                        if (itemValue) {
                          setSelecteditmes(itemValue);
                          setValue("itmes_id", itemValue);
                          // Update display name
                          const selected = itmes?.data?.data?.find(item => item.id === itemValue);
                          if (selected) {
                            setItemDisplayName(selected.code);
                          }
                        }
                      }}
                    >
                      <Picker.Item label={itemDisplayName} value={selecteditmes} />
                      {itmes?.data.data && itmes.data.data
                        .filter(item => item.id !== selecteditmes)
                        .map((item) => (
                          <Picker.Item key={item.id} label={item.code} value={item.id} />
                        ))
                      }
                    </Picker>
                  </View>
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    <FontAwesome5 name="star" size={12} color="#FFD700" /> Rating
                  </Text>
                  <Controller
                    control={control}
                    name="star"
                    render={({ field: { onChange, value } }) => (
                      <View style={styles.pickerContainer}>
                        <Picker selectedValue={value} onValueChange={onChange} style={styles.picker}>
                          <Picker.Item label="⭐" value={1} />
                          <Picker.Item label="⭐⭐" value={2} />
                          <Picker.Item label="⭐⭐⭐" value={3} />
                          <Picker.Item label="⭐⭐⭐⭐" value={4} />
                          <Picker.Item label="⭐⭐⭐⭐⭐" value={5} />
                        </Picker>
                      </View>
                    )}
                  />
                </View>

                <View style={styles.switchContainer}>
                  <View style={styles.switchLabel}>
                    <Ionicons name="toggle" size={width * 0.06} color={""} />
                    <Text style={styles.label}>Active Status</Text>
                  </View>
                  <Controller
                    control={control}
                    name="toggle"
                    render={({ field: { value, onChange } }) => (
                      <Switch
                        trackColor={{ false: "#767577", true:"" }}
                        thumbColor={value ? "#4CAF50" : "#f4f3f4"}
                        ios_backgroundColor="#3e3e3e"
                        onValueChange={onChange}
                        value={value}
                      />
                    )}
                  />
                </View>
              </View>
            </Animated.View>

            {/* Images Section */}
            <Animated.View entering={FadeInDown.delay(400)} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="images" size={width * 0.05} color={""} />
                <Text style={styles.sectionTitle}>Product Images</Text>
              </View>

              <View style={styles.card}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Main Image</Text>
                  {data?.data.data.image && !image?.uri ? (
                    <TouchableOpacity onPress={changeimagemain} style={styles.imageWrapper}>
                      <Image 
                        source={{uri: data.data.data.image}} 
                        resizeMode="cover" 
                        style={styles.mainImage} 
                      />
                      <View style={styles.imageOverlay}>
                        <Ionicons name="camera" size={width * 0.08} color="#FFF" />
                        <Text style={styles.imageOverlayText}>Tap to change</Text>
                      </View>
                    </TouchableOpacity>
                  ) : image?.uri ? (
                    <View style={styles.imageWrapper}>
                      <Image 
                        source={{uri: image.uri}} 
                        resizeMode="cover" 
                        style={styles.mainImage} 
                      />
                      <TouchableOpacity 
                        onPress={() => {
                          setimage(undefined)
                          setValue("image", data?.data?.data?.image || "")
                        }} 
                        style={styles.removeImageButton}
                      >
                        <Ionicons name="close-circle" size={width * 0.08} color="#FF6B6B" />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={changeimagemain} style={styles.changeImageButton}>
                        <Ionicons name="camera" size={width * 0.06} color="#FFF" />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>

                <View style={styles.inputGroup}>
                  <View style={styles.galleryHeader}>
                    <Text style={styles.label}>Gallery Images</Text>
                    <TouchableOpacity 
                      onPress={addNewGalleryImage}
                      style={styles.addImageButton}
                      activeOpacity={0.7}
                    >
                      <LinearGradient
                        colors={["",""]}
                        style={styles.addImageGradient}
                      >
                        <Ionicons name="add-circle" size={width * 0.05} color="#FFF" />
                        <Text style={styles.addImageText}>Add Image</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                  
                  {images.length > 0 ? (
                    <FlatList
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      data={images}
                      keyExtractor={(item, index) => `${item.id}-${index}`}
                      renderItem={({ item, index }) => (
                        <View style={styles.galleryItem}>
                          <TouchableOpacity onPress={() => changeimagesofproduct(index)}>
                            <Image
                              source={{ uri: item.currentUrl }}
                              resizeMode="cover"
                              style={styles.galleryImage}
                            />
                            <View style={styles.galleryOverlay}>
                              <Ionicons name="camera" size={width * 0.05} color="#FFF" />
                            </View>
                          </TouchableOpacity>
                          
                          {item.isNew && (
                            <View style={styles.newBadge}>
                              <Text style={styles.newBadgeText}>NEW</Text>
                            </View>
                          )}
                          
                          <TouchableOpacity
                            onPress={() => {
                              if (item.isNew) {
                                removeGalleryImage(index);
                              } else if (item.currentUrl !== item.originalUrl) {
                                setimages((prev) => {
                                  const copy = [...prev];
                                  copy[index] = {...copy[index], currentUrl: copy[index].originalUrl};
                                  return copy;
                                });
                              } else {
                                removeGalleryImage(index);
                              }
                            }}
                            style={styles.removeGalleryButton}
                          >
                            <Ionicons name="close-circle" size={width * 0.06} color="#FF6B6B" />
                          </TouchableOpacity>
                        </View>
                      )}
                      contentContainerStyle={styles.galleryList}
                    />
                  ) : (
                    <View style={styles.emptyGallery}>
                      <Ionicons name="images-outline" size={width * 0.12} color="#CCC" />
                      <Text style={styles.emptyGalleryText}>No gallery images yet</Text>
                      <Text style={styles.emptyGallerySubtext}>Tap "Add Image" to get started</Text>
                    </View>
                  )}
                </View>
              </View>
            </Animated.View>

            {/* Submit Button */}
            <Animated.View entering={FadeInDown.delay(500)} style={styles.submitContainer}>
              <TouchableOpacity
                onPress={handleSubmit((form) => mutation.mutate(form))}
                disabled={mutation.isPending}
                activeOpacity={0.8}
                style={styles.submitButton}
              >
                <LinearGradient
                  colors={['#4CAF50', '#45a049']}
                  style={styles.submitGradient}
                >
                  <Ionicons 
                    name={mutation.isPending ? "hourglass" : "checkmark-circle"} 
                    size={width * 0.06} 
                    color="#FFF" 
                  />
                  <Text style={styles.submitText}>
                    {mutation.isPending ? 'Saving Changes...' : 'Save Changes'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  )
}

export default UpdateProduct

const styles = StyleSheet.create({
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
  scrollContent: {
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
    height: height * 0.055,
    color: '#333',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: height * 0.015,
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.02,
  },
  imageWrapper: {
    position: 'relative',
    borderRadius: width * 0.03,
    overflow: 'hidden',
  },
  mainImage: {
    width: '100%',
    height: height * 0.25,
    borderRadius: width * 0.03,
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageOverlayText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: width * 0.035,
    marginTop: 4,
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#FFF',
    borderRadius: 50,
    padding: 2,
  },
  changeImageButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: "",
    borderRadius: 50,
    padding: 8,
  },
  galleryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.015,
  },
  addImageButton: {
    borderRadius: width * 0.05,
    overflow: 'hidden',
    shadowColor: "",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  addImageGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    gap: width * 0.02,
  },
  addImageText: {
    color: '#FFF',
    fontSize: width * 0.035,
    fontWeight: '700',
  },
  galleryList: {
    paddingVertical: height * 0.01,
  },
  galleryItem: {
    position: 'relative',
    marginRight: width * 0.03,
  },
  galleryImage: {
    width: width * 0.25,
    height: width * 0.25,
    borderRadius: width * 0.03,
  },
  galleryOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: width * 0.03,
  },
  removeGalleryButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    backgroundColor: '#FFF',
    borderRadius: 50,
    padding: 2,
  },
  newBadge: {
    position: 'absolute',
    top: 5,
    left: 5,
    backgroundColor: '#4CAF50',
    paddingHorizontal: width * 0.02,
    paddingVertical: height * 0.003,
    borderRadius: width * 0.02,
  },
  newBadgeText: {
    color: '#FFF',
    fontSize: width * 0.025,
    fontWeight: '900',
  },
  emptyGallery: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: height * 0.05,
    backgroundColor: '#F8F9FA',
    borderRadius: width * 0.03,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  emptyGalleryText: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#666',
    marginTop: height * 0.01,
  },
  emptyGallerySubtext: {
    fontSize: width * 0.032,
    color: '#999',
    marginTop: height * 0.005,
  },
  submitContainer: {
    marginTop: height * 0.03,
    alignItems: 'center',
  },
  submitButton: {
    width: '100%',
    borderRadius: width * 0.05,
    overflow: 'hidden',
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: height * 0.018,
    borderRadius: width * 0.05,
  },
  submitText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: width * 0.045,
    marginLeft: width * 0.02,
  },
})