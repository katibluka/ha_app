import PawLoading from '@/clientComponent/loading'
import { getValueFor } from '@/clientComponent/token'
import { useContextApp } from '@/src/contexts/AppContext'
import { useAppTheme } from '@/src/contexts/ThemeContext'
import { FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import React, { useMemo, useState } from 'react'
import {
  Alert,
  Dimensions,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native'
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'

const { width, height } = Dimensions.get('window')

type Order = {
  id: number
  product_id: number
  user_id: number
  name: string
  phone: string
  address: string
  amount: string
  status: 'Cancelled' | 'Completed' | 'Processing' | 'Pending'
  create_at: string
  resive_date: string
  price: number
  image: string
}

type OrdersResponse = {
  success: boolean
  Information: string
  orders: Order[]
}

type FilterType = 'all' | 'today' | 'week' | 'month' | 'custom'

const MyOrders = () => {
  const { theme } = useAppTheme()
  const { colors } = theme
  
  const queryClient = useQueryClient()
  const { loading, setloading } = useContextApp()
  const [refreshing, setRefreshing] = useState(false)
  const [showChangestatusModal, setShowChangestatusModal] = useState(false)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [showdeatailsoforders, setShowdeatailsoforders] = useState(false)
  const [selectconfirmorder, setSelectconfirmorder] = useState<'Cancelled' | 'Completed' | 'Processing' | 'Pending'>()
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [item, setitem] = useState<Order | null>(null)
  
  // Filter states
  const [filterType, setFilterType] = useState<FilterType>('all')
  const [customStartDate, setCustomStartDate] = useState(new Date())
  const [customEndDate, setCustomEndDate] = useState(new Date())
  const [customEndDateadmin, setCustomEndDateadmin] = useState(new Date())
  const [showStartDatePicker, setShowStartDatePicker] = useState(false)
  const [showEndDatePicker, setShowEndDatePicker] = useState(false)
  const [showEndDatePickerfroadmin, setShowEndDatePickerfroadmin] = useState(false)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['getallorders'],
    queryFn: async () => {
      let thetocken = await getValueFor("thetoken")
      if (thetocken?.payload?.token && thetocken.succes) {
        return axios.get<OrdersResponse>(`http://localhost:4000/app/getordersbyadmins`, {
          headers: {
            Authorization: `Bearer ${thetocken?.payload?.token}`,
            'Content-Type': 'application/json',
          }
        })
      }
    }
  })

  const filteredOrders = useMemo(() => {
    const allOrders = data?.data?.orders || []
    if (filterType === 'all') return allOrders

    const now = new Date()
    let startDate: Date
    let endDate: Date = new Date(now.setHours(23, 59, 59, 999))

    switch (filterType) {
      case 'today':
        startDate = new Date(now.setHours(0, 0, 0, 0))
        break
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7))
        startDate.setHours(0, 0, 0, 0)
        break
      case 'month':
        startDate = new Date(now.setMonth(now.getMonth() - 1))
        startDate.setHours(0, 0, 0, 0)
        break
      case 'custom':
        startDate = new Date(customStartDate.setHours(0, 0, 0, 0))
        endDate = new Date(customEndDate.setHours(23, 59, 59, 999))
        break
      default:
        return allOrders
    }

    return allOrders.filter(order => {
      const orderDate = new Date(order.create_at)
      return orderDate >= startDate && orderDate <= endDate
    })
  }, [data?.data?.orders, filterType, customStartDate, customEndDate])

  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, newStatus, endday }: { orderId?: number, newStatus?: string, endday?: Date }) => {
      let thetocken = await getValueFor("thetoken")
      return axios.put(`http://localhost:4000/app/updateorderstatus/${orderId}`, 
        { status: newStatus, dateend: endday },
        {
          headers: {
            Authorization: `Bearer ${thetocken?.payload?.token}`,
            'Content-Type': 'application/json',
          }
        }
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['getallorders'] })
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Order status updated successfully',
      })
      setShowChangestatusModal(false)
      setShowdeatailsoforders(false)
      setSelectedOrder(null)
    },
    onError: () => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to update order status',
      })
    }
  })

  const handleStatusChange = (newStatus: 'Cancelled' | 'Completed' | 'Processing' | 'Pending') => {
    if (newStatus) setSelectconfirmorder(newStatus)
    if (newStatus !== "Processing") {
      updateStatusMutation.mutate({ orderId: selectedOrder?.id, newStatus })
    }
  }

  const deleteMutation = useMutation({
    mutationFn: async (orderId: number) => {
      let thetocken = await getValueFor("thetoken")
      return axios.delete(`http://localhost:4000/app/deleteorder/${orderId}`, {
        headers: {
          Authorization: `Bearer ${thetocken?.payload?.token}`,
          'Content-Type': 'application/json',
        }
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['getallorders'] })
      Toast.show({ type: 'success', text1: 'Success', text2: 'Order deleted successfully' })
    },
    onError: () => {
      Toast.show({ type: 'error', text1: 'Error', text2: 'Failed to delete order' })
    }
  })

  const handleDelete = (orderId: number, orderName: string) => {
    Alert.alert(
      'Delete Order',
      `Are you sure you want to delete order "${orderName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate(orderId) }
      ],
      { cancelable: true }
    )
  }

  const applyFilter = (type: FilterType) => {
    setFilterType(type)
    if (type !== 'custom') setShowFilterModal(false)
  }

  const applyCustomFilter = () => {
    if (customStartDate > customEndDate) {
      Toast.show({ type: 'error', text1: 'Invalid Date Range', text2: 'Start date must be before end date' })
      return
    }
    setFilterType('custom')
    setShowFilterModal(false)
  }

  const clearFilter = () => {
    setFilterType('all')
    setShowFilterModal(false)
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }

  if (loading || isLoading) return <PawLoading />

  const getStatusColor = (status: Order['status']) => {
    const statusColors = {
      'Pending': colors.warning || '#FFA500',
      'Completed': colors.success || '#4CAF50',
      'Cancelled': colors.error || '#F44336',
      'Processing': colors.info || '#2196F3'
    }
    return statusColors[status] || colors.textSecondary || '#718096'
  }

  const getStatusIcon = (status: Order['status']) => {
    const icons = {
      'Pending': 'time-outline',
      'Completed': 'checkmark-circle',
      'Cancelled': 'close-circle',
      'Processing': 'sync'
    }
    return icons[status] || 'help-circle'
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    })
  }

  const formatDateShort = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const renderOrder = ({ item, index }: { item: Order; index: number }) => {
    // Create gradient colors as a tuple literal to satisfy LinearGradient type requirements
    const gradientColors: readonly [string, string] = item.status === "Processing" 
      ? [colors.primary, colors.background]
      : item.status === "Completed"
      ? [colors.success || '#4CAF50', colors.background]
      : [colors.background, colors.backgroundSecondary || colors.background]

    return (
      <Animated.View entering={FadeInDown.delay(index * 100).springify()} style={styles.orderCard}>
        <LinearGradient colors={gradientColors} style={styles.cardGradient}>
          <TouchableOpacity 
            onPress={() => { setShowdeatailsoforders(true); setitem(item) }} 
            style={styles.cardHeader}
          >
            <View style={styles.orderIdContainer}>
              <MaterialIcons name="receipt-long" size={width * 0.05} color={colors.primary} />
              <Text style={[styles.orderId, { color: colors.textPrimary }]}>Order #{item.id}</Text>
            </View>
            <Text style={{ color: colors.textPrimary }}>{item.name}</Text>
            <Text style={{ color: colors.textPrimary }}>X{item.amount}</Text>
            <Text style={{ color: colors.textPrimary }}>{item.price}</Text>
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>
    )
  }

  const statusOptions = [
    { value: 'Pending' as const, label: 'Pending', icon: 'clock-outline', color: '#FFA500' },
    { value: 'Processing' as const, label: 'Processing', icon: 'sync', color: '#2196F3' },
    { value: 'Completed' as const, label: 'Completed', icon: 'checkmark-circle', color: '#4CAF50' },
    { value: 'Cancelled' as const, label: 'Cancelled', icon: 'close-circle', color: '#F44336' },
  ]

  return (
    <LinearGradient colors={[colors.primary, colors.primaryDark || colors.primary, colors.primary]} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <Animated.View entering={FadeInRight.duration(500)} style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={width * 0.06} color={colors.white || '#FFF'} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <FontAwesome5 name="shopping-bag" size={width * 0.07} color="#FFF" />
            <Text style={styles.headerTitle}>All Orders</Text>
          </View>
          <View style={styles.orderCount}>
            <Text style={styles.orderCountText}>{filteredOrders.length}</Text>
          </View>
          <TouchableOpacity onPress={() => setShowFilterModal(true)} style={styles.filterButton} activeOpacity={0.7}>
            <Ionicons name="filter" size={width * 0.06} color={colors.white || '#FFF'} />
            {filterType !== 'all' && (
              <View style={styles.filterBadge}><View style={styles.filterBadgeDot} /></View>
            )}
          </TouchableOpacity>
        </Animated.View>

        {filterType !== 'all' && (
          <Animated.View entering={FadeInDown} style={styles.activeFilterContainer}>
            <View style={styles.activeFilterBadge}>
              <Ionicons name="funnel" size={width * 0.04} color={colors.primary} />
              <Text style={[styles.activeFilterText, { color: colors.textPrimary }]}>
                {filterType === 'today' && 'Today'}
                {filterType === 'week' && 'Last 7 Days'}
                {filterType === 'month' && 'Last 30 Days'}
                {filterType === 'custom' && `${formatDateShort(customStartDate)} - ${formatDateShort(customEndDate)}`}
              </Text>
              <TouchableOpacity onPress={clearFilter} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close-circle" size={width * 0.05} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        {filteredOrders.length === 0 ? (
          <Animated.View entering={FadeInDown.delay(200)} style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="cart-outline" size={width * 0.15} color="rgba(255,255,255,0.3)" />
            </View>
            <Text style={styles.emptyTitle}>No Orders Found</Text>
            <Text style={styles.emptySubtitle}>
              {filterType !== 'all' ? 'Try adjusting your filter settings' : 'Your order history will appear here'}
            </Text>
          </Animated.View>
        ) : (
          <FlatList
            data={filteredOrders}
            renderItem={renderOrder}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FFF" colors={[colors.primary]} />}
          />
        )}
      </SafeAreaView>

      {/* Status Change Modal - Continues in styles */}
    </LinearGradient>
  )
}

export default MyOrders

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
  },
  headerContent: { flexDirection: 'row', alignItems: 'center', gap: width * 0.03 },
  headerTitle: { fontSize: width * 0.065, fontWeight: '800', color: '#FFF' },
  orderCount: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.05,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  orderCountText: { color: '#FFF', fontSize: width * 0.04, fontWeight: '700' },
  listContent: { paddingHorizontal: width * 0.05, paddingBottom: height * 0.02 },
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
  cardGradient: { padding: width * 0.04 },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.015,
  },
  orderIdContainer: { flexDirection: 'row', alignItems: 'center', gap: width * 0.02 },
  orderId: { fontSize: width * 0.045, fontWeight: '700', color: '#1A202C' },
  statusBadge: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: width * 0.015,
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.04,
  },
  statusText: { fontSize: width * 0.05, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#E2E8F0', marginBottom: height * 0.015 },
  detailsSection: { gap: height * 0.012, paddingHorizontal: width * 0.04 },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: width * 0.03 },
  iconBox: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: width * 0.025,
    backgroundColor: '#F7FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailContent: { flex: 1, justifyContent: 'center' },
  detailLabel: { fontSize: width * 0.032, color: '#718096', marginBottom: height * 0.003 },
  detailValue: { fontSize: width * 0.038, fontWeight: '600', color: '#2D3748' },
  cardFooter: {
    marginTop: height * 0.02,
    paddingTop: height * 0.015,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtons: { gap: width * 0.03 },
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
  emptyTitle: { fontSize: width * 0.055, fontWeight: '800', color: '#FFF', marginBottom: height * 0.01 },
  emptySubtitle: { fontSize: width * 0.04, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  backButton: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: width * 0.05,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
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
  filterBadgeDot: { width: width * 0.015, height: width * 0.015, borderRadius: width * 0.0075, backgroundColor: '#FFF' },
  activeFilterContainer: { paddingHorizontal: width * 0.05, marginBottom: height * 0.01 },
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
  activeFilterText: { flex: 1, fontSize: width * 0.036, fontWeight: '600', color: '#2D3748' },
})
