import PawLoading from "@/clientComponent/loading";
import { getValueFor } from "@/clientComponent/token";
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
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
  View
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

export type Item = {
  item_id: number;
  item_code: string;
  item_name_i18n: Record<string, string>;
  items_is_active?: boolean;
};

export type Group = {
  group_id: number;
  group_code: string;
  group_name_i18n: Record<string, string>;
  group_is_active?: boolean;
  items: Item[];
};

export type Animal = {
  animal_id: number;
  animal_code: string;
  animal_name_i18n: Record<string, string>;
  animal_image?: string | null;
  groups: Group[];
};

/** -----------------------------
 * Zod schema
 * ----------------------------- */
const SubCategorySchema = z.object({
  id: z.number().optional(),
  name: z.object({
    ar: z.string().min(1, "Required"),
    en: z.string().min(1, "Required"),
    fr: z.string().min(1, "Required"),
  }),
});

const CategorySchema = z.object({
  id: z.number().optional(),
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
  category_id: z.number().min(1, "Category ID must be numeric"),
  type: z.object({
    ar: z.string().min(1, "Required"),
    en: z.string().min(1, "Required"),
    fr: z.string().min(1, "Required"),
  }),
  image: z
    .union([
      z.object({
        uri: z.string().min(1),
        width: z.number(),
        height: z.number(),
        type: z.string().optional(),
        fileName: z.string().nullable().optional(),
        fileSize: z.number().optional(),
        mimeType: z.string().optional(),
        base64: z.string().nullable().optional(),
      }),
      z.string().url(),
    ])
    .nullable()
    .optional(),
  categories: z
    .array(CategorySchema)
    .min(1, "At least one category is required"),
});

type FormType = z.infer<typeof TypeSchema>;

