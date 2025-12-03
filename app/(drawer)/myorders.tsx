import PawLoading from '@/clientComponent/loading'
import { getValueFor } from '@/clientComponent/token'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useMemo, useState } from 'react'
import { Alert, Dimensions, FlatList, Modal, RefreshControl, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { FontAwesome5, Ionicons } from '@expo/vector-icons'
import DateTimePicker from '@react-native-community/datetimepicker'
import { ScrollView } from 'react-native'
import Animated, { FadeInRight } from 'react-native-reanimated'
import Toast from 'react-native-toast-message'

// Add theme context import
import { useContextApp } from '@/src/contexts/AppContext'
import { useAppTheme } from "@/src/contexts/ThemeContext"
import { getColorWithOpacity } from '@/src/utils/themeUtils'

const { width, height } = Dimensions.get('window')

type Order = {
  id: number
  product_id: number
  user_id: number
  name: string
  phone: string
  address: string
  amount: string
  status: string
  create_at: string
}

type OrdersResponse = {
  success: boolean
  Information: string
  orders: Order[]
}

type FilterType = 'all' | 'today' | 'week' | 'month' | 'custom'

const MyOrders = () => {
  const { theme } = useAppTheme();
  const { colors, gradientColors } = theme;
  
  const queryClient = useQueryClient()
  const { loading, setloading } = useContextApp()
  const [refreshing, setRefreshing] = useState(false)
  const [showCalendarModal, setShowCalendarModal] = useState(false)
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  
  // Filter states
  const [filterType, setFilterType] = useState<FilterType>('all')
  const [customStartDate, setCustomStartDate] = useState(new Date())
  const [customEndDate, setCustomEndDate] = useState(new Date())
  const [showStartDatePicker, setShowStartDatePicker] = useState(false)
  const [showEndDatePicker, setShowEndDatePicker] = useState(false)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['getallmyorders'],
    queryFn: async () => {
      let thetocken = await getValueFor("thetoken")
      if (thetocken?.payload?.token && thetocken.succes) {
        return axios.get<OrdersResponse>(`http://${wifi}:4000/app/getorders`, {
          headers: {
            Authorization: `Bearer ${thetocken?.payload?.token}`,
            'Content-Type': 'application/json',
          }
        });
      }
    },
  });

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

  // // Request calendar permissions
  // const getCalendarPermissions = async () => {
  //   const { status } = await Calendar.requestCalendarPermissionsAsync()
  //   if (status !== 'granted') {
  //     Alert.alert('Permission Denied', 'Calendar permission is required to add events.')
  //     return false
  //   }
  //   return true
  // }



  const deleteMutation = useMutation({
    mutationFn: async (orderId: number) => {
      let thetocken = await getValueFor("thetoken")
      return axios.delete(`http://${wifi}:4000/app/deleteorder/${orderId}`, {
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
        },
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
  }, [])

  if (isLoading) {
    return <PawLoading />
  }

  if (!data?.data?.orders?.length) {
    return (
      <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'top']}>
        <LinearGradient
          colors={gradientColors}
          style={{ flex: 1 }}
        >
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Ionicons name="cart-outline" size={width * 0.15} color={getColorWithOpacity(colors.textOnPrimary, 0.3)} />
            <Text style={{ 
              fontSize: width * 0.05, 
              fontWeight: '600', 
              marginTop: height * 0.02,
              color: colors.textOnPrimary
            }}>
              No orders found
            </Text>
            <Text style={{ 
              fontSize: width * 0.04, 
              marginTop: height * 0.01,
              color: getColorWithOpacity(colors.textOnPrimary, 0.7)
            }}>
              You haven't placed any orders yet
            </Text>
          </View>
        </LinearGradient>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'top']}>
      <LinearGradient
        colors={gradientColors}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: width * 0.05,
          paddingVertical: height * 0.03,
        }}>
          <Text style={{
            fontSize: width * 0.06,
            fontWeight: '700',
            color: colors.textOnPrimary
          }}>
            My Orders
          </Text>
          <TouchableOpacity 
            onPress={() => setShowFilterModal(true)}
            style={{
              backgroundColor: getColorWithOpacity(colors.textOnPrimary, 0.2),
              paddingHorizontal: width * 0.04,
              paddingVertical: height * 0.01,
              borderRadius: width * 0.05,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Ionicons name="filter" size={width * 0.05} color={colors.textOnPrimary} />
            <Text style={{
              color: colors.textOnPrimary,
              marginLeft: width * 0.02,
              fontWeight: '600'
            }}>
              Filter
            </Text>
          </TouchableOpacity>
        </View>

        {/* Orders List */}
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{
            paddingHorizontal: width * 0.05,
            paddingBottom: height * 0.03
          }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.textOnPrimary}
            />
          }
          renderItem={({ item }) => (
            <Animated.View
              entering={FadeInRight.duration(500)}
              style={{
                backgroundColor: getColorWithOpacity(colors.surface, 0.8),
                borderRadius: width * 0.04,
                padding: width * 0.04,
                marginBottom: height * 0.02,
                borderWidth: 1,
                borderColor: getColorWithOpacity(colors.textOnPrimary, 0.1),
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: height * 0.015
              }}>
                <Text style={{
                  fontSize: width * 0.045,
                  fontWeight: '700',
                  color: colors.textPrimary
                }}>
                  Order #{item.id}
                </Text>
                <View style={{
                  backgroundColor: item.status === 'completed' ? colors.success : 
                                item.status === 'pending' ? colors.warning : colors.error,
                  paddingHorizontal: width * 0.03,
                  paddingVertical: height * 0.005,
                  borderRadius: width * 0.03
                }}>
                  <Text style={{
                    color: colors.textOnPrimary,
                    fontSize: width * 0.03,
                    fontWeight: '600'
                  }}>
                    {item.status}
                  </Text>
                </View>
              </View>

              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: height * 0.015
              }}>
                <View>
                  <Text style={{
                    fontSize: width * 0.035,
                    color: colors.textSecondary,
                    marginBottom: height * 0.005
                  }}>
                    Product
                  </Text>
                  <Text style={{
                    fontSize: width * 0.04,
                    fontWeight: '600',
                    color: colors.textPrimary
                  }}>
                    {item.name}
                  </Text>
                </View>
                <View>
                  <Text style={{
                    fontSize: width * 0.035,
                    color: colors.textSecondary,
                    marginBottom: height * 0.005
                  }}>
                    Amount
                  </Text>
                  <Text style={{
                    fontSize: width * 0.04,
                    fontWeight: '600',
                    color: colors.textPrimary
                  }}>
                    {item.amount}
                  </Text>
                </View>
              </View>

              <View style={{
                marginBottom: height * 0.015
              }}>
                <Text style={{
                  fontSize: width * 0.035,
                  color: colors.textSecondary,
                  marginBottom: height * 0.005
                }}>
                  Address
                </Text>
                <Text style={{
                  fontSize: width * 0.04,
                  color: colors.textPrimary
                }}>
                  {item.address}
                </Text>
              </View>

              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <Text style={{
                  fontSize: width * 0.03,
                  color: getColorWithOpacity(colors.textPrimary, 0.7)
                }}>
                  {new Date(item.create_at).toLocaleDateString()}
                </Text>
                <View style={{
                  flexDirection: 'row'
                }}>
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedOrder(item);
                      setShowCalendarModal(true);
                    }}
                    style={{
                      backgroundColor: getColorWithOpacity(colors.primary, 0.1),
                      padding: width * 0.025,
                      borderRadius: width * 0.03,
                      marginRight: width * 0.02
                    }}
                  >
                    <FontAwesome5 name="calendar-plus" size={width * 0.045} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDelete(item.id, item.name)}
                    style={{
                      backgroundColor: getColorWithOpacity(colors.error, 0.1),
                      padding: width * 0.025,
                      borderRadius: width * 0.03
                    }}
                  >
                    <Ionicons name="trash-outline" size={width * 0.045} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            </Animated.View>
          )}
        />

        {/* Filter Modal */}
        <Modal
          visible={showFilterModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowFilterModal(false)}
        >
          <View style={{
            flex: 1,
            backgroundColor: getColorWithOpacity(colors.overlay, 0.8),
            justifyContent: 'flex-end'
          }}>
            <View style={{
              backgroundColor: colors.modalBackground,
              borderTopLeftRadius: width * 0.06,
              borderTopRightRadius: width * 0.06,
              padding: width * 0.05,
              maxHeight: height * 0.6
            }}>
              <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: height * 0.02
              }}>
                <Text style={{
                  fontSize: width * 0.05,
                  fontWeight: '700',
                  color: colors.textPrimary
                }}>
                  Filter Orders
                </Text>
                <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                  <Ionicons name="close" size={width * 0.06} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {(['all', 'today', 'week', 'month'] as FilterType[]).map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => applyFilter(type)}
                    style={{
                      paddingVertical: height * 0.02,
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border
                    }}
                  >
                    <Text style={{
                      fontSize: width * 0.04,
                      color: filterType === type ? colors.primary : colors.textPrimary,
                      fontWeight: filterType === type ? '600' : 'normal'
                    }}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}

                <TouchableOpacity
                  onPress={() => applyFilter('custom')}
                  style={{
                    paddingVertical: height * 0.02,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border
                  }}
                >
                  <Text style={{
                    fontSize: width * 0.04,
                    color: filterType === 'custom' ? colors.primary : colors.textPrimary,
                    fontWeight: filterType === 'custom' ? '600' : 'normal'
                  }}>
                    Custom Date Range
                  </Text>
                </TouchableOpacity>

                {filterType === 'custom' && (
                  <View style={{ marginTop: height * 0.02 }}>
                    <Text style={{
                      fontSize: width * 0.04,
                      fontWeight: '600',
                      marginBottom: height * 0.01,
                      color: colors.textPrimary
                    }}>
                      Start Date
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowStartDatePicker(true)}
                      style={{
                        backgroundColor: colors.inputBackground,
                        padding: width * 0.04,
                        borderRadius: width * 0.03,
                        borderWidth: 1,
                        borderColor: colors.inputBorder,
                        marginBottom: height * 0.02
                      }}
                    >
                      <Text style={{ color: colors.textPrimary }}>
                        {customStartDate.toDateString()}
                      </Text>
                    </TouchableOpacity>

                    <Text style={{
                      fontSize: width * 0.04,
                      fontWeight: '600',
                      marginBottom: height * 0.01,
                      color: colors.textPrimary
                    }}>
                      End Date
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowEndDatePicker(true)}
                      style={{
                        backgroundColor: colors.inputBackground,
                        padding: width * 0.04,
                        borderRadius: width * 0.03,
                        borderWidth: 1,
                        borderColor: colors.inputBorder,
                        marginBottom: height * 0.02
                      }}
                    >
                      <Text style={{ color: colors.textPrimary }}>
                        {customEndDate.toDateString()}
                      </Text>
                    </TouchableOpacity>

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <TouchableOpacity
                        onPress={applyCustomFilter}
                        style={{
                          backgroundColor: colors.primary,
                          paddingVertical: height * 0.015,
                          paddingHorizontal: width * 0.05,
                          borderRadius: width * 0.03,
                          flex: 0.48
                        }}
                      >
                        <Text style={{
                          color: colors.textOnPrimary,
                          textAlign: 'center',
                          fontWeight: '600'
                        }}>
                          Apply
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={clearFilter}
                        style={{
                          backgroundColor: colors.buttonSecondary,
                          paddingVertical: height * 0.015,
                          paddingHorizontal: width * 0.05,
                          borderRadius: width * 0.03,
                          flex: 0.48
                        }}
                      >
                        <Text style={{
                          color: colors.buttonSecondaryText,
                          textAlign: 'center',
                          fontWeight: '600'
                        }}>
                          Clear
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {filterType !== 'all' && filterType !== 'custom' && (
                  <TouchableOpacity
                    onPress={clearFilter}
                    style={{
                      backgroundColor: colors.buttonSecondary,
                      paddingVertical: height * 0.015,
                      paddingHorizontal: width * 0.05,
                      borderRadius: width * 0.03,
                      marginTop: height * 0.02,
                      alignSelf: 'flex-start'
                    }}
                  >
                    <Text style={{
                      color: colors.buttonSecondaryText,
                      fontWeight: '600'
                    }}>
                      Clear Filter
                    </Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Date Pickers */}
        {showStartDatePicker && (
          <DateTimePicker
            value={customStartDate}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowStartDatePicker(false);
              if (selectedDate) {
                setCustomStartDate(selectedDate);
              }
            }}
          />
        )}

        {showEndDatePicker && (
          <DateTimePicker
            value={customEndDate}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowEndDatePicker(false);
              if (selectedDate) {
                setCustomEndDate(selectedDate);
              }
            }}
          />
        )}
      </LinearGradient>
    </SafeAreaView>
  )
}

export default MyOrders