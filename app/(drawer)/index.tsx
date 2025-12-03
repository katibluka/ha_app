import PawLoading from '@/clientComponent/loading';
import HeaderComponentHomepage from '@/src/components/header/HeaderComponent';
import { useContextApp } from '@/src/contexts/AppContext';
import { useAppTheme } from '@/src/contexts/ThemeContext';
import { Fields, resutls } from '@/types/types';
import { AntDesign, MaterialIcons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { router } from 'expo-router';
import React, { useCallback, useEffect } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

export default function DrawerHomeScreen() {
    let { setloading, loading } = useContextApp();
    const { theme } = useAppTheme();
    const { colors, isDark: isDarkMode } = theme;
    const [refreshing, setRefreshing] = React.useState(false);
    const [searchTerm, setSearchTerm] = React.useState('');
    const { 
        data, 
        isLoading, 
        isError, 
        refetch 
    } = useQuery<resutls, Error, Fields[]>({
        queryKey: ['getalldata'],
        queryFn: async () => {
            const response = await axios.get<resutls>(`http://${""}:4000/app/getalldata`);
            return response.data;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
        gcTime: 1000 * 60 * 30, // 30 minutes
        retry: 2,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        select: (data) => data.data,
    });

    useEffect(() => {
        if (!isLoading) {
            setloading(false);
        }
    }, [isLoading]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        try {
            await refetch();
        } finally {
            setRefreshing(false);
        }
    }, [refetch]);

    const processedData = data ?? [] as Fields[];

    const renderEmptyState = () => (
        <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
            <MaterialIcons 
                name="pets" 
                size={width * 0.2} 
                color={colors.textSecondary} 
            />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No pets available at the moment
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                Check back later for new arrivals
            </Text>
        </View>
    );

    const renderErrorState = () => (
        <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
            <AntDesign 
                name="exclamation-circle" 
                size={width * 0.15} 
                color={colors.error} 
            />
            <Text style={[styles.errorText, { color: colors.textPrimary }]}>
                Something went wrong
            </Text>
            <Text style={[styles.errorSubtext, { color: colors.textSecondary }]}>
                We couldn&apos;t load the pet listings
            </Text>
            <TouchableOpacity 
                style={[styles.retryButton, { backgroundColor: colors.primary }]}
                onPress={() => refetch()}
            >
                <Text style={[styles.retryButtonText, { color: colors.textOnPrimary }]}>
                    Try Again
                </Text>
            </TouchableOpacity>
        </View>
    );

    const renderItem = useCallback(({ item, index }: { item: any; index: number }) => (
        <Animated.View
            style={[styles.card, { 
                backgroundColor: colors.cardBackground, 
                borderColor: colors.cardBorder,
                shadowColor: isDarkMode ? colors.white : colors.black,
            }]}
            entering={FadeInDown.delay(index * 100)}
        >
            <TouchableOpacity 
                onPress={() =>
                    router.push({
                        pathname: '/deatails',
                        params: { query: item.id },
                    })
                }
                activeOpacity={0.8}
            >
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: item.image }}
                        style={styles.image}
                        resizeMode="cover"
                    />
                    <View style={[styles.badge, { backgroundColor: colors.primary }]}>
                        <Text style={[styles.badgeText, { color: colors.textOnPrimary }]}>
                            {item.animal_id}
                        </Text>
                    </View>
                </View>

                <View style={[styles.infoContainer, { backgroundColor: colors.cardBackground }]}>
                    <Text 
                        style={[styles.name, { color: colors.textPrimary }]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {(item?.title_i18n?.en?.length ?? 0) > 20
                            ? item?.title_i18n?.en?.substring(0, 20) + '...'
                            : item?.title_i18n?.en}
                    </Text>
                    
                    <View style={styles.ratingContainer}>
                        <AntDesign
                            name="star"
                            size={width * 0.04}
                            color={colors.warning}
                        />
                        <Text style={[styles.rating, { color: colors.textSecondary }]}>
                            {item.stars} ({item.review_count || 0})
                        </Text>
                    </View>
                    
                    <View style={styles.footerContainer}>
                        <Text style={[styles.price, { color: colors.primary }]}>
                            {item.price ? `$${item.price}` : 'Free Adoption'}
                        </Text>
                        <TouchableOpacity 
                            style={[styles.heartButton, { backgroundColor: colors.cardBackground }]}
                            onPress={() => { /* Favorite functionality */ }}
                        >
                            <AntDesign 
                                name="heart" 
                                size={width * 0.045} 
                                color={colors.textSecondary} 
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    ), [colors, isDarkMode]);

    if (isError) {
        return (
            <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['bottom']}>
                {renderErrorState()}
            </SafeAreaView>
        );
    }

    if (loading && processedData.length === 0) {
        return <PawLoading />;
    }

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['bottom']}>
            <FlatList
                data={processedData}
                ListHeaderComponent={<HeaderComponentHomepage />}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                numColumns={2}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[colors.primary]}
                        tintColor={colors.primary}
                        progressBackgroundColor={colors.cardBackground}
                    />
                }
                ListEmptyComponent={processedData.length === 0 ? renderEmptyState : null}
                initialNumToRender={6}
                maxToRenderPerBatch={4}
                windowSize={3}
                removeClippedSubviews={true}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
    },
    listContent: {
        paddingBottom: height * 0.02,
    },
    card: {
        width: width * 0.46,
        borderRadius: width * 0.06,
        borderWidth: width * 0.004,
        margin: width * 0.02,
        overflow: 'hidden',
        elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
    },
    imageContainer: {
        width: '100%',
        height: height * 0.18,
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    badge: {
        position: 'absolute',
        top: width * 0.03,
        right: width * 0.03,
        paddingHorizontal: width * 0.02,
        paddingVertical: width * 0.01,
        borderRadius: width * 0.02,
        minWidth: width * 0.15,
        alignItems: 'center',
    },
    badgeText: {
        fontSize: width * 0.025,
        fontWeight: '600',
    },
    infoContainer: {
        padding: width * 0.03,
    },
    name: {
        fontSize: width * 0.042,
        fontWeight: '700',
        marginBottom: height * 0.005,
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: height * 0.01,
    },
    rating: {
        fontSize: width * 0.032,
        marginLeft: width * 0.02,
    },
    footerContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: height * 0.01,
    },
    price: {
        fontSize: width * 0.04,
        fontWeight: '700',
    },
    heartButton: {
        width: width * 0.08,
        height: width * 0.08,
        borderRadius: width * 0.04,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 1 },
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: height * 0.1,
        paddingHorizontal: width * 0.1,
    },
    emptyText: {
        fontSize: width * 0.05,
        fontWeight: '600',
        marginTop: height * 0.02,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: width * 0.035,
        marginTop: height * 0.01,
        textAlign: 'center',
        lineHeight: width * 0.05,
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: width * 0.1,
    },
    errorText: {
        fontSize: width * 0.05,
        fontWeight: '600',
        marginTop: height * 0.02,
        textAlign: 'center',
    },
    errorSubtext: {
        fontSize: width * 0.035,
        marginTop: height * 0.01,
        textAlign: 'center',
        lineHeight: width * 0.05,
    },
    retryButton: {
        marginTop: height * 0.03,
        paddingHorizontal: width * 0.08,
        paddingVertical: height * 0.015,
        borderRadius: width * 0.02,
    },
    retryButtonText: {
        fontSize: width * 0.04,
        fontWeight: '600',
    },
});