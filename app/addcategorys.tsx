
import PawLoading from "@/clientComponent/loading";
import { getValueFor } from "@/clientComponent/token";
import { useLanguage } from "@/src/contexts/LanguageContext"; // Import language context
import { useAppTheme } from "@/src/contexts/ThemeContext"; // Import theme context
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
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
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { z } from "zod";

const { width, height } = Dimensions.get("window");

/** -----------------------------
 * Types
 * ----------------------------- */
type ImagePickerResult = {
  uri: string;
  width: number;
  height: number;
  type?: string;
  fileName?: string | null;
  fileSize?: number;
  mimeType?: string;
  base64?: string | null;
};

/** -----------------------------
 * Zod schema
 * ----------------------------- */
const SubCategorySchema = z.object({
  name: z.object({
    ar: z.string().min(1, "Required"),
    en: z.string().min(1, "Required"),
    fr: z.string().min(1, "Required"),
  }),
});

const CategorySchema = z.object({
  name: z.object({
    ar: z.string().min(1, "Required"),
    en: z.string().min(1, "Required"),
    fr: z.string().min(1, "Required"),
  }),
  subCategories: z
    .array(SubCategorySchema)
    .min(1, "At least one subcategory is required"),
});

const TypeSchema = z.object({
  type: z.object({
    ar: z.string().min(1, "Required"),
    en: z.string().min(1, "Required"),
    fr: z.string().min(1, "Required"),
  }),
  image: z
    .object({
      uri: z.string().min(1, "Image is required"),
      width: z.number(),
      height: z.number(),
      type: z.string().optional(),
      fileName: z.string().nullable().optional(),
      fileSize: z.number().optional(),
      mimeType: z.string().optional(),
      base64: z.string().nullable().optional(),
    })
    .nullable()
    .refine((img) => img !== null && img.uri.length > 0, {
      message: "Image is required",
    }),
  categories: z
    .array(CategorySchema)
    .min(1, "At least one category is required"),
});

type FormType = z.infer<typeof TypeSchema>;

type SendData = {
  token: string;
  formData: FormData;
};

type APIResponse = {
  SuccessInformation: string;
  Success: boolean;
  ErrorInformation: string;
  Error: boolean;
};

/** -----------------------------
 * CategoryItem Component
 * ----------------------------- */
