import React from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { useNetwork } from '../providers/NetworkProvider';

// OfflineBanner component
export const OfflineBanner: React.FC = () => {
  const { isConnected } = useNetwork();
  
  if (isConnected) {
    return null;
  }

  return (
    <Animated.View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>📶</Text>
        <Text style={styles.text}>No internet connection</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 0 : 25,
    left: 0,
    right: 0,
    zIndex: 9999,
    backgroundColor: '#d32f2f',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  text: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default OfflineBanner;