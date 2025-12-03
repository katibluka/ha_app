import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { NetworkStatusDemo } from './NetworkStatusDemo';
import { useNetwork } from '../providers/NetworkProvider';

// HomeScreenDemo component that demonstrates the network system in a real app context
export const HomeScreenDemo: React.FC = () => {
  const { isConnected } = useNetwork();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Network Management System Demo</Text>
      
      {!isConnected && (
        <View style={styles.offlineMessage}>
          <Text style={styles.offlineText}>You are currently offline</Text>
        </View>
      )}
      
      <NetworkStatusDemo />
      
      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>How It Works</Text>
        <Text style={styles.infoText}>
          This demo shows the network management system in action. The system provides:
        </Text>
        <Text style={styles.bulletPoint}>• Real-time network status monitoring</Text>
        <Text style={styles.bulletPoint}>• Automatic offline banner when disconnected</Text>
        <Text style={styles.bulletPoint}>• Manual connection checking</Text>
        <Text style={styles.bulletPoint}>• Cross-platform toast notifications</Text>
        <Text style={styles.bulletPoint}>• React Query integration</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#333',
  },
  offlineMessage: {
    backgroundColor: '#d32f2f',
    padding: 15,
    margin: 10,
    borderRadius: 5,
  },
  offlineText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  infoSection: {
    margin: 20,
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  infoText: {
    fontSize: 16,
    marginBottom: 10,
    color: '#666',
  },
  bulletPoint: {
    fontSize: 16,
    marginBottom: 5,
    color: '#666',
  },
});

export default HomeScreenDemo;