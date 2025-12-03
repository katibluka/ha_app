import { Card } from '@/src/components/Card';
import { SearchBar } from '@/src/components/SearchBar';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Veterinarian {
  id: number;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  distance: string;
  image: string;
}

export default function VeterinaryScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors } = theme;
  const [searchQuery, setSearchQuery] = useState('');

  const veterinarians: Veterinarian[] = [
    {
      id: 1,
      name: 'Dr. Sarah Johnson',
      specialty: t.dogCare || 'Dog Care Specialist',
      rating: 4.9,
      reviews: 127,
      distance: '1.2 km',
      image: 'https://placehold.co/100x100/4A90E2/FFFFFF?text=SJ',
    },
    {
      id: 2,
      name: 'Dr. Michael Chen',
      specialty: t.catCare || 'Cat Care Specialist',
      rating: 4.8,
      reviews: 98,
      distance: '2.5 km',
      image: 'https://placehold.co/100x100/50C878/FFFFFF?text=MC',
    },
    {
      id: 3,
      name: 'Dr. Emily Rodriguez',
      specialty: t.exoticPets || 'Exotic Pets Specialist',
      rating: 4.7,
      reviews: 76,
      distance: '3.1 km',
      image: 'https://placehold.co/100x100/FF6B6B/FFFFFF?text=ER',
    },
    {
      id: 4,
      name: 'Dr. James Wilson',
      specialty: t.emergencyCare || 'Emergency Care',
      rating: 4.9,
      reviews: 203,
      distance: '4.2 km',
      image: 'https://placehold.co/100x100/9B59B6/FFFFFF?text=JW',
    },
  ];

  const services = [
    {
      id: 'appointment',
      title: t.bookAppointment || 'Book Appointment',
      icon: 'calendar',
      color: colors.primary,
    },
    {
      id: 'consultation',
      title: t.onlineConsultation || 'Online Consultation',
      icon: 'video',
      color: colors.secondary,
    },
    {
      id: 'emergency',
      title: t.emergencyServices || 'Emergency Services',
      icon: 'alert-triangle',
      color: colors.error,
    },
    {
      id: 'prescription',
      title: t.prescriptionRefill || 'Prescription Refill',
      icon: 'file-text',
      color: colors.accent,
    },
  ];

  const handleVeterinarianPress = (vetId: number) => {
    router.push(`/veterinarian/${vetId}`);
  };

  const handleServicePress = (serviceId: string) => {
    router.push(`/veterinary/service/${serviceId}`);
  };

  const renderVeterinarian = ({ item }: { item: Veterinarian }) => (
    <Card 
      variant="elevated" 
      style={styles.vetCard}
      onPress={() => handleVeterinarianPress(item.id)}
    >
      <View style={styles.vetHeader}>
        <View style={[styles.vetImage, { backgroundColor: colors.surface }]}>
          <Text style={{ color: colors.textPrimary, fontSize: 24 }}>👤</Text>
        </View>
        <View style={styles.vetInfo}>
          <Text style={[styles.vetName, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={[styles.vetSpecialty, { color: colors.textSecondary }]}>
            {item.specialty}
          </Text>
          <View style={styles.vetRating}>
            <Feather name="star" size={16} color="#FFD700" />
            <Text style={[styles.ratingText, { color: colors.textPrimary }]}>
              {item.rating} ({item.reviews} {t.reviews || 'reviews'})
            </Text>
          </View>
        </View>
        <View style={styles.vetDistance}>
          <Feather name="map-pin" size={16} color={colors.textSecondary} />
          <Text style={[styles.distanceText, { color: colors.textSecondary }]}>
            {item.distance}
          </Text>
        </View>
      </View>
    </Card>
  );

  const renderService = ({ item }: { item: typeof services[0] }) => (
    <TouchableOpacity 
      style={[styles.serviceCard, { backgroundColor: item.color + '20' }]}
      onPress={() => handleServicePress(item.id)}
    >
      <View style={[styles.serviceIconContainer, { backgroundColor: item.color }]}>
        <Feather name={item.icon as any} size={24} color={colors.textOnPrimary} />
      </View>
      <Text style={[styles.serviceTitle, { color: colors.textPrimary }]}>
        {item.title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.veterinaryServices || 'Veterinary Services'}
        </Text>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={t.searchVets || "Search veterinarians..."}
          />
        </View>

        {/* Services */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.services || 'Services'}
          </Text>
          <View style={styles.servicesGrid}>
            {services.map(item => (
              <View key={item.id} style={styles.serviceItem}>
                {renderService({ item })}
              </View>
            ))}
          </View>
        </View>

        {/* Veterinarians */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {t.veterinarians || 'Veterinarians'}
          </Text>
          <View style={styles.vetsList}>
            {veterinarians.map(item => (
              <View key={item.id} style={styles.vetItem}>
                {renderVeterinarian({ item })}
              </View>
            ))}
          </View>
        </View>

        {/* Emergency Banner */}
        <Card variant="elevated" style={[styles.emergencyCard, { backgroundColor: colors.error + '20' }]}>
          <View style={styles.emergencyContent}>
            <Feather name="alert-triangle" size={32} color={colors.error} />
            <View style={styles.emergencyText}>
              <Text style={[styles.emergencyTitle, { color: colors.error }]}>
                {t.emergency || 'Emergency?'}
              </Text>
              <Text style={[styles.emergencyDescription, { color: colors.textPrimary }]}>
                {t.emergencyDescription || 'Call our 24/7 emergency hotline immediately'}
              </Text>
            </View>
            <TouchableOpacity 
              style={[styles.callButton, { backgroundColor: colors.error }]}
              onPress={() => router.push('/veterinary/emergency')}
            >
              <Text style={[styles.callButtonText, { color: colors.textOnPrimary }]}>
                {t.callNow || 'Call Now'}
              </Text>
            </TouchableOpacity>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  content: {
    paddingBottom: 24,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
  },
  serviceItem: {
    width: '50%',
    padding: 8,
  },
  serviceCard: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  serviceIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  vetsList: {
    paddingHorizontal: 16,
  },
  vetItem: {
    marginBottom: 16,
  },
  vetCard: {
    padding: 16,
  },
  vetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  vetImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  vetInfo: {
    flex: 1,
  },
  vetName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  vetSpecialty: {
    fontSize: 14,
    marginBottom: 4,
  },
  vetRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    marginLeft: 4,
  },
  vetDistance: {
    alignItems: 'center',
  },
  distanceText: {
    fontSize: 12,
    marginTop: 4,
  },
  emergencyCard: {
    marginHorizontal: 16,
    padding: 16,
  },
  emergencyContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emergencyText: {
    flex: 1,
    marginLeft: 16,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  emergencyDescription: {
    fontSize: 14,
  },
  callButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  callButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});