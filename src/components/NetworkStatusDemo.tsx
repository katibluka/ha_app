import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNetwork } from '../providers/NetworkProvider';
import { checkInternet, showErrorToast, showSuccessToast, showInfoToast } from '../core/network';

// NetworkStatusDemo component to demonstrate the network management system
export const NetworkStatusDemo: React.FC = () => {
  const { isConnected, isInternetReachable, type, checkConnection } = useNetwork();

  const handleCheckConnection = async () => {
    const status = await checkConnection();
    if (status) {
      showSuccessToast('You are connected to the internet!');
    } else {
      showErrorToast('No internet connection detected.');
    }
  };

  const handleShowInfo = () => {
    showInfoToast('This is an informational message');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Network Status</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.label}>Connected:</Text>
        <Text style={[styles.value, isConnected ? styles.connected : styles.disconnected]}>
          {isConnected ? 'Yes' : 'No'}
        </Text>
      </View>
      
      <View style={styles.statusContainer}>
        <Text style={styles.label}>Internet Reachable:</Text>
        <Text style={styles.value}>
          {isInternetReachable === null ? 'Unknown' : isInternetReachable ? 'Yes' : 'No'}
        </Text>
      </View>
      
      <View style={styles.statusContainer}>
        <Text style={styles.label}>Connection Type:</Text>
        <Text style={styles.value}>{type || 'Unknown'}</Text>
      </View>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={handleCheckConnection}>
          <Text style={styles.buttonText}>Check Connection</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.infoButton]} onPress={handleShowInfo}>
          <Text style={styles.buttonText}>Show Info Toast</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    margin: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
  },
  connected: {
    color: 'green',
    fontWeight: 'bold',
  },
  disconnected: {
    color: 'red',
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  button: {
    backgroundColor: '#1976d2',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 5,
  },
  infoButton: {
    backgroundColor: '#4caf50',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default NetworkStatusDemo;