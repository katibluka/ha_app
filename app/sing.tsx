import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from 'react';
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Dimensions, Image, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { z } from "zod";
import ig from "../../../images/download__15_-removebg-preview (1).png";

import { useLanguage } from '@/src/contexts/LanguageContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView } from 'react-native';

// Import auth service
import { authService, SignupRequest } from '@/src/services/api/authService';

let {width,height} = Dimensions.get("window");

type UserData = {
  firstname: string;
  secendname: string;
  email: string;
  password: string;
  role : string
};

const productSchema = z.object({
  name_1: z.string().min(4, "First anme is required"),
  name_2: z.string().min(4, "Secend name is required"),
  email: z.string().email("Invalid email address"),
  modepass: z.string().min(8, "Password must be at least 8 characters long")
    .refine((val) => /[a-z]/.test(val), {
      message: "Password must contain at least one lowercase letter",
    })
    .refine((val) => /[A-Z]/.test(val), {
      message: "Password must contain at least one uppercase letter",
    })
    .refine((val) => /[0-9]/.test(val), {
      message: "Password must contain at least one number",
    })
    .refine((val) => /[^A-Za-z0-9]/.test(val), {
      message: "Password must contain at least one special symbol",
    }),
});

type ProductFormData = z.infer<typeof productSchema>;

