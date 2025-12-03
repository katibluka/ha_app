import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PawLoading from '@/clientComponent/loading';
import { allcateroys, dataofcateroys } from '@/types/types';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { router, useLocalSearchParams } from 'expo-router';

const { width, height } = Dimensions.get("window");

// Enhanced icon mapping with better logic
const getIconsanimals = (animalCode: string, index: number) => {
  // Map animal codes to appropriate icons
  const animalIconConfig: Record<string, { 
    name: string, 
    library: 'ionicons' | 'fontawesome',
    component: any 
  }> = {
    'dog': { 
      name: 'paw', 
      library: 'ionicons',
      component: Ionicons 
    },
    'cat': { 
      name: 'paw-outline', 
      library: 'ionicons',
      component: Ionicons 
    },
    'bird': { 
      name: 'airplane-outline', 
      library: 'ionicons',
      component: Ionicons 
    },
    'fish': { 
      name: 'fish-outline', 
      library: 'ionicons',
      component: Ionicons 
    },
    'rodent': { 
      name: 'ellipse-outline', 
      library: 'ionicons',
      component: Ionicons 
    },
    'horse': { 
      name: 'horse-head', 
      library: 'fontawesome',
      component: FontAwesome5
    }
  };

  // Get icon config or default to paw
  const iconConfig = animalIconConfig[animalCode?.toLowerCase()] || {
    name: 'paw',
    library: 'ionicons', 
    component: Ionicons
  };

  const IconComponent = iconConfig.component;
  
  return {
    icon: <IconComponent name={iconConfig.name as any} size={width * 0.08} color="white" />,
  };
};


interface CategoryItemProps {
  item: allcateroys; // Replace with your actual category type
  index: number;
  onPress: (item: allcateroys) => void;
  pressid?: number
}

const CategoryItem: React.FC<CategoryItemProps> = ({ item, index, onPress, pressid }) => (
  <TouchableOpacity 
    style={[styles.categoryItem, item.id !== pressid ? {backgroundColor: 'rgba(255,255,255,0.1)'} : {backgroundColor: 'rgba(255,255,255,0.5)'}]}
    onPress={() => onPress(item)}
    activeOpacity={0.7}
  >
    <View style={styles.categoryContent}>
      <View style={styles.iconContainer}>
        {getIconsanimals(item.code, index)?.icon}
      </View>
      
      <View style={styles.textContainer}>
        <Text style={styles.categoryCode}>{item.code}</Text>
        {item.name_i18n && (
          <Text style={styles.categoryName}>
            {item?.name_i18n.en}
          </Text>
        )}
      </View>
    </View>
  </TouchableOpacity>
);

const Categories = () => {
  let {name} = useLocalSearchParams<{name: string}>()
  const [first, setfirst] = useState(0)
  const { data, isLoading, error } = useQuery({
    queryKey: ["getallcategorys"],
    queryFn: async () => {
      try {
        return await axios.get<dataofcateroys>(`http://localhost:4000/app/GetCategorys`);
      } catch (err) {
        throw new Error('Failed to fetch categories');
      }
    },
    // staleTime: 5 * 60 * 1000, // 5 minutes
    // cacheTime: 10 * 60 * 1000, // 10 minutes
  });

  const categoriesData = useMemo(() => data?.data.data ?? [], [data?.data.data]);
  const handleCategoryPress = (item: allcateroys) => {
    setfirst(item.id)
    if (name) {
      router.push({
        pathname: "/shawingproducts",
        params: {
          categoryId: item.id.toString(),
          name: "show",
        }
      })
    } else {
      router.push({
        pathname: "/upcategory",
        params: {
          categoryId: item.id.toString(),
        }
      })
    }
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="folder-open-outline" size={width * 0.2} color="rgba(255,255,255,0.5)" />
      <Text style={styles.emptyText}>No categories available</Text>
    </View>
  );

  const renderHeader = () => 
  (
    name ? (
      <>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Categorys</Text>
          <Text style={styles.headerSubtitle}>Choose your categroy</Text>
        </View>
      </>
    ) : (
      <>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Categorys</Text>
          <Text style={styles.headerSubtitle}>Choose your category animal</Text>
        </View>
      </>
    )
  )
  

  if (error) {
    Alert.alert('Error', 'Failed to load categories. Please try again.');
    return (
      <SafeAreaView edges={["bottom", "top"]} style={styles.container}>
        <LinearGradient colors={["#00d2ff", "#3a7bd5"]} style={styles.headerContainer}>
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={width * 0.15} color="white" />
            <Text style={styles.errorText}>Failed to load categories</Text>
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={() => window.location.reload()} // Or use refetch from useQuery
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }
  
  if (isLoading) {
    return <PawLoading />
  }

  return (
    <SafeAreaView edges={["bottom", "top"]} style={styles.container}>
      <LinearGradient 
        colors={["#00d2ff", "#3a7bd5"]} 
        style={styles.headerContainer}
      >
        <FlatList
          data={categoriesData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item, index }) => (
            <CategoryItem 
              item={item} 
              index={index} 
              onPress={handleCategoryPress}
              pressid={first}
            />
          )}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyComponent}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.flatListContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshing={isLoading}
        />
      </LinearGradient>
    </SafeAreaView>
  );
};

export default Categories;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    flex: 1,
    paddingHorizontal: width * 0.05,
  },
  flatListContent: {
    paddingTop: height * 0.02,
    paddingBottom: height * 0.05,
  },
  header: {
    alignItems: 'center',
    marginBottom: height * 0.03,
  },
  headerTitle: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: height * 0.01,
  },
  headerSubtitle: {
    fontSize: width * 0.04,
    color: 'rgba(255,255,255,0.8)',
  },
  categoryItem: {
    borderRadius: width * 0.04,
    marginVertical: height * 0.008,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.02,
  },
  iconContainer: {
    marginRight: width * 0.04,
  },
  textContainer: {
    flex: 1,
  },
  categoryCode: {
    fontSize: width * 0.05,
    fontWeight: '600',
    color: '#fff',
    textTransform: 'capitalize',
  },
  categoryName: {
    fontSize: width * 0.035,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  statusContainer: {
    marginLeft: width * 0.02,
  },
  separator: {
    height: height * 0.005,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: height * 0.1,
  },
  emptyText: {
    fontSize: width * 0.045,
    color: 'rgba(255,255,255,0.6)',
    marginTop: height * 0.02,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: width * 0.05,
    color: '#fff',
    marginTop: height * 0.02,
    marginBottom: height * 0.03,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: width * 0.08,
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  retryButtonText: {
    color: '#fff',
    fontSize: width * 0.04,
    fontWeight: '600',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: height * 0.02,
    fontSize: width * 0.04,
  },
});