const CategoryItem = React.memo(
  ({
    control,
    index,
    removeCategory,
    errors,
    t, // Add translation prop
    theme, // Add theme prop
  }: {
    control: any;
    index: number;
    removeCategory: (i: number) => void;
    errors: any;
    t: any; // Translation object
    theme: any; // Theme object
  }) => {
    const {
      fields: subFields,
      append: appendSub,
      remove: removeSub,
    } = useFieldArray({
      control,
      name: `categories.${index}.subCategories`,
      keyName: "keyId",
    });

    return (
      <View style={[styles.block, { backgroundColor: theme.colors.backgroundCard, borderColor: theme.colors.border }]}>
        <View style={styles.blockHeader}>
          <Text style={[styles.blockTitle, { color: theme.colors.textPrimary }]}>
            {t.addCategory.category} {index + 1}
          </Text>
          <TouchableOpacity
            onPress={() => removeCategory(index)}
            accessibilityLabel={`${t.addCategory.deleteCategory} ${index + 1}`}
            accessibilityHint="Removes this category from the form"
          >
            <Text style={[styles.deleteText, { color: theme.colors.error }]}>
              {t.addCategory.deleteCategory}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Category Names */}
        <Controller
          control={control}
          name={`categories.${index}.name.ar`}
          render={({ field }) => (
            <TextInput
              style={[styles.input, { 
                color: theme.colors.textPrimary, 
                backgroundColor: theme.colors.inputBackground,
                borderColor: theme.colors.inputBorder
              }]}
              placeholder={t.addCategory.categoryNameArabic}
              placeholderTextColor={theme.colors.inputPlaceholder}
              value={field.value}
              onChangeText={field.onChange}
              accessibilityLabel={t.addCategory.categoryNameArabic}
            />
          )}
        />
        {errors?.categories?.[index]?.name?.ar && (
          <Text style={[styles.errText, { color: theme.colors.error }]}>
            {errors.categories[index].name.ar.message || t.addCategory.requiredField}
          </Text>
        )}

        <Controller
          control={control}
          name={`categories.${index}.name.en`}
          render={({ field }) => (
            <TextInput
              style={[styles.input, { 
                color: theme.colors.textPrimary, 
                backgroundColor: theme.colors.inputBackground,
                borderColor: theme.colors.inputBorder
              }]}
              placeholder={t.addCategory.categoryNameEnglish}
              placeholderTextColor={theme.colors.inputPlaceholder}
              value={field.value}
              onChangeText={field.onChange}
              accessibilityLabel={t.addCategory.categoryNameEnglish}
            />
          )}
        />
        {errors?.categories?.[index]?.name?.en && (
          <Text style={[styles.errText, { color: theme.colors.error }]}>
            {errors.categories[index].name.en.message || t.addCategory.requiredField}
          </Text>
        )}

        <Controller
          control={control}
          name={`categories.${index}.name.fr`}
          render={({ field }) => (
            <TextInput
              style={[styles.input, { 
                color: theme.colors.textPrimary, 
                backgroundColor: theme.colors.inputBackground,
                borderColor: theme.colors.inputBorder
              }]}
              placeholder={t.addCategory.categoryNameFrench}
              placeholderTextColor={theme.colors.inputPlaceholder}
              value={field.value}
              onChangeText={field.onChange}
              accessibilityLabel={t.addCategory.categoryNameFrench}
            />
          )}
        />
        {errors?.categories?.[index]?.name?.fr && (
          <Text style={[styles.errText, { color: theme.colors.error }]}>
            {errors.categories[index].name.fr.message || t.addCategory.requiredField}
          </Text>
        )}

        {/* Subcategory validation error */}
        {errors?.categories?.[index]?.subCategories &&
          typeof errors.categories[index].subCategories === "object" &&
          "message" in errors.categories[index].subCategories && (
            <Text style={[styles.errText, { color: theme.colors.error }]}>
              {(errors.categories[index].subCategories as any).message || t.addCategory.atLeastOneSubcategory}
            </Text>
          )}

        {/* Add SubCategory */}
        <TouchableOpacity
          style={[styles.subAddBtn, { backgroundColor: theme.colors.secondary }]}
          onPress={() => appendSub({ name: { ar: "", en: "", fr: "" } })}
          accessibilityLabel={t.addCategory.addSubcategory}
          accessibilityHint="Adds a new subcategory to this category"
        >
          <Text style={[styles.subAddText, { color: theme.colors.textOnPrimary }]}>
            {t.addCategory.addSubcategory}
          </Text>
        </TouchableOpacity>

        {subFields.map((sub, subIndex) => (
          <View 
            key={sub.keyId} 
            style={[styles.subBlock, { 
              backgroundColor: theme.colors.surface, 
              borderColor: theme.colors.borderLight 
            }]}
          >
            <View style={styles.subHeader}>
              <Text style={[styles.subTitle, { color: theme.colors.textPrimary }]}>
                {t.addCategory.subcategory} {subIndex + 1}
              </Text>
              <TouchableOpacity
                onPress={() => removeSub(subIndex)}
                accessibilityLabel={`${t.addCategory.deleteSubcategory} ${subIndex + 1}`}
              >
                <Text style={[styles.deleteText, { color: theme.colors.error }]}>
                  {t.addCategory.deleteSubcategory}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Subcategory Names */}
            <Controller
              control={control}
              name={`categories.${index}.subCategories.${subIndex}.name.ar`}
              render={({ field }) => (
                <TextInput
                  style={[styles.input, { 
                    color: theme.colors.textPrimary, 
                    backgroundColor: theme.colors.inputBackground,
                    borderColor: theme.colors.inputBorder
                  }]}
                  placeholder={t.addCategory.subcategoryNameArabic}
                  placeholderTextColor={theme.colors.inputPlaceholder}
                  value={field.value}
                  onChangeText={field.onChange}
                  accessibilityLabel={t.addCategory.subcategoryNameArabic}
                />
              )}
            />
            {errors?.categories?.[index]?.subCategories?.[subIndex]?.name
              ?.ar && (
              <Text style={[styles.errText, { color: theme.colors.error }]}>
                {
                  errors.categories[index].subCategories[subIndex].name.ar
                    .message || t.addCategory.requiredField
                }
              </Text>
            )}

            <Controller
              control={control}
              name={`categories.${index}.subCategories.${subIndex}.name.en`}
              render={({ field }) => (
                <TextInput
                  style={[styles.input, { 
                    color: theme.colors.textPrimary, 
                    backgroundColor: theme.colors.inputBackground,
                    borderColor: theme.colors.inputBorder
                  }]}
                  placeholder={t.addCategory.subcategoryNameEnglish}
                  placeholderTextColor={theme.colors.inputPlaceholder}
                  value={field.value}
                  onChangeText={field.onChange}
                  accessibilityLabel={t.addCategory.subcategoryNameEnglish}
                />
              )}
            />
            {errors?.categories?.[index]?.subCategories?.[subIndex]?.name
              ?.en && (
              <Text style={[styles.errText, { color: theme.colors.error }]}>
                {
                  errors.categories[index].subCategories[subIndex].name.en
                    .message || t.addCategory.requiredField
                }
              </Text>
            )}

            <Controller
              control={control}
              name={`categories.${index}.subCategories.${subIndex}.name.fr`}
              render={({ field }) => (
                <TextInput
                  style={[styles.input, { 
                    color: theme.colors.textPrimary, 
                    backgroundColor: theme.colors.inputBackground,
                    borderColor: theme.colors.inputBorder
                  }]}
                  placeholder={t.addCategory.subcategoryNameFrench}
                  placeholderTextColor={theme.colors.inputPlaceholder}
                  value={field.value}
                  onChangeText={field.onChange}
                  accessibilityLabel={t.addCategory.subcategoryNameFrench}
                />
              )}
            />
            {errors?.categories?.[index]?.subCategories?.[subIndex]?.name
              ?.fr && (
              <Text style={[styles.errText, { color: theme.colors.error }]}>
                {
                  errors.categories[index].subCategories[subIndex].name.fr
                    .message || t.addCategory.requiredField
                }
              </Text>
            )}
          </View>
        ))}
      </View>
    );
  }
);

