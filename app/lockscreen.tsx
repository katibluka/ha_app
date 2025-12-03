import { useLanguage } from "@/src/contexts/LanguageContext";
import { useLocalAuth } from "@/src/contexts/LocalAuthContext";
import { useAppTheme } from "@/src/contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function LockScreen() {
  const { authenticate, isLocked, setLockTime, lockTime } = useLocalAuth();
  const { t, isRTL } = useLanguage();
  const { theme } = useAppTheme();
  const [attempts, setAttempts] = useState(0);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [showUntilModal, setShowUntilModal] = useState(false);

  // Auto-trigger authentication on mount
  useEffect(() => {
    handleUnlock();
  }, []);

  // Redirect if no longer locked
  useEffect(() => {
    if (!isLocked) {
      router.replace("/(drawer)");
    }
  }, [isLocked]);

  const handleUnlock = async () => {
    if (isAuthenticating) return;
    
    setIsAuthenticating(true);
    try {
      const success = await authenticate();
      
      if (success) {
        // Authentication successful, context will update isLocked
        // useEffect will handle navigation
        setAttempts(0);
      } else {
        // Authentication failed
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        
        if (newAttempts >= 3) {
          Alert.alert(
            t.authenticationFailed || "Authentication Failed",
            t.tooManyAttempts || "Too many failed attempts. Please try again later.",
            [{ text: t.ok || "OK" }]
          );
        } else {
          Alert.alert(
            t.authenticationFailed || "Authentication Failed",
            t.tryAgain || "Please try again.",
            [
              { text: t.cancel || "Cancel", style: 'cancel' },
              { text: t.retry || "Retry", onPress: handleUnlock }
            ]
          );
        }
      }
    } catch (error) {
      console.error("Authentication error:", error);
      Alert.alert(
        t.error || "Error",
        t.authenticationError || "An error occurred during authentication.",
        [{ text: t.ok || "OK" }]
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleUntilChange = async (time: number | "until_change") => {
    const auth = await authenticate();
    if (auth) {
      await setLockTime(time);
      setShowUntilModal(false);
      
      const message = time === "until_change"
        ? (t.lockUntilChange || "App will lock every time you leave until you change this setting")
        : `${t.lockTimeUpdated || "Lock time updated to"} ${time} ${t.minutes || "minutes"}`;
      
      Alert.alert(
        t.success || "Success",
        message,
        [{ text: t.ok || "OK" }]
      );
    } else {
      Alert.alert(
        t.authenticationFailed || "Authentication Failed",
        t.authenticationRequiredToChange || "Authentication is required to change settings.",
        [{ text: t.ok || "OK" }]
      );
    }
  };

  return (
    <LinearGradient
      colors={theme.gradientColors}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Lock Icon with Glow Effect */}
        <View style={styles.iconContainer}>
          <View style={[styles.iconGlow, { backgroundColor: theme.colors.primary }]} />
          <Ionicons name="lock-closed" size={100} color={theme.colors.textOnPrimary} />
        </View>

        {/* Title and Subtitle */}
        <Text style={[styles.title, { color: theme.colors.textOnPrimary }, isRTL && styles.textRTL]}>
          {t.appLocked || "App Locked"}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textOnPrimary }, isRTL && styles.textRTL]}>
          {t.appLockedDesc || "Use biometric authentication to continue"}
        </Text>

        {/* Current Lock Time Info */}
        <View style={[styles.infoContainer, { backgroundColor: theme.colors.cardBackground, borderColor: theme.colors.cardBorder }]}>
          <Ionicons name="time-outline" size={20} color={theme.colors.textSecondary} />
          <Text style={[styles.infoText, { color: theme.colors.textSecondary }, isRTL && styles.textRTL]}>
            {lockTime === "until_change" 
              ? (t.lockUntilChange || "Lock until I change it")
              : `${t.autoLockAfter || "Auto-lock after"}: ${lockTime} ${t.minutes || "minutes"}`
            }
          </Text>
        </View>

        {/* Attempt Counter */}
        {attempts > 0 && (
          <View style={[styles.attemptContainer, { backgroundColor: theme.colors.warning }]}>
            <Ionicons name="warning" size={20} color={theme.colors.textOnPrimary} />
            <Text style={[styles.attemptText, { color: theme.colors.textOnPrimary }, isRTL && styles.textRTL]}>
              {t.failedAttempts || "Failed attempts"}: {attempts}/3
            </Text>
          </View>
        )}

        {/* Unlock Button */}
        <TouchableOpacity 
          style={[styles.button, isAuthenticating && styles.buttonDisabled]}
          onPress={handleUnlock}
          activeOpacity={0.8}
          disabled={isAuthenticating || attempts >= 3}
        >
          <LinearGradient
            colors={[theme.colors.primary, theme.colors.primaryDark]}
            style={styles.buttonGradient}
          >
            <Ionicons 
              name="finger-print" 
              size={50} 
              color={theme.colors.textOnPrimary} 
            />
            <Text style={[styles.buttonText, { color: theme.colors.textOnPrimary }, isRTL && styles.textRTL]}>
              {isAuthenticating 
                ? (t.authenticating || "Authenticating...") 
                : (t.tapToUnlock || "Tap to Unlock")}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Change Lock Time Button */}
        <TouchableOpacity
          style={[styles.changeUntilButton, { backgroundColor: theme.colors.cardBackground, borderColor: theme.colors.cardBorder }]}
          onPress={() => setShowUntilModal(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="settings-outline" size={20} color={theme.colors.textSecondary} />
          <Text style={[styles.changeUntilText, { color: theme.colors.textSecondary }, isRTL && styles.textRTL]}>
            {t.changeLockTime || "Change Lock Time"}
          </Text>
        </TouchableOpacity>

        {/* Help Text */}
        <Text style={[styles.helpText, { color: theme.colors.textSecondary }, isRTL && styles.textRTL]}>
          {t.biometricHelp || "Use your fingerprint or face to unlock"}
        </Text>
      </View>

      {/* Lock Time Change Modal */}
      <Modal
        visible={showUntilModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowUntilModal(false)}
      >
        <View style={[modalStyles.overlay, { backgroundColor: theme.colors.overlay }]}>
          <View style={[modalStyles.box, { backgroundColor: theme.colors.modalBackground, borderColor: theme.colors.border }]}>
            <Text style={[modalStyles.title, { color: theme.colors.modalText }, isRTL && styles.textRTL]}>
              {t.selectLockTime || "Select Lock Time"}
            </Text>
            <Text style={[modalStyles.description, { color: theme.colors.textSecondary }, isRTL && styles.textRTL]}>
              {t.lockTimeChangeDesc || "Choose how long the app stays unlocked before requiring authentication again"}
            </Text>

            {[1, 5, 10, 15, 30, 60, "until_change"].map((m) => (
              <TouchableOpacity
                key={m}
                style={[
                  modalStyles.button,
                  { backgroundColor: theme.colors.cardBackground, borderColor: theme.colors.cardBorder },
                  lockTime === m && { backgroundColor: theme.colors.primary, borderColor: theme.colors.primaryLight }
                ]}
                onPress={() => handleUntilChange(m as number | "until_change")}
              >
                <Ionicons 
                  name={m === "until_change" ? "infinite" : "time"} 
                  size={20} 
                  color={lockTime === m ? theme.colors.textOnPrimary : theme.colors.textSecondary} 
                />
                <Text style={[
                  modalStyles.buttonText, 
                  { color: theme.colors.textSecondary },
                  lockTime === m && { color: theme.colors.textOnPrimary },
                  isRTL && styles.textRTL
                ]}>
                  {m === "until_change" 
                    ? (t.untilIChange || "Until I change it")
                    : `${m} ${t.minutes || "minutes"}`
                  }
                </Text>
                {lockTime === m && (
                  <Ionicons name="checkmark-circle" size={20} color={theme.colors.textOnPrimary} />
                )}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[modalStyles.cancel, { backgroundColor: theme.colors.cardBackground, borderColor: theme.colors.cardBorder }]}
              onPress={() => setShowUntilModal(false)}
            >
              <Text style={[modalStyles.cancelText, { color: theme.colors.textSecondary }, isRTL && styles.textRTL]}>
                {t.cancel || "Cancel"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  box: {
    width: "85%",
    maxWidth: 400,
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 8,
    textAlign: "center",
  },
  description: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 2,
    gap: 12,
  },
  buttonText: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  cancel: {
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
  },
  cancelText: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: '600',
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 40,
  },
  iconGlow: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    top: -25,
    left: -25,
    opacity: 0.1,
  },
  title: {
    fontSize: 36,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 40,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 12,
    gap: 8,
  },
  infoText: {
    fontSize: 14,
    fontWeight: '500',
  },
  attemptContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 20,
    gap: 8,
  },
  attemptText: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    marginTop: 30,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonGradient: {
    paddingVertical: 24,
    paddingHorizontal: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  changeUntilButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    gap: 8,
    borderWidth: 1,
  },
  changeUntilText: {
    fontSize: 14,
    fontWeight: '600',
  },
  helpText: {
    fontSize: 14,
    marginTop: 20,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  textRTL: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});