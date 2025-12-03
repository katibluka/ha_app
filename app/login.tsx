import { useContextApp } from "@/src/contexts/AppContext";

import { save } from "@/clientComponent/token";
import { registerForPushNotificationsAsync } from "@/database/querys";
import { useLanguage } from "@/src/contexts/LanguageContext";
import { useAppTheme } from "@/src/contexts/ThemeContext";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ActivityIndicator,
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
import ig from "../../../images/images__1___4_-removebg-preview.png";

// Import auth service
import { authService, PushTokenRequest } from "@/src/services/api/authService";

const { width, height } = Dimensions.get("window");

const productSchema = z.object({
  email: z.string().email("Invalid email address"),
  modepass: z.string().min(8, "Password must be at least 8 characters"),
});

type ProductFormData = z.infer<typeof productSchema>;

type UserData = {
  email: string;
  password: string;
};

export const LoginScreen = React.memo(() => {
  const { title,isuser } = useLocalSearchParams<{ title:string,isuser: string }>();
  const { Authentication } = useContextApp();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors: themeColors, gradientColors } = theme;
  const [showPassword, setShowPassword] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: { email: "", modepass: "" },
  });

  const {mutate:mutatepushtoken} = useMutation({
    mutationKey : ["pushtokenserver"],
    mutationFn : async (data : PushTokenRequest)=>{
      // Use auth service instead of direct axios call
      return await authService.sendPushToken(data);
    }
  })


  const { mutate } = useMutation({
    mutationKey: ["login"],
    mutationFn: async (data: UserData) => {
      // Use auth service instead of direct axios call
      return await authService.login(data);
    },
    onSuccess: async (res) => {
      if (res.data.success) {
        Toast.show({
          type: "success",
          text1: "Hayawani",
          text2: String(res.data.success),
        });
        const dataOfResults = {
          token: res.data.token,
        };
        await save("thetoken", dataOfResults);
        await Authentication();
        const pushtoken = await registerForPushNotificationsAsync();
        if (pushtoken) {
           let datatoken : PushTokenRequest = {
              pushtoken : pushtoken,
           }
           mutatepushtoken(datatoken)
        }
      } else if (res.data.error) {
        Toast.show({
          type: "error",
          text1: "Hayawani",
          text2: String(res.data.error) ,
        });
      }
    },
    onError: () => {
      Toast.show({
        type: "error",
        text1: "Hayawani",
        text2: t.auth.loginFailed,
      });
    },
  });

  const onSubmit = (data: ProductFormData) => {
    mutate({ email: data.email.trim(), password: data.modepass.trim() });
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} style={[styles.container, { backgroundColor: themeColors.background }]}>      
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.imageWrapper, { borderColor: themeColors.cardBorder }]}>            
            <Image source={ig} style={styles.image} />
          </View>

          {title && <Text style={[styles.title,{fontSize:width*.025,color: themeColors.error}]}>{title}</Text>}
          <Text style={[styles.title, { color: themeColors.textPrimary }]}>{t.auth.loginTitle}</Text>
          <Text style={[styles.title, { color: themeColors.textPrimary }]}>{t.auth.loginSubtitle}</Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: themeColors.textPrimary }]}>              
              {t.auth.emailLabel}{" "}
              {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}
            </Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder={t.auth.emailPlaceholder}
                  placeholderTextColor={themeColors.textSecondary}
                  keyboardType="email-address"
                  style={[styles.input, { backgroundColor: themeColors.cardBackground, color: themeColors.textPrimary }]}
                  autoCapitalize="none"
                  autoComplete="email"
                />
              )}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: themeColors.textPrimary }]}>              
              {t.auth.passwordLabel}{" "}
              {errors.modepass && <Text style={styles.errorText}>{errors.modepass.message}</Text>}
            </Text>
            <View style={styles.passwordWrapper}>
              <Controller
                control={control}
                name="modepass"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    value={value}
                    onChangeText={onChange}
                    secureTextEntry={!showPassword}
                    placeholder={t.auth.passwordPlaceholder}
                    placeholderTextColor={themeColors.textSecondary}
                    style={[styles.input, styles.passwordInput, { backgroundColor: themeColors.cardBackground, color: themeColors.textPrimary }]}
                    autoCapitalize="none"
                    autoComplete="password"
                    returnKeyType="done"
                  />
                )}
              />
              <TouchableOpacity
                style={[styles.eyeButton, { backgroundColor: themeColors.cardBackground }]}
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={width * 0.07}
                  color={themeColors.textPrimary}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            disabled={isSubmitting}
            onPress={handleSubmit(onSubmit)}
            style={[styles.button, { backgroundColor: themeColors.primary, borderColor: themeColors.cardBorder }, isSubmitting && styles.buttonDisabled]}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator size="large" color={themeColors.textOnPrimary} />
            ) : (
              <Text style={[styles.buttonText, { color: themeColors.textOnPrimary }]}>{t.auth.loginButton}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => router.push({ pathname: "/sing", })}
            style={styles.signupLinkWrapper}
          >
            <Text style={[styles.signupLinkText, { color: themeColors.textPrimary }]}>{t.auth.signupLink}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: width * 0.07,
    paddingTop: height * 0.03,
    paddingBottom: height * 0.05,
  },
  imageWrapper: {
    width: width * 0.9,
    height: height * 0.38,
    borderRadius: width * 0.5,
    borderWidth: width * 0.01,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: height * 0.03,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  title: {
    fontSize: width * 0.065,
    textAlign: "center",
    fontWeight: "600",
  },
  inputGroup: {
    marginBottom: height * 0.025,
  },
  label: {
    fontSize: width * 0.045,
    marginBottom: width * 0.02,
    fontWeight: "600",
  },
  errorText: {
    color: "red",
    fontSize: width * 0.035,
  },
  input: {
    paddingHorizontal: width * 0.045,
    paddingVertical: height * 0.015,
    borderRadius: 15,
    fontSize: width * 0.04,
  },
  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  passwordInput: {
    flex: 1,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  eyeButton: {
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.015,
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
  },
  button: {
    borderWidth: 2,
    borderRadius: width * 0.1,
    height: height * 0.065,
    justifyContent: "center",
    alignItems: "center",
    marginTop: height * 0.03,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: width * 0.055,
    fontWeight: "700",
  },
  signupLinkWrapper: {
    marginTop: height * 0.03,
    justifyContent: "center",
    alignItems: "center",
  },
  signupLinkText: {
    fontSize: width * 0.035,
    textAlign: "center",
    textDecorationLine: "underline",
  },
});