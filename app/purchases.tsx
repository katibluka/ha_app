import { useAppTheme } from '@/src/contexts/ThemeContext'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useMemo, useState } from 'react'
import { Alert, Dimensions, FlatList, Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import PawLoading from '@/clientComponent/loading'
import { getValueFor } from '@/clientComponent/token'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

import { useContextApp } from '@/src/contexts/AppContext'
import { Ionicons, MaterialIcons } from '@expo/vector-icons'
import { router } from 'expo-router'
import Animated, { FadeIn, FadeInDown, FadeInRight } from 'react-native-reanimated'
import Toast from 'react-native-toast-message'

const { width, height } = Dimensions.get('window')

type Purchases = {
  id: number
  product_id: number
  user_id: number
  name: string
  phone: string
  address: string
  amount: string
  status: 'Cancelled' | 'Completed' | 'Processing' | 'Pending'
  create_at: string
  resive_date?: string
}

type OrdersResponse = {
  success: boolean
  Information: string
  Purchases: Purchases[]
}

type FilterType = 'all' | 'today' | 'week' | 'month'

const MyOrders = () => {
  const queryClient = useQueryClient()
  const { loading, setloading } = useContextApp()
  const { theme } = useAppTheme()
  const { colors } = theme
  const [refreshing, setRefreshing] = useState(false)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<Purchases | null>(null)
  const [filterType, setFilterType] = useState<FilterType>('all')

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['getallpurchases'],
    queryFn: async () => {
      let thetocken = await getValueFor("thetoken")
      if (thetocken?.payload?.token && thetocken.succes) {
        return axios.get<OrdersResponse>(`http://${""}:4000/app/getallpurchases`, {
          headers: {
            Authorization: `Bearer ${thetocken?.payload?.token}`,
            'Content-Type': 'application/json',
          }
        })
      }
    },
  })
  const filteredOrders = useMemo(() => {
    const allOrders = data?.data?.Purchases || []

    if (filterType === 'all') {
      return allOrders
    }

    const now = new Date()
    let startDate: Date
    let endDate: Date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999)

    switch (filterType) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0)
        break
      case 'week':
        startDate = new Date(now)
        startDate.setDate(startDate.getDate() - 7)
        startDate.setHours(0, 0, 0, 0)
        break
      case 'month':
        startDate = new Date(now)
        startDate.setMonth(startDate.getMonth() - 1)
        startDate.setHours(0, 0, 0, 0)
        break
      default:
        return allOrders
    }

    return allOrders.filter(order => {
      const orderDate = new Date(order.create_at)
      return orderDate >= startDate && orderDate <= endDate
    })
  }, [data?.data?.Purchases, filterType])

  const handleDeletePurchase = (purchaseId: number, purchaseName: string) => {
    Alert.alert(
      'Delete Purchase',
      `Are you sure you want to delete purchase "${purchaseName}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // Handle deletion - add your API call here
            Toast.show({
              type: 'success',
              text1: 'Success',
              text2: 'Purchase deleted successfully',
            })
            setShowDetailsModal(false)
            setSelectedItem(null)
          },
        },
      ],
      { cancelable: true }
    )
  }

  const applyFilter = (type: FilterType) => {
    setFilterType(type)
    setShowFilterModal(false)
  }

  const clearFilter = () => {
    setFilterType('all')
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  useEffect(() => {
    setloading(false)
  }, [isLoading])

  if (loading || isLoading) {
    return <PawLoading />
  }

  const getStatusColor = (status: 'Cancelled' | 'Completed' | 'Processing' | 'Pending'): string => {
    switch (status) {
      case 'Pending':
        return '#FFA500'
      case 'Completed':
        return '#4CAF50'
      case 'Cancelled':
        return '#F44336'
      case 'Processing':
        return '#2196F3'
      default:
        return '#9E9E9E'
    }
  }

  const getStatusIcon = (status: 'Cancelled' | 'Completed' | 'Processing' | 'Pending'): any => {
    switch (status) {
      case 'Pending':
        return 'time-outline'
      case 'Completed':
        return 'checkmark-circle'
      case 'Cancelled':
        return 'close-circle'
      case 'Processing':
        return 'sync'
      default:
        return 'help-circle'
    }
  }

  const formatDate = (dateString?: string): string => {
    if (dateString) {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
    return ''
  }


  const renderOrder = ({ item, index }: { item: Purchases; index: number }) => (
    <Animated.View
      entering={FadeInDown.delay(index * 100).springify()}
      style={styles.orderCard}
    >
      <LinearGradient
        colors={['#ffffffff', '#ffffffff']}
        style={styles.cardGradient}
      >
        <TouchableOpacity
          onPress={() => {
            setSelectedItem(item)
            setShowDetailsModal(true)
          }}
          style={styles.cardHeader}
        >
          <View style={styles.orderIdContainer}>
            <MaterialIcons name="receipt-long" size={width * 0.05} color={""} />
            <Text style={styles.orderId}>Order #{item.id}</Text>
          </View>
          <View style={styles.orderInfoRow}>
            <Text style={styles.orderInfo}>{item.name}</Text>
            <Text style={styles.orderInfo}>x{item.amount}</Text>
          </View>
        </TouchableOpacity>
      </LinearGradient>
    </Animated.View>
  )

  return (
    <LinearGradient
      colors={["",""]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        {/* Header */}
        <Animated.View entering={FadeInRight.duration(500)} style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={width * 0.05} color={colors.white} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Ionicons name="cart-outline" size={width * 0.07} color={""} />
            <Text style={styles.headerTitle}>All Purchases</Text>
          </View>
          <TouchableOpacity onLongPress={()=>{ /* Removed for production */ }} style={styles.orderCount}>
            <Text style={styles.orderCountText}>{filteredOrders.length}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowFilterModal(true)}
            style={styles.filterButton}
            activeOpacity={0.7}
          >
            <Ionicons name="filter" size={width * 0.06} color={colors.white} />
            {filterType !== 'all' && (
              <View style={styles.filterBadge}>
                <View style={styles.filterBadgeDot} />
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* Active Filter Badge */}
        {filterType !== 'all' && (
          <Animated.View entering={FadeInDown} style={styles.activeFilterContainer}>
            <View style={styles.activeFilterBadge}>
              <Ionicons name="funnel" size={width * 0.04} color={""} />
              <Text style={styles.activeFilterText}>
                {filterType === 'today' && 'Today'}
                {filterType === 'week' && 'Last 7 Days'}
                {filterType === 'month' && 'Last 30 Days'}
              </Text>
              <TouchableOpacity onPress={clearFilter} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close-circle" size={width * 0.05} color={""} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <Animated.View entering={FadeInDown.delay(200)} style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="cart-outline" size={width * 0.15} color="rgba(255,255,255,0.3)" />
            </View>
            <Text style={styles.emptyTitle}>No Purchases Found</Text>
            <Text style={styles.emptySubtitle}>
              {filterType !== 'all'
                ? 'Try adjusting your filter settings'
                : 'Your Purchases history will appear here'}
            </Text>
          </Animated.View>
        ) : (
          <FlatList
            data={filteredOrders}
            renderItem={renderOrder}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#FFF"
                colors={[""]}
              />
            }
          />
        )}
      </SafeAreaView>

      {/* Details Modal */}
      {selectedItem && (
        <Modal
          visible={showDetailsModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => {
            setShowDetailsModal(false)
            setSelectedItem(null)
          }}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.detailsModalContent}>
              {/* Status Badge */}
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(selectedItem.status) + '20' }]}>
                <Text style={[styles.statusText, { color: getStatusColor(selectedItem.status) }]}>
                  {selectedItem.status}
                </Text>
                <Ionicons
                  name={getStatusIcon(selectedItem.status)}
                  size={width * 0.06}
                  color={getStatusColor(selectedItem.status)}
                />
              </View>

              <View style={styles.divider} />

              {/* Details Section */}
              <ScrollView style={styles.detailsSection} showsVerticalScrollIndicator={false}>
                {/* Product */}
                <View style={styles.detailRow}>
                  <View style={styles.iconBox}>
                    <Ionicons name="cube-outline" size={width * 0.045} color={""} />
                  </View>
                  <View style={styles.detailContent}>
                    <Text style={styles.detailLabel}>Product</Text>
                    <Text style={styles.detailValue}>{selectedItem.name}</Text>
                  </View>
                </View>

                {/* Quantity */}
                <View style={styles.detailRow}>
                  <View style={styles.iconBox}>
                    <MaterialIcons name="inventory-2" size={width * 0.045} color={''} />
                  </View>
                  <View style={styles.detailContent}>
                    <Text style={styles.detailLabel}>Quantity</Text>
                    <Text style={styles.detailValue}>{selectedItem.amount} item(s)</Text>
                  </View>
                </View>

                {/* Phone */}
                <View style={styles.detailRow}>
                  <View style={styles.iconBox}>
                    <Ionicons name="call-outline" size={width * 0.045} color="#4CAF50" />
                  </View>
                  <View style={styles.detailContent}>
                    <Text style={styles.detailLabel}>Phone</Text>
                    <Text style={styles.detailValue}>{selectedItem.phone}</Text>
                  </View>
                </View>

                {/* Address */}
                <View style={styles.detailRow}>
                  <View style={styles.iconBox}>
                    <Ionicons name="location-outline" size={width * 0.045} color="#FF6B6B" />
                  </View>
                  <View style={styles.detailContent}>
                    <Text style={styles.detailLabel}>Delivery Address</Text>
                    <Text style={styles.detailValue} numberOfLines={2}>{selectedItem.address}</Text>
                  </View>
                </View>

                {/* Order Date */}
                <View style={styles.detailRow}>
                  <View style={styles.iconBox}>
                    <Ionicons name="calendar-outline" size={width * 0.045} color="#9C27B0" />
                  </View>
                  <View style={styles.detailContent}>
                    <Text style={styles.detailLabel}>Order Date</Text>
                    <Text style={styles.detailValue}>{formatDate(selectedItem.create_at)}</Text>
                  </View>
                </View>

                {/* Pickup Date */}
                {selectedItem.resive_date && (
                  <View style={styles.detailRow}>
                    <View style={styles.iconBox}>
                      <Ionicons name="calendar-outline" size={width * 0.045} color="#00ff0dff" />
                    </View>
                    <View style={styles.detailContent}>
                      <Text style={styles.detailLabel}>Pickup Date</Text>
                      <Text style={styles.detailValue}>{formatDate(selectedItem.resive_date)}</Text>
                    </View>
                  </View>
                )}
              </ScrollView>

              {/* Footer Actions */}
              <View style={styles.cardFooter}>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeletePurchase(selectedItem.id, selectedItem.name)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#FF6B6B', '#EE5A52']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.deleteGradient}
                  >
                    <Ionicons name="trash-outline" size={width * 0.05} color="#FFF" />
                    <Text style={styles.deleteText}>Delete Purchase</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => {
                    setShowDetailsModal(false)
                    setSelectedItem(null)
                  }}
                >
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeIn.duration(300)} style={styles.filterModalContent}>
            <LinearGradient
              colors={['#FFFFFF', '#F8F9FA']}
              style={styles.modalGradient}
            >
              {/* Header */}
              <View style={styles.modalHeader}>
                <View style={styles.modalIconCircle}>
                  <Ionicons name="funnel" size={width * 0.08} color={""} />
                </View>
                <Text style={styles.modalTitle}>Filter Purchases</Text>
                <Text style={styles.modalSubtitle}>Choose a date range</Text>
              </View>

              {/* Filter Options */}
              <View style={styles.filterOptions}>
                {['all', 'today', 'week', 'month'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[styles.filterOption, filterType === type && styles.filterOptionActive]}
                    onPress={() => applyFilter(type as FilterType)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={
                        type === 'all'
                          ? 'list-outline'
                          : type === 'today'
                          ? 'today-outline'
                          : 'calendar-outline'
                      }
                      size={width * 0.06}
                      color={filterType === type ? '#FFF' : ''}
                    />
                    <Text
                      style={[
                        styles.filterOptionText,
                        filterType === type && styles.filterOptionTextActive
                      ]}
                    >
                      {type === 'all'
                        ? 'All Orders'
                        : type === 'today'
                        ? 'Today'
                        : type === 'week'
                        ? 'Last 7 Days'
                        : 'Last 30 Days'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Close Button */}
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowFilterModal(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelButtonText}>Close</Text>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>
    </LinearGradient>
  )
}

export default MyOrders

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: "space-around",
    alignItems: 'center',
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.03,
    flex: 1,
  },
  headerTitle: {
    fontSize: width * 0.055,
    fontWeight: '800',
    color: '#FFF',
  },
  orderCount: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.05,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    marginRight : width*.03,
  },
  orderCountText: {
    color: '#FFF',
    fontSize: width * 0.04,
    fontWeight: '700',
  },
  backButton: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: width * 0.05,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight : width*.03,
  },
  filterButton: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: width * 0.05,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#FFA500',
    borderRadius: width * 0.025,
    width: width * 0.04,
    height: width * 0.04,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2196F3',
  },
  filterBadgeDot: {
    width: width * 0.015,
    height: width * 0.015,
    borderRadius: width * 0.0075,
    backgroundColor: '#FFF',
  },
  activeFilterContainer: {
    paddingHorizontal: width * 0.05,
    marginBottom: height * 0.01,
  },
  activeFilterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.012,
    borderRadius: width * 0.06,
    gap: width * 0.02,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  activeFilterText: {
    flex: 1,
    fontSize: width * 0.036,
    fontWeight: '600',
    color: '#2D3748',
  },
  listContent: {
    paddingHorizontal: width * 0.05,
    paddingBottom: height * 0.02,
  },
  orderCard: {
    marginBottom: height * 0.02,
    borderRadius: width * 0.04,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  cardGradient: {
    padding: width * 0.04,
  },
  cardHeader: {
    gap: height * 0.015,
  },
  orderIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.02,
  },
  orderId: {
    fontSize: width * 0.045,
    fontWeight: '700',
    color: '#1A202C',
  },
  orderInfoRow: {
    flexDirection: 'row',
    gap: width * 0.05,
  },
  orderInfo: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#2D3748',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: width * 0.1,
  },
  emptyIconCircle: {
    width: width * 0.3,
    height: width * 0.3,
    borderRadius: width * 0.15,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.03,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  emptyTitle: {
    fontSize: width * 0.055,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: height * 0.01,
  },
  emptySubtitle: {
    fontSize: width * 0.04,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: width * 0.05,
  },
  detailsModalContent: {
    width: '100%',
    maxWidth: width * 0.95,
    maxHeight: height * 0.9,
    borderRadius: width * 0.05,
    backgroundColor: 'white',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.02,
  },
  statusBadge: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: width * 0.015,
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.04,
    marginBottom: height * 0.02,
  },
  statusText: {
    fontSize: width * 0.05,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginBottom: height * 0.015,
  },
  detailsSection: {
    gap: height * 0.012,
    maxHeight: height * 0.5,
    marginBottom: height * 0.02,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: width * 0.03,
    marginBottom: height * 0.01,
  },
  iconBox: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: width * 0.025,
    backgroundColor: '#F7FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailContent: {
    flex: 1,
    justifyContent: 'center',
  },
  detailLabel: {
    fontSize: width * 0.032,
    color: '#718096',
    marginBottom: height * 0.003,
  },
  detailValue: {
    fontSize: width * 0.038,
    fontWeight: '600',
    color: '#2D3748',
  },
  cardFooter: {
    marginTop: height * 0.02,
    paddingTop: height * 0.015,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: height * 0.01,
  },
  deleteButton: {
    borderRadius: width * 0.03,
    overflow: 'hidden',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  deleteGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    gap: width * 0.02,
  },
  deleteText: {
    color: '#FFF',
    fontSize: width * 0.035,
    fontWeight: '700',
  },
  closeButton: {
    backgroundColor: '#E2E8F0',
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: width * 0.04,
    fontWeight: '700',
    color: '#718096',
  },
  filterModalContent: {
    width: '100%',
    maxWidth: width * 0.9,
    borderRadius: width * 0.05,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalGradient: {
    padding: width * 0.06,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: height * 0.03,
  },
  modalIconCircle: {
    width: width * 0.2,
    height: width * 0.2,
    borderRadius: width * 0.1,
    backgroundColor: '#2196F320',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: height * 0.02,
  },
  modalTitle: {
    fontSize: width * 0.06,
    fontWeight: '800',
    color: '#1A202C',
    marginBottom: height * 0.005,
  },
  modalSubtitle: {
    fontSize: width * 0.038,
    color: '#718096',
    fontWeight: '500',
  },
  filterOptions: {
    gap: height * 0.015,
    marginBottom: height * 0.025,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
    borderRadius: width * 0.04,
    gap: width * 0.04,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  filterOptionActive: {
    backgroundColor: "",
    borderColor: "",
    shadowColor: "",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  filterOptionText: {
    fontSize: width * 0.042,
    fontWeight: '600',
    color: '#2D3748',
    flex: 1,
  },
  filterOptionTextActive: {
    color: '#FFF',
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: '#E2E8F0',
    paddingVertical: height * 0.018,
    borderRadius: width * 0.04,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: width * 0.042,
    fontWeight: '700',
    color: '#718096',
  },
})