export const SignupScreen = () => {
    const { theme } = useAppTheme();
    const { t } = useLanguage();
    const { colors: themeColors, gradientColors } = theme;
    const [showpassword, setshowpassword] = useState<boolean>(false)
        const [usertype, setusertype] = useState<"veterinary">("veterinary")
    
    const {userssing} = useLocalSearchParams<{userssing : string}>();
    const {mutate,error,data:datasing} = useMutation({
      mutationKey :["Sing"],
      mutationFn : async (data : SignupRequest)=>{
         // Use auth service instead of direct axios call
         return await authService.signup(data);
      }
    })
    const { control, handleSubmit, setValue, reset, formState: { errors ,isSubmitting} } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name_1 :"",
      name_2 :"",
      email :"",
      modepass :"",
    },
  });
  let submitfun = async (data : ProductFormData) => {
    try {
      let thedata : SignupRequest = {
        firstname : data.name_1.trim(),
        secendname : data.name_2.trim(),
        email : data.email.trim(),
        password : data.modepass.trim(),
        role : "admin"
      }
    mutate(thedata, {
    onSuccess: async (res) => {
      if (res.data.success) {
        router.replace("/login")
      } else if (res.data.error) {
        Toast.show({
          type: "error",
          text1: "Hayawani",
          text2: String(res.data.error) || "",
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
      //  console.log(errors)
    } catch (error) {
      // console.log(error)
    }
    
  }
  const togglePasswordVisibility = () => {
        setshowpassword(!showpassword);
  };
  return (
    <SafeAreaView edges={["bottom","top"]} style={{flex:1, backgroundColor: themeColors.background}}>
       <KeyboardAvoidingView keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0} style={{flex:1}}  behavior={Platform.OS === "ios" ? "padding":"height"}>
            <ScrollView 
             contentContainerStyle={{ flexGrow: 1, backgroundColor: themeColors.background }}
             keyboardShouldPersistTaps="handled"
            >
                <View style={{width:width,padding:width*.02,justifyContent:"center",alignItems:"center"}}>
                    <Image source={ig} width={200} height={200} alt="home" style={{width:width*.8,height:height*.32}} />
                    <Text style={{fontSize:width*.045,width:width*.9,padding:width*.01,color:themeColors.textPrimary,textAlign:"center"}}>{t.auth.signupTitle}</Text>
                </View>
                <View style={{ marginBottom: height*.001,paddingHorizontal:width*.08,paddingVertical:height*.005 }}>
                    <Text style={{ fontSize: width * 0.04, marginBottom: width *.02, color: themeColors.textPrimary }}>
                      {t.auth.firstNameLabel} 
                      {errors.name_1 && (
                        <Text style={{ color: themeColors.error, marginTop: height * 0.01,fontSize:width*.03}}>
                          {errors.name_1.message}
                        </Text>
                      )}
                    </Text>
                    <Controller
                    control={control}
                    name="name_1"
                    render={({ field: { onChange, value } }) => (
                        <TextInput
                        value={value}
                        onChangeText={onChange}
                        placeholder={t.auth.firstNamePlaceholder}
                        placeholderTextColor={themeColors.textSecondary}
                        style={{
                            backgroundColor: themeColors.inputBackground,
                            padding: width * 0.045,
                            borderRadius: 15,
                            fontSize: width * 0.03,
                            color: themeColors.textPrimary,
                            width:width*.85,
                            borderWidth: 1,
                            borderColor: themeColors.inputBorder
                        }}
                        />
                    )}
                    />
                </View>
                <View style={{ marginBottom: height*.001,paddingHorizontal:width*.08,paddingVertical:height*.005 }}>
                    <Text style={{ fontSize: width * 0.04, marginBottom: width *.02, color: themeColors.textPrimary }}>
                      {t.auth.secondNameLabel}
                      {errors.name_2 && (
                        <Text style={{ color: themeColors.error, marginTop: height * 0.01,fontSize:width*.03}}>
                          {errors.name_2.message}
                        </Text>
                      )}
                    </Text>
                    <Controller
                    control={control}
                    name="name_2"
                    render={({ field: { onChange, value } }) => (
                        <TextInput
                        value={value}
                        onChangeText={onChange}
                        placeholder={t.auth.secondNamePlaceholder}
                        placeholderTextColor={themeColors.textSecondary}
                        style={{
                            backgroundColor: themeColors.inputBackground,
                            padding: width * 0.045,
                            borderRadius: 15,
                            fontSize: width * 0.03,
                            color: themeColors.textPrimary,
                            width:width*.85,
                            borderWidth: 1,
                            borderColor: themeColors.inputBorder
                        }}
                        />
                    )}
                    />
                </View>
                <View style={{ marginBottom: height*.001,paddingHorizontal:width*.08,paddingVertical:height*.005 }}>
                    <Text style={{ fontSize: width * 0.04, marginBottom: width *.02, color: themeColors.textPrimary }}>
                      {t.auth.emailLabel}
                      {errors.email && (
                        <Text style={{ color: themeColors.error, marginTop: height * 0.01,fontSize:width*.03}}>
                          {errors.email.message}
                        </Text>
                      )}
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
                        style={{
                            backgroundColor: themeColors.inputBackground,
                            padding: width * 0.045,
                            borderRadius: 15,
                            fontSize: width * 0.03,
                            color: themeColors.textPrimary,
                            width:width*.85,
                            borderWidth: 1,
                            borderColor: themeColors.inputBorder
                        }}
                        />
                    )}
                    />
                    
                </View>
                <View style={{ marginBottom: height*.001,paddingHorizontal:width*.08,paddingVertical:height*.005 }}>
                    <Text style={{ fontSize: width * 0.04, marginBottom: width *.02, color: themeColors.textPrimary }}>
                      {t.auth.passwordLabel}
                      {errors.modepass && (
                        <Text style={{ color: themeColors.error, marginTop: height * 0.01,fontSize:width*.03}}>
                          {errors.modepass.message}
                        </Text>
                      )}
                    </Text>
                    <View style={{justifyContent:'space-between',flexDirection:"row",width:width*.85,alignItems:"center"}}>
                        <Controller
                            control={control}
                            name="modepass"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                value={value}
                                onChangeText={onChange}
                                secureTextEntry={!showpassword}
                                
                                placeholder={t.auth.passwordPlaceholder}
                                placeholderTextColor={themeColors.textSecondary}
                                style={{
                                    backgroundColor: themeColors.inputBackground,
                                    padding: width * 0.045,
                                    borderTopLeftRadius: 15,
                                    borderBottomLeftRadius: 15,
                                    fontSize: width * 0.03,
                                    color: themeColors.textPrimary,
                                    width:width*.7,
                                    borderWidth: 1,
                                    borderColor: themeColors.inputBorder
                                }}
                                />
                            )}
                            />
                            <TouchableOpacity 
                              style={{
                                backgroundColor: themeColors.inputBackground,
                                padding: width * 0.045,
                                borderTopRightRadius: 15,
                                borderBottomRightRadius: 15,
                                borderWidth: 1,
                                borderColor: themeColors.inputBorder
                              }} 
                              onPress={togglePasswordVisibility}
                            >
                                <MaterialCommunityIcons
                                  name={showpassword ? "eye-off-outline" : "eye-outline"}
                                  size={width * 0.07}
                                  color={themeColors.textPrimary}
                                />
                            </TouchableOpacity>
                    </View>
                    
                </View>
                <TouchableOpacity 
                  disabled={isSubmitting} 
                  onPress={handleSubmit(submitfun)} 
                  style={{width:width,padding:width*.02,marginTop:height*.02,justifyContent:"center",alignItems:"center"}}
                >
                    <View style={{
                      width:width*.8,
                      height:height*.065,
                      borderRadius:width*.1,
                      justifyContent:"center",
                      alignItems:"center",
                      borderWidth:width*.006,
                      borderColor: themeColors.primary,
                      backgroundColor: isSubmitting ? themeColors.divider : themeColors.primary
                    }}>
                        {
                          isSubmitting ? (
                              <>
                                <ActivityIndicator size="large" color={themeColors.textOnPrimary}></ActivityIndicator>
                              </>
                          ):(
                            <>
                              <Text style={{fontSize:width*.055,color:themeColors.textOnPrimary}}>{t.auth.signupButton}</Text>
                            </>
                          )
                        }
                    </View>
                </TouchableOpacity>
                <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: height * 0.02 }}>
                  <Text style={{ color: themeColors.textPrimary, fontSize: width * 0.035 }}>
                    {t.auth.alreadyHaveAccount}
                  </Text>
                  <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                    <Text style={{ color: themeColors.primary, fontSize: width * 0.035 }}>
                      {t.auth.loginButton}
                    </Text>
                  </TouchableOpacity>
                </View>
            
            </ScrollView>
       </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({})