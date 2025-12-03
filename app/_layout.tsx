import { toastConfig } from "@/clientComponent/stylesOfTloast";
import OfflineBanner from '@/src/components/OfflineBanner';
import ContaxtProviderApp, { useContextApp } from "@/src/contexts/AppContext";
import { LanguageProvider } from "@/src/contexts/LanguageContext";
import { LocalAuthProvider } from "@/src/contexts/LocalAuthContext";
import { ThemeProvider, useAppTheme } from "@/src/contexts/ThemeContext";
import queryClient from '@/src/core/queryClient';
import { AntDesign } from "@expo/vector-icons";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClientProvider } from "@tanstack/react-query";
import { Asset } from "expo-asset";
import * as FileSystem from 'expo-file-system/legacy';
import { Stack } from "expo-router";
import * as SQLite from "expo-sqlite";
import { Suspense, useEffect, useState } from "react";
import { ErrorBoundary } from 'react-error-boundary';
import { ActivityIndicator, Dimensions, Text, TouchableOpacity, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from 'react-native-toast-message';
import { Provider } from 'react-redux';
import { NetworkProvider } from '../src/providers/NetworkProvider';
import { store } from '../store/store';

const { width } = Dimensions.get('window');

// Error Fallback Component (Functional)
function ErrorFallback({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) {
  const { theme } = useAppTheme();
  const { colors } = theme;
  
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <AntDesign name="warning" size={60} color={colors.error} />
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginTop: 20, color: colors.error }}>Something went wrong</Text>
      <Text style={{ textAlign: 'center', marginTop: 10, color: colors.textSecondary }}>
        {error?.message || 'An unexpected error occurred'}
      </Text>
      <TouchableOpacity
        onPress={resetErrorBoundary}
        style={{ marginTop: 20, backgroundColor: colors.primary, paddingHorizontal: 30, paddingVertical: 15, borderRadius: 10 }}
      >
        <Text style={{ color: colors.textOnPrimary, fontSize: 16, fontWeight: 'bold' }}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
}

// Themed Stack Screen Component
function ThemedStackScreens() {
  const { theme } = useAppTheme();
  const { colors } = theme;
  const { log, isAuthenticated, UserInformation } = useContextApp();

  return (
    <Stack>
      <Stack.Screen options={{headerShown : false}} name="(auth)" />
      <Stack.Screen options={{headerShown : false}} name="(user)" />
      <Stack.Screen options={{headerShown : false}} name="(admin)" />
      <Stack.Screen options={{
        headerTitle :"",
        headerShadowVisible :false,
        headerShown : false,
        headerStyle :{
          backgroundColor: colors.headerBackground,
        },
        headerTintColor: colors.headerText,
      }} name="deatails" />
      <Stack.Screen options={{headerShown:false}} name="filterproducts" />
      <Stack.Screen options={{headerShown:false}} name="lockscreen" />
      <Stack.Screen options={{headerShown:false}} name="categorys" />
      <Stack.Screen options={{headerShown:false}} name="categoryitmes" />
      <Stack.Screen options={{headerShown:false}} name="purchases" />
      <Stack.Screen options={{headerShown:false}} name="orders" />
      <Stack.Screen options={{headerShown:false}} name="messages" />
      <Stack.Screen options={{headerShown:false}} name="addcategorys" />
      <Stack.Screen options={{headerShown:false}} name="addproducts" />
      <Stack.Screen options={{headerShown:false}} name="categorygroups" />
      <Stack.Screen options={{headerShown:false}} name="showcategory"/>
      <Stack.Screen options={{headerShown:false}} name="upcategory"/>
      <Stack.Screen options={{headerShown:false}} name="searche"/>
      <Stack.Screen options={{headerShown:false}} name="updateproduct" />
      <Stack.Screen options={{headerShown:false}} name="deatailsofproduct" />
      <Stack.Screen options={{headerShown:false}} name="allproducts" />
      <Stack.Screen options={{headerShown:false}} name="changingpassword" />
      <Stack.Screen options={{headerShown:false}} name="VerifyCode" />
      <Stack.Screen options={{headerShown:false}} name="ForgotPassword" />
      <Stack.Screen options={{headerShown:false}} name="login" />
      <Stack.Screen options={{headerShown:false}} name="index" />
      <Stack.Screen options={{headerShown:false}} name="sing" />
    </Stack>
  );
}