CategoryItem.displayName = "CategoryItem";

/** -----------------------------
 * Main Component
 * ----------------------------- */
export default function AddTypeScreen() {
  const [image, setImage] = useState<{ url?: string }>({});
  const { theme } = useAppTheme(); // Get theme from context
  const { t } = useLanguage(); // Get translations from context

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormType>({
    resolver: zodResolver(TypeSchema),
    defaultValues: {
      type: { ar: "", en: "", fr: "" },
      image: { uri: "" } as any,
      categories: [
        {
          name: { ar: "", en: "", fr: "" },
          subCategories: [{ name: { ar: "", en: "", fr: "" } }],
        },
      ],
    },
  });

  const {
    fields: categoryFields,
    append: appendCategory,
    remove: removeCategory,
  } = useFieldArray({
    control,
    name: "categories",
    keyName: "keyId",
  });

  const { mutate, isPending } = useMutation({
    mutationKey: ["addcategorys"],
    mutationFn: async (data: SendData) => {
      return await axios.post<APIResponse>(
        `http://localhost:4000/app/addcategory`,
        data.formData,
        {
          headers: {
            Authorization: `Bearer ${data.token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );
    },
    onSuccess: (res) => {
      if (res.data.Success) {
        reset();
        setImage({});
        Toast.show({
          type: "success",
          text1: "Hayawani",
          text2: res.data.SuccessInformation,
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Hayawani",
          text2: res.data.ErrorInformation,
        });
      }
    },
    onError: (error: any) => {
      console.error("Mutation error:", error);
      Toast.show({
        type: "error",
        text1: "Hayawani",
        text2:
          error.response?.data?.ErrorInformation ||
          error.message ||
          "Something went wrong",
      });
    },
  });

  const pickImage = async () => {
    try {
      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images" as any,
        quality: 0.8,
        allowsEditing: true,
      });

      if (!pickerResult.canceled && pickerResult.assets) {
        setValue("image", pickerResult.assets[0] as any);
        setImage({ url: pickerResult.assets[0].uri });
      }
    } catch (error) {
      Alert.alert("Error", t.addCategory.imageRequired);
    }
  };

  const onSubmit = async (data: FormType) => {
    try {
      const tokenResult = await getValueFor("thetoken");
      if (tokenResult?.succes && tokenResult.payload?.token) {
        const formData = new FormData();
        const picked = getValues("image");

        // Append image
        if (picked?.uri) {
          formData.append("image", {
            uri: picked.uri,
            type: picked.mimeType || "image/jpeg",
            name: picked.fileName || `image-${Date.now()}.jpg`,
          } as any);
        }
        // Append data as JSON string
        formData.append(
          "data",
          JSON.stringify({
            categories: data.categories.map((c) => ({
              name: c.name,
              subCategories: c.subCategories.map((s) => ({ name: s.name })),
            })),
            type: { name: data.type },
          })
        );

        mutate({
          token: tokenResult.payload.token,
          formData: formData,
        });
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to save");
    }
  };

  const isLoading = isPending || isSubmitting;
  isLoading && <PawLoading />
  return (
    <LinearGradient
      colors={theme.gradientColors}
      style={styles.gradient}
    >
    <SafeAreaView edges={["bottom", "top"]} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.container}>
          <Text style={[styles.title, { color: theme.colors.textOnPrimary }]}>
            {t.addCategory.title}
          </Text>

          {/* Type Fields */}
          <Text style={[styles.label, { color: theme.colors.textOnPrimary }]}>
            {t.addCategory.typeArabic}
          </Text>
          <Controller
            control={control}
            name="type.ar"
            render={({ field }) => (
              <TextInput
                style={[styles.input, { 
                  color: theme.colors.textOnPrimary, 
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderColor: theme.colors.borderLight
                }]}
                placeholder={t.addCategory.typeArabic}
                placeholderTextColor={theme.colors.inputPlaceholder}
                value={field.value}
                onChangeText={field.onChange}
                editable={!isLoading}
              />
            )}
          />
          {errors?.type?.ar && (
            <Text style={[styles.errText, { color: theme.colors.error }]}>
              {errors.type.ar.message || t.addCategory.requiredField}
            </Text>
          )}

          <Text style={[styles.label, { color: theme.colors.textOnPrimary }]}>
            {t.addCategory.typeEnglish}
          </Text>
          <Controller
            control={control}
            name="type.en"
            render={({ field }) => (
              <TextInput
                style={[styles.input, { 
                  color: theme.colors.textOnPrimary, 
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderColor: theme.colors.borderLight
                }]}
                placeholder={t.addCategory.typeEnglish}
                placeholderTextColor={theme.colors.inputPlaceholder}
                value={field.value}
                onChangeText={field.onChange}
                editable={!isLoading}
              />
            )}
          />
          {errors?.type?.en && (
            <Text style={[styles.errText, { color: theme.colors.error }]}>
              {errors.type.en.message || t.addCategory.requiredField}
            </Text>
          )}

          <Text style={[styles.label, { color: theme.colors.textOnPrimary }]}>
            {t.addCategory.typeFrench}
          </Text>
          <Controller
            control={control}
            name="type.fr"
            render={({ field }) => (
              <TextInput
                style={[styles.input, { 
                  color: theme.colors.textOnPrimary, 
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderColor: theme.colors.borderLight
                }]}
                placeholder={t.addCategory.typeFrench}
                placeholderTextColor={theme.colors.inputPlaceholder}
                value={field.value}
                onChangeText={field.onChange}
                editable={!isLoading}
              />
            )}
          />
          {errors?.type?.fr && (
            <Text style={[styles.errText, { color: theme.colors.error }]}>
              {errors.type.fr.message || t.addCategory.requiredField}
            </Text>
          )}

          {/* Main Image */}
          <View style={styles.fieldContainer}>
            <Text style={[styles.label, { 
              marginBottom: width * 0.02, 
              color: theme.colors.textOnPrimary 
            }]}>
              {t.addCategory.selectImage}
            </Text>
            <TouchableOpacity
              onPress={pickImage}
              style={[styles.imageButton, 
                errors.image && styles.inputError,
                { 
                  backgroundColor: theme.colors.surface, 
                  borderColor: theme.colors.border 
                }
              ]}
              disabled={isLoading}
              accessibilityLabel={t.addCategory.selectImage}
              accessibilityHint="Opens image picker to select a type image"
            >
              <Text style={[styles.imageButtonText, { color: theme.colors.primary }]}>
                {t.addCategory.selectImagePlaceholder}
              </Text>
            </TouchableOpacity>
            {errors.image && (
              <Text style={[styles.errorText, { color: theme.colors.error }]}>
                {typeof errors.image === "object" && "message" in errors.image
                  ? (errors.image as any).message
                  : t.addCategory.imageRequired}
              </Text>
            )}
          </View>

          {image.url && (
            <View style={styles.imagePreviewContainer}>
              <Image
                source={{ uri: image.url }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
              <TouchableOpacity
                style={styles.removeImageButton}
                onPress={() => {
                  setImage({});
                  setValue("image", undefined as any);
                }}
                disabled={isLoading}
                accessibilityLabel="Remove image"
              >
                <Text style={styles.removeImageText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Category validation error */}
          {errors?.categories && "message" in errors.categories && (
            <Text style={[styles.errText, { color: theme.colors.error }]}>
              {(errors.categories as any).message || t.addCategory.atLeastOneCategory}
            </Text>
          )}

          {/* Add Category Button */}
          <TouchableOpacity
            style={[styles.addBtn, 
              isLoading && styles.disabledBtn,
              { backgroundColor: theme.colors.success }
            ]}
            onPress={() =>
              appendCategory({
                name: { ar: "", en: "", fr: "" },
                subCategories: [{ name: { ar: "", en: "", fr: "" } }],
              })
            }
            disabled={isLoading}
            accessibilityLabel={t.addCategory.addCategory}
            accessibilityHint="Adds a new category to the form"
          >
            <Text style={[styles.addBtnText, { color: theme.colors.textOnPrimary }]}>
              {t.addCategory.addCategory}
            </Text>
          </TouchableOpacity>

          {/* Render Categories */}
          {categoryFields.map((cat, idx) => (
            <CategoryItem
              key={cat.keyId}
              control={control}
              index={idx}
              removeCategory={removeCategory}
              errors={errors}
              t={t}
              theme={theme}
            />
          ))}

          <TouchableOpacity
            disabled={isLoading}
            style={[styles.saveBtn, 
              isLoading && styles.disabledBtn,
              { backgroundColor: theme.colors.buttonPrimary }
            ]}
            onPress={handleSubmit(onSubmit)}
            accessibilityLabel="Submit form"
            accessibilityHint="Saves and submits the form data"
          >
            <Text style={[styles.saveText, { color: theme.colors.buttonPrimaryText }]}>
              {isLoading ? t.addCategory.submitting : t.addCategory.submit}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
    </LinearGradient>
  );
}

/** -----------------------------
 * Styles
 * ----------------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: width * 0.02,
  },
  gradient: {
    flex: 1,
  },
  title: {
    fontSize: width * 0.05,
    color: "#FFFFFF",
    fontWeight: "700",
    textAlign: "center",
    marginBottom: height * 0.02,
  },
  label: {
    marginTop: width * 0.04,
    fontSize: width * 0.05,
    color: "#FFFFFF",
  },
  input: {
    borderWidth: width * 0.005,
    borderColor: "#E0E0E0",
    borderRadius: width * 0.01,
    padding: width * 0.03,
    marginTop: height * 0.01,
    color: "#FFFFFF",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  addBtn: {
    marginTop: height * 0.02,
    backgroundColor: "#4CAF50",
    padding: width * 0.03,
    borderRadius: width * 0.03,
    alignItems: "center",
  },
  addBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: width * 0.04,
  },
  block: {
    marginTop: height * 0.02,
    padding: width * 0.03,
    borderRadius: 8,
    borderWidth: width * 0.01,
    borderColor: "#DDD",
    backgroundColor: "#FAFAFA",
  },
  blockHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: height * 0.01,
  },
  blockTitle: {
    fontWeight: "700",
    fontSize: width * 0.04,
  },
  deleteText: {
    color: "#E53935",
    fontWeight: "700",
    fontSize: width * 0.035,
  },
  subAddBtn: {
    marginTop: width * 0.035,
    backgroundColor: "#FFC107",
    padding: width * 0.035,
    borderRadius: width * 0.035,
    alignItems: "center",
  },
  subAddText: {
    fontWeight: "700",
    fontSize: width * 0.035,
  },
  subBlock: {
    marginTop: height * 0.02,
    padding: width * 0.02,
    borderRadius: width * 0.02,
    borderWidth: width * 0.01,
    borderColor: "#EEE",
    backgroundColor: "#FFF",
  },
  subHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: height * 0.01,
  },
  subTitle: {
    fontWeight: "700",
    fontSize: width * 0.035,
  },
  saveBtn: {
    marginTop: height * 0.02,
    backgroundColor: "#2196F3",
    padding: width * 0.03,
    borderRadius: height * 0.01,
    alignItems: "center",
    marginBottom: height * 0.025,
  },
  saveText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: width * 0.035,
  },
  errText: {
    color: "#FF6B6B",
    fontSize: width * 0.03,
    marginTop: height * 0.005,
  },
  imageButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 15,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    alignItems: "center",
    minHeight: 50,
    justifyContent: "center",
  },
  imageButtonText: {
    fontSize: Math.min(width * 0.04, 16),
    color: "#666",
    fontWeight: "500",
  },
  imagePreviewContainer: {
    position: "relative",
    width: width * 0.3,
    height: height * 0.15,
    marginTop: height * 0.01,
    marginBottom: height * 0.01,
    borderRadius: 8,
    overflow: "hidden",
  },
  imagePreview: {
    width: "100%",
    height: "100%",
  },
  removeImageButton: {
    position: "absolute",
    top: 5,
    right: 5,
    backgroundColor: "rgba(255, 0, 0, 0.8)",
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  removeImageText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  errorText: {
    color: "#FF6B6B",
    fontSize: Math.min(width * 0.035, 14),
    marginTop: 4,
  },
  fieldContainer: {
    marginTop: height * 0.02,
  },
  inputError: {
    borderColor: "#ff4444",
    borderWidth: 2,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
});