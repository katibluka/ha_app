// Removed old color import
import PawLoading from '@/clientComponent/loading'
import { getValueFor } from '@/clientComponent/token'
import { useContextApp } from '@/src/contexts/AppContext'
import { useAppTheme } from '@/src/contexts/ThemeContext'
import { FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons'
import DateTimePicker from '@react-native-community/datetimepicker'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import React, { useEffect, useMemo, useState } from 'react'
import { Alert, Dimensions, FlatList, Image, Modal, Platform, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import Animated, { FadeIn, FadeInDown, FadeInRight } from 'react-native-reanimated'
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
  create_at: string,
  resive_date : string,
  price : number,
  image : string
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
  const [customEndDateadmin, setCustomEndDateadmin] = useState(new Date())
  const [customStartDateadmin, setCustomStartDateadmin] = useState(new Date())
  const [customEndDate, setCustomEndDate] = useState(new Date())
  const [showStartDatePicker, setShowStartDatePicker] = useState(false)
  const [showEndDatePicker, setShowEndDatePicker] = useState(false)
  const [showStartDatePickerfroadmin, setShowStartDatePickerfroadmin] = useState(false)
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

  // Filter orders based on selected date range
  const filteredOrders = useMemo(() => {
    const allOrders = data?.data?.orders || []
    
    if (filterType === 'all') {
      return allOrders
    }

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

  // Status update mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ orderId, newStatus ,endday}: { orderId?: number, newStatus?: string,endday?:Date }) => {
      let thetocken = await getValueFor("thetoken")
      return axios.put(`http://localhost:4000/app/updateorderstatus/${orderId}`, 
        { status: newStatus ,dateend: endday},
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
    if (newStatus) {
       setSelectconfirmorder(newStatus)
      }
      if (newStatus !== "Processing") {
        // console.log(newStatus)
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
      Toast.show({
        type: 'success',
        text1: 'Success',
        text2: 'Order deleted successfully',
      })
    },
    onError: () => {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to delete order',
      })
    }
  })

  const handleDelete = (orderId: number, orderName: string) => {
    Alert.alert(
      'Delete Order',
      `Are you sure you want to delete order "${orderName}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(orderId),
        }
      ],
      { cancelable: true }
    )
  }

  const applyFilter = (type: FilterType) => {
    setFilterType(type)
    if (type !== 'custom') {
      setShowFilterModal(false)
    }
  }

  const applyCustomFilter = () => {
    if (customStartDate > customEndDate) {
      Toast.show({
        type: 'error',
        text1: 'Invalid Date Range',
        text2: 'Start date must be before end date',
      })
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

  useEffect(() => {
    setloading(false);
  }, [isLoading]);

  if (loading || isLoading) {
    return <PawLoading />
  }

  const getStatusColor = (status: 'Cancelled' | 'Completed' | 'Processing' | 'Pending') => {
    switch (status) {
      case 'Pending':
        return colors.warning
      case 'Completed':
        return colors.success
      case 'Cancelled':
        return colors.error
      case 'Processing':
        return colors.info
      default:
        return colors.textSecondary
    }
  }

  const getStatusIcon = (status: 'Cancelled' | 'Completed' | 'Processing' | 'Pending') => {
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

  const formatDate = (dateString?: string) => {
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
  }

  const formatDateShort = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const renderOrder = ({ item, index }: { item: Order; index: number }) => {
    if (item?.status === "Processing") {
      return (
        <Animated.View
          entering={FadeInDown.delay(index * 100).springify()}
          style={styles.orderCard}
        >
          <LinearGradient
            colors={[colors.primary, colors.background]}
            style={styles.cardGradient}
          >
            {/* Header */}
            <TouchableOpacity onPress={()=>{
              setShowdeatailsoforders(true)
              setitem(item)
            }} style={styles.cardHeader}>
              <View style={styles.orderIdContainer}>
                <MaterialIcons name="receipt-long" size={width * 0.05} color={colors.primary} />
                <Text style={[styles.orderId, { color: colors.textPrimary }]}>Order #{item.id}</Text>
              </View>
              <View>
                <Text style={{ color: colors.textPrimary }}>{item.name}</Text>
              </View>
              <View>
                <Text style={{ color: colors.textPrimary }}>X{item.amount}</Text>
              </View>
              <View>
                <Text style={{ color: colors.textPrimary }}>{item.price}</Text>
              </View>
            </TouchableOpacity>
            
            {/* Divider */}
          </LinearGradient>
        </Animated.View>
      )
    }
    
    if (item?.status === "Completed") {
      return (
        <Animated.View
          entering={FadeInDown.delay(index * 100).springify()}
          style={styles.orderCard}
        >
          <LinearGradient
            colors={[colors.success, colors.background]}
            style={styles.cardGradient}
          >
            {/* Header */}
            <TouchableOpacity onPress={()=>{
              setShowdeatailsoforders(true)
              setitem(item)
            }} style={styles.cardHeader}>
              <View style={styles.orderIdContainer}>
                <MaterialIcons name="receipt-long" size={width * 0.05} color={colors.primary} />
                <Text style={[styles.orderId, { color: colors.textPrimary }]}>Order #{item.id}</Text>
              </View>
              <View>
                <Text style={{ color: colors.textPrimary }}>{item.name}</Text>
              </View>
              <View>
                <Text style={{ color: colors.textPrimary }}>X{item.amount}</Text>
              </View>
              <View>
                <Text style={{ color: colors.textPrimary }}>{item.price}</Text>
              </View>
            </TouchableOpacity>
            
            {/* Divider */}
          </LinearGradient>
        </Animated.View>
      )
    } else {
      return (
        <Animated.View
          entering={FadeInDown.delay(index * 100).springify()}
          style={styles.orderCard}
        >
          <LinearGradient
            colors={[colors.background, colors.backgroundSecondary]}
            style={styles.cardGradient}
          >
            {/* Header */}
            <TouchableOpacity onPress={()=>{
              setShowdeatailsoforders(true)
              setitem(item)
            }} style={styles.cardHeader}>
              <View style={styles.orderIdContainer}>
                <MaterialIcons name="receipt-long" size={width * 0.05} color={colors.primary} />
                <Text style={[styles.orderId, { color: colors.textPrimary }]}>Order #{item.id}</Text>
              </View>
              <View>
                <Text style={{ color: colors.textPrimary }}>{item.name}</Text>
              </View>
              <View>
                <Text style={{ color: colors.textPrimary }}>X{item.amount}</Text>
              </View>
              <View>
                <Text style={{ color: colors.textPrimary }}>{item.price}</Text>
              </View>
            </TouchableOpacity>
            
            {/* Divider */}
          </LinearGradient>
        </Animated.View>
      )
    }
  }

  const statusOptions :{
    value : 'Cancelled' | 'Completed' | 'Processing' | 'Pending',
    label : 'Cancelled' | 'Completed' | 'Processing' | 'Pending',
    icon : string,
    color : string
  }[] = [
    { value: 'Pending', label: 'Pending', icon: 'clock-outline', color: '#FFA500' },
    { value: 'Processing', label: 'Processing', icon: 'sync', color: '#2196F3' },
    { value: 'Completed', label: 'Completed', icon: 'checkmark-circle', color: '#4CAF50' },
    { value: 'Cancelled', label: 'Cancelled', icon: 'close-circle', color: '#F44336' },
  ]

  return (
    <LinearGradient
      colors={[colors.primary, colors.primaryDark, colors.primary]}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.safeArea} edges={["top","bottom"]}>
        {/* Header */}
        <Animated.View entering={FadeInRight.duration(500)} style={styles.header}>
          <TouchableOpacity 
            onPress={() => router.back()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={width * 0.06} color={colors.white} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <FontAwesome5 name="shopping-bag" size={width * 0.07} color="#FFF" />
            <Text style={styles.headerTitle}>All Orders</Text>
          </View>
          <View style={styles.orderCount}>
            <Text style={styles.orderCountText}>{filteredOrders.length}</Text>
          </View>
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
              <Ionicons name="funnel" size={width * 0.04} color={colors.primary} />
              <Text style={styles.activeFilterText}>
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

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <Animated.View entering={FadeInDown.delay(200)} style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="cart-outline" size={width * 0.15} color="rgba(255,255,255,0.3)" />
            </View>
            <Text style={styles.emptyTitle}>No Orders Found</Text>
            <Text style={styles.emptySubtitle}>
              {filterType !== 'all' 
                ? 'Try adjusting your filter settings' 
                : 'Your order history will appear here'}
            </Text>
          </Animated.View>
        ) : (
          <FlatList
            data={filteredOrders}
            renderItem={renderOrder}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContent}
            // showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#FFF"
                colors={[colors.primary]}
              />
            }
          />
        )}
      </SafeAreaView>

      {/* Change Status Modal */}
      <Modal
        visible={showChangestatusModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowChangestatusModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeIn.duration(300)} style={styles.statusModalContent}>
            <LinearGradient
              colors={['#FFFFFF', '#F8F9FA']}
              style={styles.modalGradient}
            >
               <ScrollView
                showsVerticalScrollIndicator={false}
              >
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <View style={styles.modalIconCircle}>
                  <Ionicons name="swap-horizontal" size={width * 0.08} color={colors.primary} />
                </View>
                <Text style={styles.modalTitle}>Change Order Status</Text>
                <Text style={styles.modalSubtitle}>
                  Update the status for Order #{selectedOrder?.id}
                </Text>
              </View>

              {/* Current Status */}
              {selectedOrder && (
                <View style={styles.currentStatusContainer}>
                  <Text style={styles.currentStatusLabel}>Current Status</Text>
                  <View style={[styles.currentStatusBadge, { backgroundColor: getStatusColor(selectedOrder.status) + '20' }]}>
                    <Ionicons 
                      name={getStatusIcon(selectedOrder.status) as any} 
                      size={width * 0.05} 
                      color={getStatusColor(selectedOrder.status)} 
                    />
                    <Text style={[styles.currentStatusText, { color: getStatusColor(selectedOrder.status) }]}>
                      {selectedOrder.status}
                    </Text>
                  </View>
                </View>
              )}

              {/* Status Options */}
              <View style={styles.statusOptions}>
                <Text style={styles.statusOptionsTitle}>Select New Status</Text>
                {statusOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.statusOption,
                      selectconfirmorder === option.value && styles.statusOptionDisabled
                    ]}
                    onPress={() => handleStatusChange(option.value)}
                    // disabled={selectedOrder?.status.toLowerCase() === option.value || updateStatusMutation.isPending}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.statusOptionIcon, { backgroundColor: option.color + '20' }]}>
                      <Ionicons name={option.icon as any} size={width * 0.06} color={option.color} />
                    </View>
                    <Text style={[
                      styles.statusOptionText,
                      selectedOrder?.status === option.value && styles.statusOptionTextDisabled
                    ]}>
                      {option.label}
                    </Text>
                    {selectedOrder?.status === option.value && (
                      <Ionicons name="checkmark-circle" size={width * 0.05} color={option.color} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* add the date */}
              {
                selectconfirmorder == "Processing" && (
                
                <View style={styles.customDateSection}>
                                <Text style={styles.customDateTitle}>Custom Date Range</Text>
                                
                                <View style={styles.datePickerRow}>
                                  <View style={styles.datePickerContainer}>
                                    <Text style={styles.dateLabel}>From</Text>
                                    <TouchableOpacity
                                      style={styles.datePickerButton}
                                     //  onPress={() => setShowStartDatePickerfroadmin(true)}
                                      activeOpacity={0.7}
                                    >
                                      <Ionicons name="calendar-outline" size={width * 0.05} color={colors.primary} />
                                      <Text style={styles.datePickerText}>{formatDate(item?.create_at)}</Text>
                                    </TouchableOpacity>
                                  </View>
                
                                  <View style={styles.datePickerContainer}>
                                    <Text style={styles.dateLabel}>To</Text>
                                    <TouchableOpacity
                                      style={styles.datePickerButton}
                                      onPress={() => setShowEndDatePickerfroadmin(true)}
                                      activeOpacity={0.7}
                                    >
                                      <Ionicons name="calendar-outline" size={width * 0.05} color={colors.primary} />
                                      <Text style={styles.datePickerText}>{formatDateShort(customEndDateadmin)}</Text>
                                    </TouchableOpacity>
                                  </View>
                                </View>
                
                                <TouchableOpacity
                                  style={styles.applyCustomButton}
                                  onPress={()=>{
                                   // Removed console.log for production
                                   // console.log(customStartDateadmin)
                                   // Removed console.log for production
                                   updateStatusMutation.mutate({ orderId: selectedOrder?.id, newStatus :selectconfirmorder,endday : customEndDateadmin})
                                  }}
                                  activeOpacity={0.8}
                                >
                                  <LinearGradient
                                    colors={[colors.primary, colors.primaryDark]}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.applyCustomGradient}
                                  >
                                    <Ionicons name="checkmark-circle-outline" size={width * 0.05} color="#FFF" />
                                    <Text style={styles.applyCustomText}>Apply Custom Filter</Text>
                                  </LinearGradient>
                                </TouchableOpacity>
                              </View>
                )
              }
              
                     {showEndDatePickerfroadmin && (
                        <DateTimePicker
                          value={customEndDateadmin}
                          mode="date"
                          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                          onChange={(event, selectedDate) => {
                            setShowEndDatePickerfroadmin(false)
                            if (selectedDate) {
                              setCustomEndDateadmin(selectedDate)
                            }
                          }}
                          minimumDate={new Date()}
                        />
                      )}

              {/* Cancel Button */}
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setShowChangestatusModal(false)
                  setSelectedOrder(null)
                }}
                activeOpacity={0.8}
                disabled={updateStatusMutation.isPending}
              >
                <Text style={styles.cancelButtonText}>
                  {updateStatusMutation.isPending ? 'Updating...' : 'Close'}
                </Text>
              </TouchableOpacity>
              </ScrollView>
            </LinearGradient>
          </Animated.View>
        </View>
      </Modal>

      {/* Deatail Modal */}
      {
        item &&  (
          <Modal
        visible={showdeatailsoforders}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowdeatailsoforders(false)}
        // style={{padding:width*.02}}
      >
        <View style={styles.modalOverlay}>
          <View style={{width:width*.9,paddingVertical:width*.02,borderRadius:width*.05,backgroundColor:"white"}}>
            <TouchableOpacity 
                onPress={() => {
                  if (item.status != "Completed") {
                    setSelectedOrder(item)
                    setShowChangestatusModal(true)
                  }
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item?.status) + '20' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                    {item.status}
                  </Text>
                  <Ionicons 
                    name={getStatusIcon(item?.status) as any} 
                    size={width * 0.06} 
                    color={getStatusColor(item?.status)} 
                  />
                </View>
              </TouchableOpacity>
              
            <View style={styles.divider} />
            {/* Order Details */}
        <View style={styles.detailsSection}>
          {
            item.image && (
              <View style={{width: width*.825,height:height*.2,padding:width*.02,borderColor:colors.primary,borderWidth:width*.005,borderRadius:width*.04}}>
                <Image width={200} height={200} source={{uri : item.image}} style={{height:"100%",width:"100%",borderRadius:width*.04}} alt='lk' resizeMode="cover" />
              </View>
            )
          }
          {/* Product Name */}
          <View style={styles.detailRow}>
            <View style={styles.iconBox}>
              <Ionicons name="cube-outline" size={width * 0.045} color={colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Product</Text>
              <Text style={styles.detailValue}>{item.name}</Text>
            </View>
          </View>

          {/* Quantity */}
          <View style={styles.detailRow}>
            <View style={styles.iconBox}>
              <MaterialIcons name="inventory-2" size={width * 0.045} color={colors.warning} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Quantity</Text>
              <Text style={styles.detailValue}>{item.amount} item(s)</Text>
            </View>
          </View>

          {/* Phone */}
          <View style={styles.detailRow}>
            <View style={styles.iconBox}>
              <Ionicons name="call-outline" size={width * 0.045} color="#4CAF50" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Phone</Text>
              <Text style={styles.detailValue}>{item.phone}</Text>
            </View>
          </View>

          {/* Address */}
          <View style={styles.detailRow}>
            <View style={styles.iconBox}>
              <Ionicons name="location-outline" size={width * 0.045} color="#FF6B6B" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Delivery Address</Text>
              <Text style={styles.detailValue} numberOfLines={2}>{item.address}</Text>
            </View>
          </View>

          {/* Date */}
          <View style={styles.detailRow}>
            <View style={styles.iconBox}>
              <Ionicons name="calendar-outline" size={width * 0.045} color="#9C27B0" />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Order Date</Text>
              <Text style={styles.detailValue}>{formatDate(item.create_at)}</Text>
            </View>
          </View>
          {
            item.resive_date && (
              <View style={styles.detailRow}>
                <View style={styles.iconBox}>
                  <Ionicons name="calendar-outline" size={width * 0.045} color="#00ff0dff" />
                </View>
                <View style={styles.detailContent}>
                  <Text style={styles.detailLabel}>Order Date To Pickep</Text>
                  <Text style={styles.detailValue}>{formatDate(item.resive_date)}</Text>
                </View>
              </View>
            )
          }
        </View>

        {/* Footer Actions */}
        <View style={styles.cardFooter}>
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => {item.status != "Completed" && handleDelete(item.id, item.name)}}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={item.status != "Completed" ? ['#FF6B6B', '#EE5A52'] : ['#d1d1d1ff', '#d1d1d1ff'] }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.deleteGradient}
              >
                <Ionicons name="trash-outline" size={width * 0.05} color="#FFF" />
                <Text style={styles.deleteText}>Delete</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
          </View>
          

        
        </View>
      </Modal>
        )
      }
      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeIn.duration(300)} style={styles.filterModalContent}>
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: height * 0.02 }}
            >
              <LinearGradient
                colors={['#FFFFFF', '#F8F9FA']}
                style={styles.modalGradient}
              >
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <View style={styles.modalIconCircle}>
                    <Ionicons name="funnel" size={width * 0.08} color={colors.primary} />
                  </View>
                  <Text style={styles.modalTitle}>Filter Orders</Text>
                  <Text style={styles.modalSubtitle}>
                    Choose a date range to filter your orders
                  </Text>
                </View>

                {/* Quick Filter Options */}
                <View style={styles.filterOptions}>
                  <TouchableOpacity
                    style={[styles.filterOption, filterType === 'all' && styles.filterOptionActive]}
                    onPress={() => applyFilter('all')}
                    activeOpacity={0.7}
                  >
                    <Ionicons 
                      name="list-outline" 
                      size={width * 0.06} 
                      color={filterType === 'all' ? '#FFF' : colors.primary} 
                    />
                    <Text style={[styles.filterOptionText, filterType === 'all' && styles.filterOptionTextActive]}>
                      All Orders
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.filterOption, filterType === 'today' && styles.filterOptionActive]}
                    onPress={() => applyFilter('today')}
                    activeOpacity={0.7}
                  >
                    <Ionicons 
                      name="today-outline" 
                      size={width * 0.06} 
                      color={filterType === 'today' ? '#FFF' : colors.primary} 
                    />
                    <Text style={[styles.filterOptionText, filterType === 'today' && styles.filterOptionTextActive]}>
                      Today
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.filterOption, filterType === 'week' && styles.filterOptionActive]}
                    onPress={() => applyFilter('week')}
                    activeOpacity={0.7}
                  >
                    <Ionicons 
                      name="calendar-outline" 
                      size={width * 0.06} 
                      color={filterType === 'week' ? '#FFF' : colors.primary} 
                    />
                    <Text style={[styles.filterOptionText, filterType === 'week' && styles.filterOptionTextActive]}>
                      Last 7 Days
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.filterOption, filterType === 'month' && styles.filterOptionActive]}
                    onPress={() => applyFilter('month')}
                    activeOpacity={0.7}
                  >
                    <Ionicons 
                      name="calendar" 
                      size={width * 0.06} 
                      color={filterType === 'month' ? '#FFF' : colors.primary} 
                    />
                    <Text style={[styles.filterOptionText, filterType === 'month' && styles.filterOptionTextActive]}>
                      Last 30 Days
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Custom Date Range */}
                <View style={styles.customDateSection}>
                  <Text style={styles.customDateTitle}>Custom Date Range</Text>
                  
                  <View style={styles.datePickerRow}>
                    <View style={styles.datePickerContainer}>
                      <Text style={styles.dateLabel}>From</Text>
                      <TouchableOpacity
                        style={styles.datePickerButton}
                        onPress={() => setShowStartDatePicker(true)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="calendar-outline" size={width * 0.05} color={colors.primary} />
                        <Text style={styles.datePickerText}>{formatDateShort(customStartDate)}</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.datePickerContainer}>
                      <Text style={styles.dateLabel}>To</Text>
                      <TouchableOpacity
                        style={styles.datePickerButton}
                        onPress={() => setShowEndDatePicker(true)}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="calendar-outline" size={width * 0.05} color={colors.primary} />
                        <Text style={styles.datePickerText}>{formatDateShort(customEndDate)}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={styles.applyCustomButton}
                    onPress={applyCustomFilter}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={[colors.primary, colors.primaryDark]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.applyCustomGradient}
                    >
                      <Ionicons name="checkmark-circle-outline" size={width * 0.05} color="#FFF" />
                      <Text style={styles.applyCustomText}>Apply Custom Filter</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>

                {/* Cancel Button */}
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setShowFilterModal(false)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.cancelButtonText}>Close</Text>
                </TouchableOpacity>
              </LinearGradient>
            </ScrollView>
          </Animated.View>
        </View>

        {/* Date Pickers */}
        {showStartDatePicker && (
          <DateTimePicker
            value={customStartDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              setShowStartDatePicker(false)
              if (selectedDate) {
                setCustomStartDate(selectedDate)
              }
            }}
            maximumDate={new Date()}
          />
        )}

        {showEndDatePicker && (
          <DateTimePicker
            value={customEndDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(event, selectedDate) => {
              setShowEndDatePicker(false)
              if (selectedDate) {
                setCustomEndDate(selectedDate)
              }
            }}
            maximumDate={new Date()}
          />
        )}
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

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.03,
  },
  headerTitle: {
    fontSize: width * 0.065,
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
  },
  orderCountText: {
    color: '#FFF',
    fontSize: width * 0.04,
    fontWeight: '700',
  },

  // List
  listContent: {
    paddingHorizontal: width * 0.05,
    paddingBottom: height * 0.02,
  },

  // Order Card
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

  // Card Header
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.015,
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
  statusBadge: {
    flexDirection: 'row',
    justifyContent :"center",
    alignItems: 'center',
    gap: width * 0.015,
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.01,
    borderRadius: width * 0.04,
  },
  statusText: {
    fontSize: width *.05,
    fontWeight: '700',
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: '#000000ff',
    marginBottom: height * 0.015,
  },

  // Details Section
  detailsSection: {
    gap: height * 0.012,
    paddingHorizontal:width*.04
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: width * 0.03,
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

  // Card Footer
  cardFooter: {
    marginTop: height * 0.02,
    paddingTop: height * 0.015,
    borderTopWidth: 1,
    borderTopColor: '#000000ff',
    // backgroundColor:"red",
    justifyContent:"center",
    alignItems:"center"
  },
  actionButtons: {
    // flexDirection: 'row',
    gap: width * 0.03,
  },
  deleteButton: {
    width: width*.8,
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

  // Empty State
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
  filterBadgeDot: {
    width: width * 0.015,
    height: width * 0.015,
    borderRadius: width * 0.0075,
    backgroundColor: '#FFF',
  },

  // Active Filter Badge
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

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: width * 0.03,
  },
  filterModalContent: {
    width: '100%',
    maxWidth: width * 0.9,
    maxHeight: height * 0.8,
    borderRadius: width * 0.05,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  statusModalContent: {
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
    backgroundColor: '#2196F3' + '20',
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
    textAlign: 'center',
  },

  // Current Status
  currentStatusContainer: {
    backgroundColor: '#F7FAFC',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.025,
    alignItems: 'center',
  },
  currentStatusLabel: {
    fontSize: width * 0.035,
    color: '#718096',
    marginBottom: height * 0.01,
    fontWeight: '600',
  },
  currentStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.02,
    paddingHorizontal: width * 0.04,
    paddingVertical: height * 0.012,
    borderRadius: width * 0.05,
  },
  currentStatusText: {
    fontSize: width * 0.042,
    fontWeight: '700',
    textTransform: 'capitalize',
  },

  // Status Options
  statusOptions: {
    marginBottom: height * 0.025,
  },
  statusOptionsTitle: {
    fontSize: width * 0.042,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: height * 0.015,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    padding: width * 0.03,
    borderRadius: width * 0.03,
    marginBottom: height * 0.012,
    gap: width * 0.03,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  statusOptionDisabled: {
    opacity: 0.5,
  },
  statusOptionIcon: {
    width: width * 0.12,
    height: width * 0.12,
    borderRadius: width * 0.03,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusOptionText: {
    flex: 1,
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#2D3748',
  },
  statusOptionTextDisabled: {
    color: '#A0AEC0',
  },

  // Filter Options
  filterOptions: {
    gap: height * 0.012,
    marginBottom: height * 0.025,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    gap: width * 0.03,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  filterOptionActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  filterOptionText: {
    fontSize: width * 0.04,
    fontWeight: '600',
    color: '#2D3748',
  },
  filterOptionTextActive: {
    color: '#FFF',
  },

  // Custom Date Section
  customDateSection: {
    backgroundColor: '#F7FAFC',
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.025,
  },
  customDateTitle: {
    fontSize: width * 0.042,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: height * 0.015,
  },
  datePickerRow: {
    flexDirection: 'row',
    gap: width * 0.03,
    marginBottom: height * 0.015,
  },
  datePickerContainer: {
    flex: 1,
  },
  dateLabel: {
    fontSize: width * 0.035,
    fontWeight: '600',
    color: '#718096',
    marginBottom: height * 0.008,
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: width * 0.03,
    borderRadius: width * 0.025,
    gap: width * 0.02,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  datePickerText: {
    fontSize: width * 0.035,
    fontWeight: '600',
    color: '#2D3748',
    flex: 1,
  },
  applyCustomButton: {
    borderRadius: width * 0.03,
    overflow: 'hidden',
    shadowColor: '#2196F3',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  applyCustomGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    gap: width * 0.02,
  },
  applyCustomText: {
    color: '#FFF',
    fontSize: width * 0.04,
    fontWeight: '700',
  },
  cancelButton: {
    backgroundColor: '#E2E8F0',
    paddingVertical: height * 0.018,
    borderRadius: width * 0.03,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: width * 0.04,
    fontWeight: '700',
    color: '#718096',
  }
})