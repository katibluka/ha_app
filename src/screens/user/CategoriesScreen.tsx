import { CategoryCard } from '@/src/components/CategoryCard';
import { SearchBar } from '@/src/components/SearchBar';
import { useLanguage } from '@/src/contexts/LanguageContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Category {
  id: number;
  title: string;
  image: string;
  itemCount: number;
}

export default function CategoriesScreen() {
  const router = useRouter();
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors } = theme;
  const [searchQuery, setSearchQuery] = useState('');

  const categories: Category[] = [
    {
      id: 1,
      title: 'Dog Food',
      image: 'https://placehold.co/100x100/4A90E2/FFFFFF?text=Dog+Food',
      itemCount: 42,
    },
    {
      id: 2,
      title: 'Cat Toys',
      image: 'https://placehold.co/100x100/50C878/FFFFFF?text=Cat+Toys',
      itemCount: 28,
    },
    {
      id: 3,
      title: 'Pet Beds',
      image: 'https://placehold.co/100x100/FF6B6B/FFFFFF?text=Beds',
      itemCount: 35,
    },
    {
      id: 4,
      title: 'Aquarium',
      image: 'https://placehold.co/100x100/1ABC9C/FFFFFF?text=Aquarium',
      itemCount: 19,
    },
    {
      id: 5,
      title: 'Bird Supplies',
      image: 'https://placehold.co/100x100/9B59B6/FFFFFF?text=Birds',
      itemCount: 23,
    },
    {
      id: 6,
      title: 'Grooming',
      image: 'https://placehold.co/100x100/F39C12/FFFFFF?text=Grooming',
      itemCount: 31,
    },
    {
      id: 7,
      title: 'Health Care',
      image: 'https://placehold.co/100x100/E74C3C/FFFFFF?text=Health',
      itemCount: 27,
    },
    {
      id: 8,
      title: 'Training',
      image: 'https://placehold.co/100x100/3498DB/FFFFFF?text=Train',
      itemCount: 18,
    },
  ];

  const handleCategoryPress = (categoryId: number) => {
    router.push(`/category/${categoryId}`);
  };

  const renderCategory = ({ item }: { item: Category }) => (
    <CategoryCard
      id={item.id}
      title={item.title}
      image={item.image}
      itemCount={item.itemCount}
      onPress={handleCategoryPress}
    />
  );

  return (
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {t.categories || 'Categories'}
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={t.searchCategories || "Search categories..."}
        />
      </View>

      {/* Categories List */}
      <FlatList
        data={categories}
        numColumns={2}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCategory}
        contentContainerStyle={styles.categoriesList}
        columnWrapperStyle={styles.categoriesRow}
        showsVerticalScrollIndicator={false}
      />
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
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  categoriesList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  categoriesRow: {
    justifyContent: 'space-between',
  },
});