type SendData = {
  token: string;
  formData: FormData;
  categoryId: string;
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
  }: {
    control: any;
    index: number;
    removeCategory: (i: number) => void;
    errors: any;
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
      <View style={styles.block}>
        <View style={styles.blockHeader}>
          <Text style={styles.blockTitle}>Category {index + 1}</Text>
          <TouchableOpacity
            onPress={() => removeCategory(index)}
            accessibilityLabel={`Delete category ${index + 1}`}
          >
            <Text style={styles.deleteText}>Delete</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.fieldLabel}>Arabic</Text>
        <Controller
          control={control}
          name={`categories.${index}.name.ar`}
          render={({ field }) => (
            <TextInput
              style={[styles.input, { color: "black" }]}
              placeholder="Category name (Arabic)"
              placeholderTextColor="#999"
              value={field.value}
              onChangeText={field.onChange}
            />
          )}
        />
        {errors?.categories?.[index]?.name?.ar && (
          <Text style={styles.errText}>
            {errors.categories[index].name.ar.message}
          </Text>
        )}

        <Text style={styles.fieldLabel}>English</Text>
        <Controller
          control={control}
          name={`categories.${index}.name.en`}
          render={({ field }) => (
            <TextInput
              style={[styles.input, { color: "black" }]}
              placeholder="Category name (English)"
              placeholderTextColor="#999"
              value={field.value}
              onChangeText={field.onChange}
            />
          )}
        />
        {errors?.categories?.[index]?.name?.en && (
          <Text style={styles.errText}>
            {errors.categories[index].name.en.message}
          </Text>
        )}

        <Text style={styles.fieldLabel}>French</Text>
        <Controller
          control={control}
          name={`categories.${index}.name.fr`}
          render={({ field }) => (
            <TextInput
              style={[styles.input, { color: "black" }]}
              placeholder="Category name (French)"
              placeholderTextColor="#999"
              value={field.value}
              onChangeText={field.onChange}
            />
          )}
        />
        {errors?.categories?.[index]?.name?.fr && (
          <Text style={styles.errText}>
            {errors.categories[index].name.fr.message}
          </Text>
        )}

        {errors?.categories?.[index]?.subCategories &&
          typeof errors.categories[index].subCategories === "object" &&
          "message" in errors.categories[index].subCategories && (
            <Text style={styles.errText}>
              {(errors.categories[index].subCategories as any).message}
            </Text>
          )}

        <TouchableOpacity
          style={styles.subAddBtn}
          onPress={() => appendSub({ name: { ar: "", en: "", fr: "" } })}
        >
          <Text style={styles.subAddText}>+ Add Subcategory</Text>
        </TouchableOpacity>

        {subFields.map((sub, subIndex) => (
          <View key={sub.keyId} style={styles.subBlock}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle}>Subcategory {subIndex + 1}</Text>
              <TouchableOpacity onPress={() => removeSub(subIndex)}>
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Arabic</Text>
            <Controller
              control={control}
              name={`categories.${index}.subCategories.${subIndex}.name.ar`}
              render={({ field }) => (
                <TextInput
                  style={[styles.input, { color: "black" }]}
                  placeholder="Subcategory name (Arabic)"
                  placeholderTextColor="#999"
                  value={field.value}
                  onChangeText={field.onChange}
                />
              )}
            />
            {errors?.categories?.[index]?.subCategories?.[subIndex]?.name
              ?.ar && (
              <Text style={styles.errText}>
                {
                  errors.categories[index].subCategories[subIndex].name.ar
                    .message
                }
              </Text>
            )}

            <Text style={styles.fieldLabel}>English</Text>
            <Controller
              control={control}
              name={`categories.${index}.subCategories.${subIndex}.name.en`}
              render={({ field }) => (
                <TextInput
                  style={[styles.input, { color: "black" }]}
                  placeholder="Subcategory name (English)"
                  placeholderTextColor="#999"
                  value={field.value}
                  onChangeText={field.onChange}
                />
              )}
            />
            {errors?.categories?.[index]?.subCategories?.[subIndex]?.name
              ?.en && (
              <Text style={styles.errText}>
                {
                  errors.categories[index].subCategories[subIndex].name.en
                    .message
                }
              </Text>
            )}

            <Text style={styles.fieldLabel}>French</Text>
            <Controller
              control={control}
              name={`categories.${index}.subCategories.${subIndex}.name.fr`}
              render={({ field }) => (
                <TextInput
                  style={[styles.input, { color: "black" }]}
                  placeholder="Subcategory name (French)"
                  placeholderTextColor="#999"
                  value={field.value}
                  onChangeText={field.onChange}
                />
              )}
            />
            {errors?.categories?.[index]?.subCategories?.[subIndex]?.name
              ?.fr && (
              <Text style={styles.errText}>
                {
                  errors.categories[index].subCategories[subIndex].name.fr
                    .message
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
export default function UpdateCategoryScreen() {
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const { theme } = useAppTheme()
  const { colors, gradientColors } = theme
  const [image, setImage] = useState<{ url?: string }>({});
  const [imageChanged, setImageChanged] = useState(false);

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
      image: null,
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

  // Fetch existing category data
  const { data: categoryData, isLoading: isFetchingData } = useQuery({
    queryKey: ["category", categoryId],
    queryFn: async () => {
      const token = await getValueFor("thetoken");
      if (!token?.succes || !token.payload?.token) {
        throw new Error("No token found");
      }

      const response = await axios.get<{ data: Animal }>(
        `http://localhost:4000/app/Getdeatailsofcategory`,
        {
          params: {
            categoryId,
          },
          headers: {
            Authorization: `Bearer ${token.payload.token}`,
          },
        }
      );
      return response.data.data;
    },
    enabled: !!categoryId,
  });

  // Populate form when data is fetched
  useEffect(() => {
    if (categoryData) {
      // Map the API response to form structure
      const formData = {
        category_id: categoryData.animal_id,
        type: {
          ar: categoryData.animal_name_i18n?.ar || "",
          en: categoryData.animal_name_i18n?.en || "",
          fr: categoryData.animal_name_i18n?.fr || "",
        },
        image: categoryData.animal_image || null,
        categories: categoryData.groups.map((group) => ({
          id: group.group_id,
          name: {
            ar: group.group_name_i18n?.ar || "",
            en: group.group_name_i18n?.en || "",
            fr: group.group_name_i18n?.fr || "",
          },
          subCategories: group.items.map((item) => ({
            id: item.item_id,
            name: {
              ar: item.item_name_i18n?.ar || "",
              en: item.item_name_i18n?.en || "",
              fr: item.item_name_i18n?.fr || "",
            },
          })),
        })),
      };
      reset(formData);
      setImage({ url: categoryData.animal_image || undefined });
    }
  }, [categoryData, reset]);

  const { mutate, isPending } = useMutation({
    mutationKey: ["updateCategory", categoryId],
    mutationFn: async (data: SendData) => {
      return await axios.put<APIResponse>(
        `http://localhost:4000/app/updatecategory/${data.categoryId}`,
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
        setImageChanged(true);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const onSubmit = async (data: FormType) => {
    try {
      const tokenResult = await getValueFor("thetoken");
      if (tokenResult?.succes && tokenResult.payload?.token) {
        const formData = new FormData();
        const picked = getValues("image");

        // Only append image if it was changed
        if (
          imageChanged &&
          picked &&
          typeof picked === "object" &&
          "uri" in picked
        ) {
          const uriParts = picked.uri.split(".");
          const fileType = uriParts[uriParts.length - 1];

          formData.append("image", {
            uri: picked.uri,
            name: picked.fileName || `photo.${fileType}`,
            type: picked.mimeType || `image/${fileType}`,
          } as any);
        }

        const jsonData = {
          category_id: data.category_id,
          name: { name: data.type },
          groups: data.categories.map((c) => ({
            id: c.id,
            name: c.name,
            items: c.subCategories.map((s) => ({
              id: s.id,
              name: s.name,
            })),
          })),
        };

        formData.append("data", JSON.stringify(jsonData));

        // Removed console.log for production

        mutate({
          token: tokenResult.payload.token,
          formData: formData,
          categoryId: categoryId || "",
        });
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to update");
    }
  };

  const isLoading = isPending || isSubmitting || isFetchingData;

  if (isLoading) {
    return <PawLoading />;
  }

  return (
    <LinearGradient
      colors={gradientColors}
      style={{ flex: 1 }}
    >
      <SafeAreaView edges={["bottom", "top"]} style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
          style={{ flex: 1 }}
        >
          <ScrollView style={styles.scrollContainer}>
            <View style={styles.header}>
              <Text style={styles.title}>Update Category</Text>
            </View>

            {/* Type Fields */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Type Information</Text>

              <Text style={styles.label}>Type (Arabic)</Text>
              <Controller
                control={control}
                name="type.ar"
                render={({ field }) => (
                  <TextInput
                    style={styles.input}
                    placeholder="Type name (Arabic)"
                    placeholderTextColor="#999"
                    value={field.value}
                    onChangeText={field.onChange}
                    editable={!isLoading}
                  />
                )}
              />
              {errors?.type?.ar && (
                <Text style={styles.errText}>{errors.type.ar.message}</Text>
              )}

              <Text style={styles.label}>Type (English)</Text>
              <Controller
                control={control}
                name="type.en"
                render={({ field }) => (
                  <TextInput
                    style={styles.input}
                    placeholder="Type name (English)"
                    placeholderTextColor="#999"
                    value={field.value}
                    onChangeText={field.onChange}
                    editable={!isLoading}
                  />
                )}
              />
              {errors?.type?.en && (
                <Text style={styles.errText}>{errors.type.en.message}</Text>
              )}

              <Text style={styles.label}>Type (French)</Text>
              <Controller
                control={control}
                name="type.fr"
                render={({ field }) => (
                  <TextInput
                    style={styles.input}
                    placeholder="Type name (French)"
                    placeholderTextColor="#999"
                    value={field.value}
                    onChangeText={field.onChange}
                    editable={!isLoading}
                  />
                )}
              />
              {errors?.type?.fr && (
                <Text style={styles.errText}>{errors.type.fr.message}</Text>
              )}
            </View>

            {/* Image Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Type Image</Text>
              <TouchableOpacity
                onPress={pickImage}
                style={styles.imageButton}
                disabled={isLoading}
              >
                <Text style={styles.imageButtonText}>📷 Change Image</Text>
              </TouchableOpacity>

              {image.url && (
                <View style={styles.imagePreviewContainer}>
                  <Image
                    source={{ uri: image.url }}
                    style={styles.imagePreview}
                    resizeMode="cover"
                  />
                  {imageChanged && (
                    <TouchableOpacity onPress={() => {
                      setImageChanged(false)
                      setValue("image", "")
                      setImage({ url: "" })
                    }} style={[styles.imageChangedBadge, { backgroundColor: "red" }]}>
                      <Text style={styles.imageChangedText}>Delete</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>

            {/* Categories Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Categories</Text>
                <TouchableOpacity
                  style={[styles.addBtn, isLoading && styles.disabledBtn]}
                  onPress={() =>
                    appendCategory({
                      name: { ar: "", en: "", fr: "" },
                      subCategories: [{ name: { ar: "", en: "", fr: "" } }],
                    })
                  }
                  disabled={isLoading}
                >
                  <Text style={styles.addBtnText}>+ Add Category</Text>
                </TouchableOpacity>
              </View>

              {errors?.categories && "message" in errors.categories && (
                <Text style={styles.errText}>
                  {(errors.categories as any).message}
                </Text>
              )}

              {categoryFields.map((cat, idx) => (
                <CategoryItem
                  key={cat.keyId}
                  control={control}
                  index={idx}
                  removeCategory={removeCategory}
                  errors={errors}
                />
              ))}
            </View>

            <TouchableOpacity
              disabled={isLoading}
              style={[styles.saveBtn, isLoading && styles.disabledBtn]}
              onPress={handleSubmit(onSubmit)}
            >
              <LinearGradient
                colors={["#4CAF50", "#45a049"]}
                style={styles.saveGradient}
              >
                <Text style={styles.saveText}>
                  {isLoading ? "Updating..." : "Update Category"}
                </Text>
              </LinearGradient>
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
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContainer: {
    flex: 1,
    padding: width * 0.04,
  },
  header: {
    marginBottom: height * 0.02,
  },
  title: {
    fontSize: width * 0.06,
    color: "#fff",
    fontWeight: "700",
    textAlign: "center",
  },
  section: {
    marginBottom: height * 0.03,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: width * 0.03,
    padding: width * 0.04,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: height * 0.015,
  },
  sectionTitle: {
    fontSize: width * 0.05,
    fontWeight: "700",
    color: "#333",
    marginBottom: height * 0.015,
  },
  label: {
    marginTop: height * 0.015,
    fontSize: width * 0.04,
    color: "#333",
    fontWeight: "600",
  },
  fieldLabel: {
    marginTop: height * 0.01,
    fontSize: width * 0.035,
    color: "#666",
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: width * 0.02,
    padding: width * 0.03,
    marginTop: height * 0.008,
    color: "#000",
    backgroundColor: "#fff",
    fontSize: width * 0.04,
  },
  addBtn: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.02,
  },
  addBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: width * 0.035,
  },
  block: {
    marginTop: height * 0.015,
    padding: width * 0.03,
    borderRadius: width * 0.02,
    borderWidth: 1,
    borderColor: "#DDD",
    backgroundColor: "#F9F9F9",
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
    color: "#333",
  },
  deleteText: {
    color: "#E53935",
    fontWeight: "700",
    fontSize: width * 0.035,
  },
  subAddBtn: {
    marginTop: height * 0.015,
    backgroundColor: "#FFC107",
    padding: width * 0.025,
    borderRadius: width * 0.02,
    alignItems: "center",
  },
  subAddText: {
    fontWeight: "600",
    fontSize: width * 0.035,
    color: "#000",
  },
  subBlock: {
    marginTop: height * 0.015,
    padding: width * 0.025,
    borderRadius: width * 0.02,
    borderWidth: 1,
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
    fontWeight: "600",
    fontSize: width * 0.035,
    color: "#666",
  },
  saveBtn: {
    marginTop: height * 0.02,
    marginBottom: height * 0.03,
    borderRadius: width * 0.03,
    overflow: "hidden",
  },
  saveGradient: {
    padding: width * 0.04,
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: width * 0.045,
  },
  errText: {
    color: "#E53935",
    fontSize: width * 0.03,
    marginTop: height * 0.005,
  },
  imageButton: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: width * 0.02,
    padding: width * 0.04,
    backgroundColor: "white",
    alignItems: "center",
  },
  imageButtonText: {
    fontSize: width * 0.04,
    color: "#666",
    fontWeight: "500",
  },
  imagePreviewContainer: {
    position: "relative",
    width: "100%",
    height: height * 0.25,
    marginTop: height * 0.015,
    borderRadius: width * 0.02,
    overflow: "hidden",
  },
  imagePreview: {
    width: "100%",
    height: "100%",
  },
  imageChangedBadge: {
    position: "absolute",
    top: width * 0.02,
    right: width * 0.02,
    backgroundColor: "#4CAF50",
    paddingHorizontal: width * 0.03,
    paddingVertical: height * 0.008,
    borderRadius: width * 0.02,
  },
  imageChangedText: {
    color: "white",
    fontSize: width * 0.03,
    fontWeight: "bold",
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