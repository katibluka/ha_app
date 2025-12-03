import PawLoading from '@/clientComponent/loading';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { allcateroys, dataofcateroys } from '@/types/types';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get("window");

interface CategoryItemProps {
  item: allcateroys;
  index: number;
  onPress: (item: allcateroys) => void;
  pressid?: number;
  colors: any;
}

const CategoryItem: React.FC<CategoryItemProps> = ({ item, index, onPress, pressid, colors }) => {
  const isSelected = item.id === pressid;
  
  return (
    <TouchableOpacity 
      style={[
        styles.categoryItem,
        { 
          backgroundColor: isSelected 
            ? colors.cardBackground + 'CC' 
            : colors.cardBackground + '4D',
          borderColor: isSelected 
            ? colors.primary 
            : colors.border + '33'
        }
      ]}
      onPress={() => onPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.categoryContent}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + '1A' }]}>
          <Ionicons 
            name="paw" 
            size={width * 0.08} 
            color={isSelected ? colors.primary : colors.textSecondary} 
          />
        </View>
        
        <View style={styles.textContainer}>
          <Text style={[styles.categoryCode, { color: colors.textPrimary }]}>
            {item.code}
          </Text>
          {item.name_i18n && (
            <Text style={[styles.categoryName, { color: colors.textSecondary }]}>
              {item?.name_i18n.en}
            </Text>
          )}
        </View>

        {isSelected && (
          <View style={styles.selectedIndicator}>
            <Ionicons name="checkmark-circle" size={width * 0.06} color={colors.success} />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const Categories = () => {
  const { theme } = useAppTheme();
  const { colors, gradientColors } = theme;
  const [selectedId, setSelectedId] = useState(0);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["getallanimals"],
    queryFn: async () => {
      try {
        return await axios.get<dataofcateroys>(`http://localhost:4000/app/GetCategorys`);
      } catch (err) {
        throw new Error('Failed to fetch categories');
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const categoriesData = useMemo(() => data?.data.data ?? [], [data?.data.data]);

  const handleCategoryPress = (item: allcateroys) => {
    setSelectedId(item.id);
    router.push({
      pathname: "/categorygroups",
      params: {
        cat_id: item.id.toString(),
        animal: item.code,
      }
    });
  };

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconCircle, { 
        backgroundColor: colors.cardBackground + '33',
        borderColor: colors.border 
      }]}>
        <Ionicons 
          name="folder-open-outline" 
          size={width * 0.2} 
          color={colors.textSecondary + '80'} 
        />
      </View>
      <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
        No categories available
      </Text>
      <Text style={[styles.emptySubtext, { color: colors.textDisabled }]}>
        Check back later for updates
      </Text>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={[styles.headerIconBox, { backgroundColor: colors.cardBackground + '4D' }]}>
        <Ionicons name="grid" size={width * 0.1} color={colors.primary} />
      </View>
      <Text style={[styles.headerTitle, { color: colors.textOnPrimary }]}>
        Animals
      </Text>
      <Text style={[styles.headerSubtitle, { color: colors.textOnPrimary + 'CC' }]}>
        Choose your Animal
      </Text>
    </View>
  );

  if (error) {
    return (
      <LinearGradient colors={gradientColors} style={styles.container}>
        <SafeAreaView edges={["bottom", "top"]} style={styles.safeArea}>
          <View style={styles.errorContainer}>
            <View style={[styles.errorIconCircle, { 
              backgroundColor: colors.error + '1A',
              borderColor: colors.error + '33'
            }]}>
              <Ionicons 
                name="alert-circle" 
                size={width * 0.15} 
                color={colors.error} 
              />
            </View>
            <Text style={[styles.errorText, { color: colors.textOnPrimary }]}>
              Failed to load categories
            </Text>
            <Text style={[styles.errorSubtext, { color: colors.textOnPrimary + '99' }]}>
              Please check your connection and try again
            </Text>
            <TouchableOpacity 
              style={[styles.retryButton, { 
                backgroundColor: colors.cardBackground + '66',
                borderColor: colors.primary
              }]}
              onPress={() => refetch()}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={width * 0.05} color={colors.textOnPrimary} />
              <Text style={[styles.retryButtonText, { color: colors.textOnPrimary }]}>
                Retry
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (isLoading) {
    return <PawLoading />;
  }

  return (
    <LinearGradient 
      colors={gradientColors} 
      style={styles.container}
    >
      <SafeAreaView edges={["bottom", "top"]} style={styles.safeArea}>
        <FlatList
          data={categoriesData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item, index }) => (
            <CategoryItem 
              item={item} 
              index={index} 
              onPress={handleCategoryPress}
              pressid={selectedId}
              colors={colors}
            />
          )}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyComponent}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.flatListContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshing={isLoading}
        />
      </SafeAreaView>
    </LinearGradient>
  );
};

export default Categories;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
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
    paddingVertical: height * 0.02,
  },
  headerIconBox: {
    width: width * 0.2,
    height: width * 0.2,
    borderRadius: width * 0.1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.02,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  headerTitle: {
    fontSize: width * 0.08,
    fontWeight: 'bold',
    marginBottom: height * 0.01,
  },
  headerSubtitle: {
    fontSize: width * 0.04,
  },
  categoryItem: {
    borderRadius: width * 0.04,
    marginVertical: height * 0.008,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.02,
  },
  iconContainer: {
    width: width * 0.14,
    height: width * 0.14,
    borderRadius: width * 0.07,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: width * 0.04,
  },
  textContainer: {
    flex: 1,
  },
  categoryCode: {
    fontSize: width * 0.05,
    fontWeight: '600',
    textTransform: 'capitalize',
    marginBottom: 2,
  },
  categoryName: {
    fontSize: width * 0.035,
  },
  selectedIndicator: {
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
  emptyIconCircle: {
    width: width * 0.35,
    height: width * 0.35,
    borderRadius: width * 0.175,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    marginBottom: height * 0.03,
  },
  emptyText: {
    fontSize: width * 0.045,
    marginTop: height * 0.02,
    textAlign: 'center',
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: width * 0.035,
    marginTop: height * 0.01,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: width * 0.1,
  },
  errorIconCircle: {
    width: width * 0.3,
    height: width * 0.3,
    borderRadius: width * 0.15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    marginBottom: height * 0.03,
  },
  errorText: {
    fontSize: width * 0.05,
    marginTop: height * 0.02,
    marginBottom: height * 0.01,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  errorSubtext: {
    fontSize: width * 0.035,
    marginBottom: height * 0.03,
    textAlign: 'center',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.02,
    paddingHorizontal: width * 0.08,
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  retryButtonText: {
    fontSize: width * 0.04,
    fontWeight: '600',
  },
});