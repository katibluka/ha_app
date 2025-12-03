
import { getValueFor } from "@/clientComponent/token";
import { useContextApp } from "@/src/contexts/AppContext";
import { useLanguage } from "@/src/contexts/LanguageContext";
import { useAppTheme } from "@/src/contexts/ThemeContext";
import { userService } from "@/src/services/api/userService";
import { Entypo, Ionicons } from '@expo/vector-icons';
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import z from "zod";

const { width, height } = Dimensions.get("window");

// Validation Schema - Updated to match backend expectations
const productSchema = z.object({
  firstname: z.string().min(2, "First name must be at least 2 characters"),
  secondname: z.string().min(2, "Second name must be at least 2 characters"),
  phonenumber: z.string()
    .nonempty("Phone number is required")
    .regex(/^(0|\+213)[567]\d{8}$/, "Phone number must be valid Algeria format (05XXXXXXXX or +2135XXXXXXXX)"),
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
      message: 'Profile image is required'
    }),
});

type InfoFormData = z.infer<typeof productSchema>;

type Updateprofiledata = {
  data?: FormData,
  token: string,
}

export default function ProfileScreen() {
  const queryClient = useQueryClient();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors, gradientColors } = theme;
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  let  {UserInformation} = useContextApp()
  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InfoFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {  
      firstname: UserInformation.UserInformation.firstname!,
      secondname: UserInformation.UserInformation.secendname!,
      image: null,
      phonenumber: UserInformation.UserInformation.phone!
    },
  });

  // Image Picker
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      setValue("image", {
        uri: result.assets?.[0]?.uri,
        width: result.assets?.[0]?.width,
        height: result.assets?.[0]?.height,
        type: result.assets?.[0]?.type,
        fileName: result.assets?.[0]?.fileName || null,
        fileSize: result.assets?.[0]?.fileSize,
        mimeType: result.assets?.[0]?.mimeType,
        base64: result.assets?.[0]?.base64 || null
      }, { shouldValidate: true });
    }
  };

  const { mutate: mutateupdateprofile, isPending } = useMutation({
    mutationKey: ["updateprofileofuser"],
    mutationFn: async (data: Updateprofiledata) => {
      return userService.updateProfile(data.data || {} as unknown as FormData);
    },
    onSuccess: (res) => {
      if (res.data.success) {
        Toast.show({
          type: "success",
          text1: "Success!",
          text2: res.data.SuccessInformation,
        });
        handleReset();
        queryClient.invalidateQueries({ queryKey: ['getinfo'] })
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: res.data.ErrorInformation,
        });
      }
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Error",
        text2: error?.response?.data?.ErrorInformation || "Failed to update profile",
      });
    }
  });

  // Format phone number to remove +213 if present (for backend compatibility)
  const formatPhoneForBackend = (phone: string): string => {
    // If phone starts with +213, replace with 0
    if (phone.startsWith('+213')) {
      return '0' + phone.substring(4);
    }
    return phone;
  };

  // Submit Function
  const submitFun = async (data: InfoFormData) => {
    try {
      const resutlsoftoken = await getValueFor("thetoken");
      
      if (resutlsoftoken?.payload?.token && resutlsoftoken.succes) {
        const formData = new FormData();
        const picked = getValues("image");
        
        // Append image
        if (picked?.uri) {
          formData.append("image", {
            uri: picked.uri,
            type: picked.mimeType || "image/jpeg",
            name: picked.fileName || `profile-${Date.now()}.jpg`,
          } as any);
        }
        
        formData.append('firstname', data.firstname);
        formData.append('secondname', data.secondname);
        // Format phone number for backend (remove +213 if present)
        formData.append('phonenumber', formatPhoneForBackend(data.phonenumber));
        
        const productdata: Updateprofiledata = {
          data: formData,
          token: resutlsoftoken.payload.token!
        };
        
        mutateupdateprofile(productdata);
      } else {
        Alert.alert('Error', 'Authentication token not found');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleReset = () => {
    reset();
    setImageUri(null);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["top", "bottom"]}>
      <LinearGradient
        colors={gradientColors}
        style={styles.gradient}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView 
            contentContainerStyle={styles.container}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.headerTitle, { color: colors.textOnPrimary }]}>{t.profileEdit.headerTitle || "Edit Profile"}</Text>
              <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{t.profileEdit.headerSubtitle || "Update your information"}</Text>
            </View>

            {/* Profile Image Section */}
            <View style={styles.imageSection}>
              <TouchableOpacity 
                onPress={pickImage}
                style={styles.imageContainer}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={gradientColors}
                  style={styles.imageBorder}
                  start={{ x: 1, y: 1 }}
                  end={{ x: 1, y: 0 }}
                >
                  <View style={[styles.imageInner, { backgroundColor: colors.backgroundSecondary }]}>
                    {
                      UserInformation.UserInformation.image && !imageUri  ? (
                        <Image 
                          source={
                                 { uri:UserInformation.UserInformation.image } } 
                            style={styles.profileImage} 
                          />
                      )  :  imageUri  && UserInformation.UserInformation.image ?   (
                        <Image 
                          source={
                               { uri:UserInformation.UserInformation.image } } 
                          style={styles.profileImage} 
                        />
                      )  : null
                    }
                  </View>
                </LinearGradient>
                <View style={styles.cameraIconContainer}>
                  <LinearGradient
                    colors={gradientColors}
                    style={[styles.cameraIconGradient, { borderColor: colors.backgroundSecondary }]}
                  >
                    <Ionicons name="camera" size={20} color={colors.textOnPrimary} />
                  </LinearGradient>
                </View>
              </TouchableOpacity>
              <Text style={[styles.changePhotoText, { color: colors.textSecondary }]}>{t.profileEdit.changePhoto || "Tap to change photo"}</Text>
              {errors.image && (<Text style={styles.errorText}>{errors.image.message}</Text>)}
              {errors.image && (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle" size={16} color={colors.error} />
                  <Text style={{ ...styles.errorText, color: colors.error }}>{errors.image.message}</Text>
                </View>
              )}
            </View>

            {/* Form Container */}
            <View style={styles.formContainer}>
              
              {/* First Name */}
              <View style={styles.inputGroup}>
                <View style={styles.labelContainer}>
                  <Ionicons name="person" size={18} color={colors.primary} />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>{t.profileEdit.firstName || "First Name"}</Text>
                </View>
                <Controller
                  control={control}
                  name="firstname"
                  render={({ field: { value, onChange } }) => (
                    <View style={[
                      styles.inputWrapper,
                      { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder },
                      focusedField === 'firstname' && { borderColor: colors.primary, backgroundColor: colors.backgroundSecondary }
                    ]}>
                      <Ionicons name="person-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                      <TextInput 
                        style={[styles.input, { color: colors.textPrimary }]} 
                        placeholder={t.profileEdit.firstNamePlaceholder || "Enter your first name"} 
                        placeholderTextColor={colors.textSecondary}
                        value={value} 
                        onChangeText={onChange}
                        onFocus={() => setFocusedField('firstname')}
                        onBlur={() => setFocusedField(null)}
                      />
                    </View>
                  )}
                />
                {errors.firstname && (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={16} color={colors.error} />
                    <Text style={{ ...styles.errorText, color: colors.error }}>{errors.firstname.message}</Text>
                  </View>
                )}
              </View>

              {/* Second Name */}
              <View style={styles.inputGroup}>
                <View style={styles.labelContainer}>
                  <Ionicons name="person" size={18} color={colors.primary} />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>{t.profileEdit.secondName || "Second Name"}</Text>
                </View>
                <Controller
                  control={control}
                  name="secondname"
                  render={({ field: { value, onChange } }) => (
                    <View style={[
                      styles.inputWrapper,
                      { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder },
                      focusedField === 'secondname' && { borderColor: colors.primary, backgroundColor: colors.backgroundSecondary }
                    ]}>
                      <Ionicons name="person-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                      <TextInput 
                        style={[styles.input, { color: colors.textPrimary }]} 
                        placeholder={t.profileEdit.secondNamePlaceholder || "Enter your second name"} 
                        placeholderTextColor={colors.textSecondary}
                        value={value} 
                        onChangeText={onChange}
                        onFocus={() => setFocusedField('secondname')}
                        onBlur={() => setFocusedField(null)}
                      />
                    </View>
                  )}
                />
                {errors.secondname && (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={16} color={colors.error} />
                    <Text style={{ ...styles.errorText, color: colors.error }}>{errors.secondname.message}</Text>
                  </View>
                )}
              </View>

              {/* Phone Number */}
              <View style={styles.inputGroup}>
                <View style={styles.labelContainer}>
                  <Ionicons name="call" size={18} color={colors.primary} />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>{t.profileEdit.phoneNumber || "Phone Number"}</Text>
                </View>
                <Controller
                  control={control}
                  name="phonenumber"
                  render={({ field: { value, onChange } }) => (
                    <View style={[
                      styles.inputWrapper,
                      { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder },
                      focusedField === "phonenumber" && { borderColor: colors.primary, backgroundColor: colors.backgroundSecondary }
                    ]}>
                      <Ionicons name="call-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                      <TextInput 
                        style={[styles.input, { color: colors.textPrimary }]} 
                        placeholder={t.profileEdit.phoneNumberPlaceholder || "05XXXXXXXX or +2135XXXXXXXX"} 
                        placeholderTextColor={colors.textSecondary}
                        value={value} 
                        onChangeText={onChange}
                        keyboardType="phone-pad"
                        onFocus={() => setFocusedField("phonenumber")}
                        onBlur={() => setFocusedField(null)}
                      />
                    </View>
                  )}
                />
                {errors.phonenumber && (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={16} color={colors.error} />
                    <Text style={{ ...styles.errorText, color: colors.error }}>{errors.phonenumber.message}</Text>
                  </View>
                )}
              </View>
              <View style={styles.inputGroup}>
                <View style={styles.labelContainer}>
                  <Ionicons name="call" size={18} color={colors.primary} />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>{t.profileEdit.email || "Email"}</Text>
                </View>
                <View style={[styles.inputWrapper, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
                      <Entypo name="email" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                      <TextInput 
                        style={[styles.input, { color: colors.textPrimary }]} 
                        placeholder={t.profileEdit.emailPlaceholder || "Email"} 
                        placeholderTextColor={colors.textSecondary}
                        value={UserInformation.UserInformation.email!} 
                        editable={false}
                        keyboardType="phone-pad"
                        onFocus={() => setFocusedField("phonenumber")}
                        onBlur={() => setFocusedField(null)}
                      />
                    </View>
              </View>

              {/* Submit Button */}
              <TouchableOpacity 
                style={styles.buttonWrapper} 
                onPress={handleSubmit(submitFun)}
                activeOpacity={0.8}
                disabled={isSubmitting || isPending}
              >
                <LinearGradient
                  colors={isSubmitting || isPending ? [colors.divider, colors.divider] : gradientColors}
                  style={styles.button}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {isSubmitting || isPending ? (
                    <Text style={[styles.buttonText, { color: colors.textOnPrimary }]}>{t.profileEdit.updating || "Updating..."}</Text>
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="checkmark-circle" size={24} color={colors.textOnPrimary} />
                      <Text style={[styles.buttonText, { color: colors.textOnPrimary }]}>{t.profileEdit.updateProfile || "Update Profile"}</Text>
                    </View>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  container: {
    paddingHorizontal: width * 0.05,
    paddingBottom: height * 0.03,
  },
  header: {
    marginTop: height * 0.02,
    marginBottom: height * 0.03,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    marginBottom: height * 0.005,
  },
  headerSubtitle: {
    fontSize: width * 0.04,
  },
  imageSection: {
    alignItems: 'center',
    marginBottom: height * 0.04,
  },
  imageContainer: {
    position: 'relative',
  },
  imageBorder: {
    width: width * 0.42,
    height: width * 0.42,
    borderRadius: width * 0.21,
    padding: 4,
  },
  imageInner: {
    width: '100%',
    height: '100%',
    borderRadius: width * 0.21,
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  cameraIconContainer: {
    position: 'absolute',
    bottom: 5,
    right: 5,
  },
  cameraIconGradient: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
  },
  changePhotoText: {
    marginTop: height * 0.015,
    fontSize: width * 0.035,
  },
  formContainer: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: height * 0.025,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.01,
  },
  label: {
    fontSize: width * 0.04,
    fontWeight: '600',
    marginLeft: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: width * 0.04,
    borderWidth: width * 0.002,
    paddingHorizontal: width * 0.03,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: width * 0.04,
    paddingVertical: 15,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  errorText: {
    fontSize: width * 0.032,
    marginLeft: 4,
  },
  buttonWrapper: {
    marginTop: height * 0.02,
    borderRadius: 12,
    overflow: 'hidden',
  },
  button: {
    flexDirection: 'row',
    paddingVertical: height * 0.018,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
