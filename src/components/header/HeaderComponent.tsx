import { useAppTheme } from "@/src/contexts/ThemeContext";
import { FontAwesome, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { z } from "zod";

import { useLanguage } from "@/src/contexts/LanguageContext";
import { router } from "expo-router";
import ig_6 from "../../../images/f_1-removebg-preview.png";
import ig_5 from "../../../images/f_2.jpg";
import ig_4 from "../../../images/f_3.jpg";
import ig_1 from "../../../images/f_4-removebg-preview.png";
import ig_2 from "../../../images/f_5-removebg-preview.png";
import ig_3 from "../../../images/f_6-removebg-preview.png";


const { width, height } = Dimensions.get("window");

const productSchema = z.object({
  search: z.string(),
});

const images = [
  { id: 1, img: ig_6 },
  { id: 2, img: ig_5 },
  { id: 3, img: ig_4 },
  { id: 4, img: ig_3 },
  { id: 5, img: ig_2 },
  { id: 6, img: ig_1 },
];

export default function HeaderComponentHomepage() {
  const { t, isRTL } = useLanguage();
  const { theme } = useAppTheme();
  const { colors, gradientColors } = theme;
  const [focus, setFocus] = useState(false);
  const inputWidth = useRef(new Animated.Value(width * 0.75)).current;

  useEffect(() => {
    Animated.spring(inputWidth, {
      toValue: focus ? width * 0.75 : width * 0.55,
      useNativeDriver: false,
    }).start();
  }, [focus]);

  const flatListRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);

  // Auto-scroll banners
  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => {
        const nextIndex = (prev + 1) % images.length;
        flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
        return nextIndex;
      });
    }, 2500); // Slightly slower auto-scroll for better viewing
    return () => clearInterval(timer);
  }, []);

  const notificationsCount = 3;

  return (
    <LinearGradient
      colors={gradientColors}
      style={[styles.headerContainer]}
    >
      {/* Top Row */}
      <View style={styles.topRow}>
        <Animated.View style={[styles.searchBar, { 
          width: inputWidth, 
          backgroundColor: colors.cardBackground, 
          borderColor: colors.cardBorder 
        }]}>
          <TouchableOpacity style={{flexDirection:"row",justifyContent:"flex-start",alignItems:"center",gap:width*.04}} onPress={()=>{
            router.push({
              pathname :"/searche",
              params :{
                name : "searche"
              }
            })
          }}>
            <FontAwesome
            name="search"
            size={width * 0.05}
            color={colors.primary}
            accessibilityLabel="Search icon"
          />
          <Text style={{fontSize:width*.04, color: colors.textPrimary}}>{isRTL ? t.search :  t.search}</Text>
          </TouchableOpacity>

        </Animated.View>

        <TouchableOpacity
          style={[styles.notificationWrapper, { backgroundColor: colors.cardBackground }]}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Notifications, ${notificationsCount} unread`}
        >
          {notificationsCount > 0 && (
            <View style={[styles.notificationBadgeWrapper, { backgroundColor: colors.error }]}>
              <Text style={[styles.notificationBadge, { color: colors.textOnPrimary }]}>{notificationsCount}</Text>
            </View>
          )}
          <Ionicons
            name="notifications"
            size={width * 0.08}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Carousel */}
      <FlatList
        ref={flatListRef}
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.bannerCard}>
            <Image source={item.img} style={[styles.bannerImage, { backgroundColor: colors.backgroundCard }]} />
          </View>
        )}
        keyboardShouldPersistTaps="handled"
      />

      {/* Category Button with Glassmorphism */}
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.categoryWrapper}
        accessibilityRole="button"
        accessibilityLabel="View categories"
        onPress={()=>{router.push("/categorys")}}
      >
        <BlurView intensity={80} style={styles.categoryButton}>
          <Text style={[styles.categoryText, { color: colors.textOnPrimary }]}>{isRTL ? t.categories :  t.categories}</Text>
          <MaterialIcons
            name="category"
            size={width * 0.08}
            color={colors.textOnPrimary}
          />
        </BlurView>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingTop: height * 0.04,
    paddingBottom: height * 0.04, 
    borderBottomLeftRadius: width * 0.2,
    borderBottomRightRadius: width * 0.2,
    marginBottom: height * 0.01,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: width * 0.05,
    marginBottom: height * 0.02,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: width * 0.05,
    paddingHorizontal: width * 0.03,
    height: height * 0.06,
    elevation: 4,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: width * 0.02,
    fontSize: width * 0.035,
  },
  notificationWrapper: {
    borderRadius: width * 0.15,
    padding: width * 0.025,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 2 },
  },
  notificationBadgeWrapper: {
    position: "absolute",
    top: -6,
    right: -6,
    borderRadius: width * 0.05,
    paddingHorizontal: width * 0.012,
    paddingVertical: height * 0.002,
    zIndex: 10,
  },
  notificationBadge: {
    fontSize: width * 0.03,
    fontWeight: "700",
    textAlign: "center",
  },
  bannerCard: {
    width: width,
    alignItems: "center",
  },
  bannerImage: {
    width: width * 0.9,
    height: height * 0.25,
    borderRadius: width * 0.08,
  },
  categoryWrapper: {
    marginTop: height * 0.02,
    alignItems: "center",
  },
  categoryButton: {
    width: width * 0.9,
    borderRadius: width * 0.08,
    paddingVertical: height * 0.015,
    paddingHorizontal: width * 0.05,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryText: {
    fontSize: width * 0.05,
    fontWeight: "600",
  },
});