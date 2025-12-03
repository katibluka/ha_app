import { useAppTheme } from "@/src/contexts/ThemeContext";
import { FontAwesome } from "@expo/vector-icons";
import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";

const { width, height } = Dimensions.get("window");

export default function PawLoading() {
  const { theme } = useAppTheme();
  const { colors } = theme;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.8,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    return () => pulse.stop();
  }, [scaleAnim]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.loadingContainer, { 
          backgroundColor: colors.cardBackground,
          shadowColor: colors.primary,
        }]}>
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <FontAwesome name="paw" size={width *.2} color={colors.primary} />
            </Animated.View>
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    borderRadius: 50,
    width: width * 0.5,
    height: width * 0.5,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
});