export default function AppLayout() {
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  // Network status will be handled by NetworkProvider now
  
  const setupDatabase = async () => {
    const dbName = 'hayawani.db';
    const dbDir = FileSystem.documentDirectory + 'SQLite/';
    const destinationPath = dbDir + dbName;
    try {
      const fileInfo = await FileSystem.getInfoAsync(destinationPath);
      if (!fileInfo.exists) {
        await FileSystem.makeDirectoryAsync(dbDir, { intermediates: true });
        const asset = Asset.fromModule(require('../assets/database/hayawani.db'));
        await asset.downloadAsync();
        if (!asset.localUri) {
          throw new Error("Download failed. No localUri.");
        }
        await FileSystem.copyAsync({
          from: asset.localUri,
          to: destinationPath,
        });
      }
    } catch (error) {
      console.error("Setup database error:", error);
      throw error;
    }
  };
  // Open the database (it will create if it doesn't exist)
  const openDatabase = async ()=> {
    try {
      await setupDatabase();
      const db = await SQLite.openDatabaseAsync('hayawani.db');
      if (!db) {
        throw new Error("Database connection failed");
      }
      // const result = await db.getAllAsync(
      //      `SELECT name FROM sqlite_master WHERE type='table';`
      //      );
      //     console.log("Existing tables in opened DB:", result);
    } catch (error) {
      console.error("Failed to open database:", error);
      throw error; // Re-throw to let calling functions handle it
    }
  };
  useEffect(() => {
    const prepare = async () => {
      try {
        await openDatabase();
        setDbReady(true);
      } catch (err) {
        console.error("Failed to prepare DB", err);
        setDbError(err instanceof Error ? err.message : 'Database initialization failed');
      }
    };
    prepare();
  }, []);
  
  if (dbError) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
        <Text style={{ fontSize: 18, color: 'red', marginBottom: 10 }}>Database Error</Text>
        <Text style={{ textAlign: 'center' }}>{dbError}</Text>
      </View>
    );
  }
  
  if (!dbReady) {
    return (
      <GestureHandlerRootView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <View style={{flex:1 ,justifyContent:"center",alignItems:"center"}}>
          <ActivityIndicator size="large" color="red" />
        </View>
      </GestureHandlerRootView>
    );
  }
  
  // Network status is now handled by NetworkProvider and OfflineBanner
  return (
    <NetworkProvider>
      <ErrorBoundary
        FallbackComponent={ErrorFallback}
      >
      <Suspense fallback={
        <View style={{flex:1 ,justifyContent:"center",alignItems:"center"}}>
          <ActivityIndicator size="large" color="red"></ActivityIndicator>
        </View>
      }>
        <SQLite.SQLiteProvider databaseName="hayawani.db" options={{enableChangeListener :true}} useSuspense>
          <QueryClientProvider client={queryClient}>
            <Provider store={store}>
            <ThemeProvider>
            <ContaxtProviderApp >
              <LanguageProvider>
              <LocalAuthProvider>
                <SafeAreaProvider >
                  <GestureHandlerRootView style={{ flex: 1 }}>
                    <BottomSheetModalProvider>
                      <ThemedStackScreens />
                      <Toast config={toastConfig}  />
                      <OfflineBanner />
                  </BottomSheetModalProvider>
                </GestureHandlerRootView>
              </SafeAreaProvider>
            </LocalAuthProvider>
            </LanguageProvider>
          </ContaxtProviderApp>
          </ThemeProvider>
          </Provider>
        </QueryClientProvider>
      </SQLite.SQLiteProvider>
    </Suspense>
    </ErrorBoundary>
    </NetworkProvider>
  );
}