import * as LocalAuthentication from "expo-local-authentication";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { AppState } from "react-native";

type LocalAuthContextType = {
  isEnabled: boolean;
  isLocked: boolean;
  lockTime: number | "until_change";
  authenticate: () => Promise<boolean>;
  toggleAuth: (enable: boolean) => Promise<void>;
  setLockTime: (min: number | "until_change") => Promise<void>;
  checkBiometricSupport: () => Promise<boolean>;
};

const LocalAuthContext = createContext<LocalAuthContextType | undefined>(undefined);

export const LocalAuthProvider = ({ children }: { children: ReactNode }) => {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTime, setLockTimeState] = useState<number | "until_change">(1);
  const [lastBackgroundTime, setLastBackgroundTime] = useState<number | null>(null);

  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const enabled = await SecureStore.getItemAsync("localAuthEnabled");
      const savedTime = await SecureStore.getItemAsync("localAuthTime");
      
      setIsEnabled(enabled === "true");
      
      if (savedTime === "until_change") {
        setLockTimeState("until_change");
      } else {
        setLockTimeState(savedTime ? Number(savedTime) : 1);
      }
    } catch (error) {
      console.error("Error loading auth settings:", error);
    }
  };

  const checkBiometricSupport = async (): Promise<boolean> => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      if (!compatible) {
        return false;
      }

      const enrolled = await LocalAuthentication.isEnrolledAsync();
      return enrolled;
    } catch (error) {
      console.error("Error checking biometric support:", error);
      return false;
    }
  };

  const authenticate = async (): Promise<boolean> => {
    try {
      const isSupported = await checkBiometricSupport();
      if (!isSupported) {
        console.warn("Biometric authentication not available");
        return false;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Verify your identity",
        fallbackLabel: "Use passcode",
        cancelLabel: "Cancel",
      });

      if (result.success) {
        setIsLocked(false);
        return true;
      }

      return false;
    } catch (error) {
      console.error("Authentication error:", error);
      return false;
    }
  };

  const toggleAuth = async (enable: boolean) => {
    try {
      if (enable) {
        // Check if biometric is available before enabling
        const isSupported = await checkBiometricSupport();
        if (!isSupported) {
          console.warn("Cannot enable: biometric authentication not available");
          return;
        }
      }

      setIsEnabled(enable);
      await SecureStore.setItemAsync("localAuthEnabled", enable.toString());
      
      if (!enable) {
        setIsLocked(false);
      }
    } catch (error) {
      console.error("Error toggling auth:", error);
    }
  };

  const setLockTime = async (min: number | "until_change") => {
    try {
      setLockTimeState(min);
      await SecureStore.setItemAsync("localAuthTime", min.toString());
    } catch (error) {
      console.error("Error setting lock time:", error);
    }
  };

  // AUTO LOCK - Monitor app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (!isEnabled) return;

      if (state === "background" || state === "inactive") {
        // App going to background
        setLastBackgroundTime(Date.now());
      }

      if (state === "active") {
        // App coming to foreground
        if (!lastBackgroundTime) return;

        // If "until_change" mode, always lock when coming back
        if (lockTime === "until_change") {
          setIsLocked(true);
          router.replace("/lockscreen");
          setLastBackgroundTime(null);
          return;
        }

        // Otherwise check time difference
        const timeDiff = (Date.now() - lastBackgroundTime) / 1000 / 60; // in minutes
        
        if (timeDiff >= lockTime) {
          setIsLocked(true);
          // Navigate to lock screen
          router.replace("/lockscreen");
        }
        
        // Reset background time
        setLastBackgroundTime(null);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [isEnabled, lockTime, lastBackgroundTime]);

  // Lock on first mount if auth is enabled
  useEffect(() => {
    if (isEnabled && !isLocked) {
      const checkInitialLock = async () => {
        // If "until_change" mode, always lock on app start
        if (lockTime === "until_change") {
          setIsLocked(true);
          router.replace("/lockscreen");
          return;
        }

        const lastUnlock = await SecureStore.getItemAsync("lastUnlockTime");
        if (lastUnlock) {
          const timeDiff = (Date.now() - Number(lastUnlock)) / 1000 / 60;
          if (timeDiff >= lockTime) {
            setIsLocked(true);
            router.replace("/lockscreen");
          }
        }
      };
      checkInitialLock();
    }
  }, []);

  // Save unlock time when unlocked
  useEffect(() => {
    if (!isLocked && isEnabled) {
      SecureStore.setItemAsync("lastUnlockTime", Date.now().toString());
    }
  }, [isLocked, isEnabled]);

  return (
    <LocalAuthContext.Provider
      value={{ 
        isEnabled, 
        isLocked, 
        lockTime, 
        authenticate, 
        toggleAuth, 
        setLockTime,
        checkBiometricSupport
      }}
    >
      {children}
    </LocalAuthContext.Provider>
  );
};

export const useLocalAuth = () => {
  const ctx = useContext(LocalAuthContext);
  if (!ctx) {
    throw new Error("useLocalAuth must be used inside LocalAuthProvider");
  }
  return ctx;
};