import { Entypo, Fontisto, Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { gettokenlocal } from "@/clientComponent/token";
import {
  addAmountLocal,
  deleteCardLocal,
  minusAmountLocal
} from "@/database/db";
import { useContextApp } from "@/src/contexts/AppContext";
import { useAppTheme } from "@/src/contexts/ThemeContext";
import { alldata, Product } from "@/types/types";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { router } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import Toast from "react-native-toast-message";

const { width, height } = Dimensions.get("window");

async function fetchProductsByIds(ids: number[]) {
  const idsString = ids.join(",");
  const { data } = await axios.get<alldata>(
    `http://localhost:4000/app/products/by-ids?ids=${idsString}`
  );
  return data;
}

export default function CardLocal() {
  const [isSubmitting, setisSubmitting] = useState(false)
  const db = useSQLiteContext();
  const { theme } = useAppTheme()
  const { colors } = theme
  let {localdata,get,ids,isAuthenticated} = useContextApp()
  
  const { data } = useQuery({
    queryKey: ["products-by-ids", ids],
    queryFn: () => fetchProductsByIds(ids),
    enabled: ids.length > 0,
  });

  async function updateCartLocal(action: "add" | "minus" | "delete",id: number) {
    const tokenData = await gettokenlocal("tokenlocal");
    if (tokenData?.token && tokenData?.success) {
      const formdata = new FormData();
      formdata.append("productid", id.toString());
      formdata.append("userid", tokenData.token);
      if (action !== "delete") formdata.append("amount", "1");

      const fn =action === "add"  ? addAmountLocal  : action === "minus"  ? minusAmountLocal  : deleteCardLocal;

      const results = await fn(formdata, db);
      if (results?.success) {
        Toast.show({
          type: "success",
          text1: "Hayawani",
        });
        await get();
      }
    }
  }

  function mergeLocalAndFetched(): Product[] {
  if (!data?.data) return [];
  return data.data.map((item) => {
    const matched = localdata.find((it) => it.id === item.id);
    return {
      ...item,
      amount: matched?.amount?.toString() ?? "",
      productid : matched?.productid
    };
  });
}

  useEffect(() => {
    get();
  }, []);

  const mergedData = mergeLocalAndFetched();

  if (!mergedData.length) {
    return (
      <SafeAreaView edges={["bottom","top"]} style={styles.container}>
      <View
        style={{
          flex :1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background
        }}
      >
        <Text style={{ fontSize: width * 0.05, color: colors.textPrimary }}>No products in cart </Text>
      </View>
      </SafeAreaView>
    );
  }
  

  return (
    <SafeAreaView edges={["bottom","top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.headerContainer, { backgroundColor: colors.backgroundSecondary }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>All the Cards</Text>
      </View>
      <FlatList
        data={mergedData}
        keyExtractor={(item) => item.id!.toString()}
        renderItem={({ item }) => (
          <View style={[styles.card, { 
            backgroundColor: colors.cardBackground,
            borderColor: colors.cardBorder,
            marginTop: height * 0.02 
          }]}>
            {
              item.image_url && (
                <>
                </>
              )
            }
            <View style={styles.infoContainer}>
              <View>
                <TouchableOpacity
                  onPress={() => updateCartLocal("delete", item.productid!)}
                  style={[
                    styles.amountContainer,
                    { 
                      alignSelf: "flex-end", 
                      borderColor: colors.error,
                      backgroundColor: colors.cardBackground
                    },
                  ]}
                >
                  <Fontisto
                    name="shopping-basket-remove"
                    size={width * 0.04}
                    color={colors.error}
                  />
                </TouchableOpacity>
                <Text style={[styles.name, { color: colors.textPrimary }]}>{item.name}</Text>
                <Text style={[styles.category, { color: colors.textSecondary }]}>{item.category}</Text>
                <Text style={[styles.price, { color: colors.primary }]}>{item.price} Da</Text>
              </View>

              <View style={[styles.controls, { backgroundColor: colors.cardBackground }]}>
                <TouchableOpacity
                  onPress={() => updateCartLocal("minus", item.productid!)}
                >
                  <Entypo
                    name="circle-with-minus"
                    size={width * 0.07}
                    color={colors.primary}
                  />
                </TouchableOpacity>
                <View style={[styles.amountContainer, { 
                  borderColor: colors.border,
                  backgroundColor: colors.surface
                }]}>
                  <Text style={[styles.amountText, { color: colors.textPrimary }]}>{item.amount}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => updateCartLocal("add", item.productid!)}
                >
                  <Ionicons
                    name="add-circle"
                    size={width * 0.07}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
      <TouchableOpacity
            // disabled={isSubmitting}
             onPress={()=>{
              if (!isAuthenticated) {
                router.push({
                  pathname :"/login",
                  params :{
                    title :"First, you need to log in or create an account to proceed to checkout.",
                    isuser : "loginuser",
                  }
                })
              }
             }}
            style={[styles.button, 
              { 
                backgroundColor: colors.buttonPrimary,
                borderColor: colors.cardBorder
              },
              isSubmitting && styles.buttonDisabled
            ]}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator size="large" color={colors.buttonPrimaryText} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.buttonPrimaryText }]}>Chekout</Text>
            )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  buttonText: {
      fontSize: width * 0.055,
      fontWeight: "700",
    },
   button: {
      borderWidth: 2,
      borderRadius: width * 0.1,
      height: height * 0.065,
      justifyContent: "center",
      alignItems: "center",
      marginTop: height * 0.03,
      marginBottom: height * 0.03,
    },
    buttonDisabled: {
      opacity: 0.7,
    },
    headerContainer: {
    paddingVertical: height * 0.01,
    // paddingHorizontal: width * 0.05,
  },
  headerTitle: {
    fontSize: width * 0.05,
    fontWeight: "bold",
  },
  container: {
    paddingHorizontal: width * 0.05,
    justifyContent :"space-between",
    flexDirection :"column",
    flex: 1,
  },
  card: {
    flexDirection: "row",
    borderRadius: width * 0.05,
    borderWidth: width * 0.004,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  image: {
    width: width * 0.4,
    height: height * 0.2,
    resizeMode: "cover",
  },
  infoContainer: {
    flex: 1,
    padding: width * 0.03,
    justifyContent: "space-between",
  },
  name: {
    fontSize: width * 0.045,
    fontWeight: "600",
  },
  category: {
    fontSize: width * 0.035,
  },
  price: {
    fontSize: width * 0.04,
    marginBottom: height * 0.005,
    alignSelf: "flex-end",
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderRadius: width * 0.03,
    paddingVertical: height * 0.008,
  },
  amountContainer: {
    borderWidth: width * 0.004,
    borderRadius: width * 0.5,
    width: width * 0.1,
    height: width * 0.1,
    justifyContent: "center",
    alignItems: "center",
  },
  amountText: {
    fontSize: width * 0.05,
    fontWeight: "600",
  },
});