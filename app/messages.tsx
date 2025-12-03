import { useLanguage } from '@/src/contexts/LanguageContext'
import { useAppTheme } from '@/src/contexts/ThemeContext'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Dimensions, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const { width, height } = Dimensions.get("window");

const messages = () => {
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors, gradientColors } = theme;

  return (
    <LinearGradient
          colors={gradientColors}
          style={styles.container}
        >
          <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>

            {/* Header */}
            <View style={styles.header}>
                <Text style={[styles.headerTitle, { color: colors.textOnPrimary }]}>{t.messages.title}</Text>
            </View>
          </SafeAreaView>
    </LinearGradient>
  )
}

export default messages

const styles = StyleSheet.create({
    container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingTop: height * 0.02,
    paddingHorizontal: width * 0.05,
    paddingBottom: height * 0.03,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: width * 0.06,
    fontWeight: 'bold',
  },
})