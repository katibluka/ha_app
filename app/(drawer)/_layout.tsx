import { useContextApp } from "@/src/contexts/AppContext";
import { useLanguage } from "@/src/contexts/LanguageContext";
import { useAppTheme } from "@/src/contexts/ThemeContext";
import { AntDesign } from "@expo/vector-icons";
import { DrawerContentComponentProps, DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from "expo-router";
import { Drawer } from 'expo-router/drawer';
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import img_1 from "../../images/lk_1.png";

let { width, height } = Dimensions.get('window');

function CustomerDrawerContent(params: DrawerContentComponentProps) {
  let { logout, isAuthenticated, UserInformation } = useContextApp();
  const { t, isRTL } = useLanguage();
  const { theme } = useAppTheme();
  const { colors } = theme;

  return (
    <>
      <SafeAreaView edges={["bottom", "top"]} style={{ flex: 1 }}>
        <LinearGradient
          colors={theme.gradients.primary}
          style={{ flex: 1 }}
        >
          <DrawerContentScrollView {...params}>
            <View
              style={{
                width: width * 0.8,
                display: "flex",
                justifyContent: "center",
                gap: height * 0.01,
                alignItems: "center",
                marginBottom: height * 0.02,
              }}
            >
              <View
                style={{
                  width: width * .4,
                  height: height * 0.2,
                  borderRadius: width * 0.5,
                  justifyContent: "center",
                  marginBottom: height * 0.02,
                  alignItems: "center",
                  borderWidth: width * 0.01,
                  borderColor: colors.white,
                }}
              >
                {!isAuthenticated ? (
                  <Image
                    source={img_1}
                    width={200}
                    height={200}
                    alt="home"
                    resizeMode="cover"
                    style={{ width: "100%", height: "100%", borderRadius: width * 0.5 }}
                  />
                ) : (
                  <>
                    {
                      UserInformation.UserInformation.image && (
                        <>
                          <Image
                            source={{uri : UserInformation.UserInformation.image!}}
                            width={200}
                            height={200}
                            alt="home"
                            resizeMode="cover"
                            style={{ width: "100%", height: "100%", borderRadius: width * 0.5 }}
                          />
                        </>
                      )
                    }
                  </>
                )
              }
              </View>

              <Text
                style={[
                  styles.gatewayText,
                  { color: colors.textOnPrimary },
                  isRTL && { textAlign: 'right', writingDirection: 'rtl' }
                ]}
              >
                {t.gatewayMessage}
              </Text>
              
              {isAuthenticated && UserInformation && (
                <Text
                  style={[
                    styles.welcomeText,
                    { color: colors.textOnPrimary },
                    isRTL && { textAlign: 'right', writingDirection: 'rtl' }
                  ]}
                >
                  {t.welcomeBack} {UserInformation?.UserInformation?.firstname}
                </Text>
              )}
            </View>

            <DrawerItemList {...params} />
          </DrawerContentScrollView>

          {isAuthenticated && (
            <View style={styles.footer}>
              <TouchableOpacity onPress={logout}>
                <Text style={[
                  styles.footerText,
                  { color: colors.error },
                  isRTL && { textAlign: 'right', writingDirection: 'rtl' }
                ]}>
                  🚪 {t.logout}
                </Text>
              </TouchableOpacity>
              <Text style={[
                styles.footerNote,
                { color: colors.textSecondary },
                isRTL && { textAlign: 'right', writingDirection: 'rtl' }
              ]}>
                Hayawani {t.version} 1.0.0
              </Text>
            </View>
          )}
          {!isAuthenticated && (
            <View style={styles.footer}>
              <TouchableOpacity onPress={()=>{
                router.push("/login")
              }}>
                <Text style={[
                  styles.footerText,
                  { color: colors.error },
                  isRTL && { textAlign: 'right', writingDirection: 'rtl' }
                ]}>
                  🚪 {t.login}
                </Text>
              </TouchableOpacity>
              <Text style={[
                styles.footerNote,
                { color: colors.textSecondary },
                isRTL && { textAlign: 'right', writingDirection: 'rtl' }
              ]}>
                Hayawani {t.version} 1.0.0
              </Text>
            </View>
          )}
        </LinearGradient>
      </SafeAreaView>
    </>
  );
}

export default function Layout() {
  const { type } = useLocalSearchParams<{ type: string }>();
  let { isAuthenticated, usersrole, UserInformation } = useContextApp();
  const { t, isRTL } = useLanguage();
  const { theme } = useAppTheme();
  const { colors } = theme;

  return (
    <Drawer
      drawerContent={CustomerDrawerContent}
      screenOptions={{
        drawerStyle: {
          backgroundColor: colors.primary
        },
        drawerActiveTintColor: colors.primaryDark,
        drawerInactiveTintColor: colors.textOnPrimary,
        drawerActiveBackgroundColor: colors.textPrimary,
        drawerPosition: isRTL ? 'right' : "left", // Important for RTL
      }}
    >
      {!isAuthenticated ? (
        <Drawer.Screen
          name="index"
          options={{
            drawerLabel: "Home",
            headerTitle: "",
            headerShown: true,
            drawerLabelStyle: {
              fontSize: width * .045,
              textAlign: isRTL ? 'right' : 'left',
              color: colors.textOnPrimary,
            },
            headerStyle: {
              backgroundColor: colors.primary,
            },
            headerTintColor: colors.textOnPrimary,
            headerShadowVisible: false,
            headerLeft: isRTL ? () => (
              <TouchableOpacity 
                onPress={() => {
                  router.push("/login")
                }} 
                style={{
                  padding: width * .02,
                  marginLeft: width * .04,
                }}
              >
                <AntDesign name="login" size={width * .06} color={colors.textOnPrimary} />
              </TouchableOpacity>
            ) : () => (
              <TouchableOpacity 
                onPress={() => {
                  router.push("/login")
                }} 
                style={{
                  padding: width * .02,
                  marginLeft: width * .04,
                }}
              >
                <AntDesign name="login" size={width * .06} color={colors.textOnPrimary} />
              </TouchableOpacity>
            ),
            headerRight: () => (
              <TouchableOpacity 
                onPress={() => {
                  router.push("/login")
                }} 
                style={{
                  padding: width * .02,
                  marginRight: width * .04,
                }}
              >
                <AntDesign name="login" size={width * .06} color={colors.textOnPrimary} />
              </TouchableOpacity>
            )
          }}
        />
      ) : UserInformation?.UserInformation?.role === 'admin' ? (
        <Drawer.Screen
          name="(admin)"
          options={{
            drawerLabel: "Admin Dashboard",
            headerTitle: "",
            headerShown: false,
            drawerLabelStyle: {
              fontSize: width * .045,
              textAlign: isRTL ? 'right' : 'left',
              color: colors.textOnPrimary,
            },
          }}
        />
      ) : (
        <Drawer.Screen
          name="(user-tabs)"
          options={{
            drawerLabel: "Home",
            headerTitle: "",
            headerShown: false,
            drawerLabelStyle: {
              fontSize: width * .045,
              textAlign: isRTL ? 'right' : 'left',
              color: colors.textOnPrimary,
            },
          }}
        />
      )}
      <Drawer.Screen
        name="card"
        options={{
          drawerLabel: "Card",
          headerTitle: "",
          headerShown: true,
          drawerLabelStyle: {
            fontSize: width * .045,
            textAlign: isRTL ? 'right' : 'left',
            color: colors.textOnPrimary,
          },
          headerStyle: {
            backgroundColor: colors.primary,
          },
          headerTintColor: colors.textOnPrimary,
          headerShadowVisible: false,
        }}
      />
      <Drawer.Screen
        name="myorders"
        options={{
          drawerLabel: "My Orders",
          headerTitle: "",
          headerShown: true,
          drawerLabelStyle: {
            fontSize: width * .045,
            textAlign: isRTL ? 'right' : 'left',
            color: colors.textOnPrimary,
          },
          headerStyle: {
            backgroundColor: colors.primary,
          },
          headerTintColor: colors.textOnPrimary,
          headerShadowVisible: false,
        }}
      />
      <Drawer.Screen
        name="profile"
        options={{
          drawerLabel: "Profile",
          headerTitle: "",
          headerShown: true,
          drawerLabelStyle: {
            fontSize: width * .045,
            textAlign: isRTL ? 'right' : 'left',
            color: colors.textOnPrimary,
          },
          headerStyle: {
            backgroundColor: colors.primary,
          },
          headerTintColor: colors.textOnPrimary,
          headerShadowVisible: false,
        }}
      />
      <Drawer.Screen
        name="settings"
        options={{
          drawerLabel: "Settings",
          headerTitle: "",
          headerShown: true,
          drawerLabelStyle: {
            fontSize: width * .045,
            textAlign: isRTL ? 'right' : 'left',
            color: colors.textOnPrimary,
          },
          headerStyle: {
            backgroundColor: colors.primary,
          },
          headerTintColor: colors.textOnPrimary,
          headerShadowVisible: false,
        }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "",
  },
  footerText: {
    fontSize: width * 0.045,
    fontWeight: 'bold',
  },
  footerNote: {
    fontSize: width * 0.03,
    marginTop: 5,
  },
  gatewayText: {
    fontSize: width * 0.042,
    textAlign: "center",
    textDecorationLine: "underline",
  },
  welcomeText: {
    fontSize: width * 0.05,
    textAlign: "center",
  },
});