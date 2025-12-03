import CardLocal from "@/clientComponent/cardlocal";
import PawLoading from "@/clientComponent/loading";
import { getValueFor } from "@/clientComponent/token";
import { useContextApp } from "@/src/contexts/AppContext";
import { useLanguage } from "@/src/contexts/LanguageContext";
import { useAppTheme } from "@/src/contexts/ThemeContext";
import { CartItem, cartService } from "@/src/services/api/cartService";
import { Entypo, Fontisto, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Dimensions,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const { width, height } = Dimensions.get("window");

type CardItem ={
  productid : number,
  amount: number,
  token :string,
}
type CardItemserver ={
  neworder : {
    productId : number,
    amount?: number,
  }[],
  infoofuser  :{
    name : string,
    address : string,
    phone : string
  },
  token :string,
}

type UserDetailsForm = {
  name: string;
  phoneNumber: string;
  address: string
}

export default function CardScreen()  {
  const { theme } = useAppTheme();
  const { t } = useLanguage();
  const { colors, gradientColors } = theme;
  
  const queryClient = useQueryClient():
  let {isAuthenticated} = useContextApp()
  const [isSubmitting, setisSubmitting] = useState(false)
  const [isvisibel, setisvisibel] = useState(false)
  const [showUserDetailsModal, setShowUserDetailsModal] = useState(false)
  const [showOrderSummaryModal, setShowOrderSummaryModal] = useState(false)
  const [infodata, setinfodata] = useState<{address: string,phone:string,name:string}>({
    name :"",
    phone :"",
    address :""
  })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<number | null>(null)

  const { control, handleSubmit,getValues, formState: { errors }, reset } = useForm<UserDetailsForm>({
    defaultValues: {
      name: "",
      phoneNumber: "",
      address: ""
    }
  });

  let { data: carddata, error: errorcard, isLoading: loadingcard ,refetch : carddatarefetch} = useQuery({
    queryKey: ["GetallTheCardsByIdofuser"], 
    queryFn: async () => {
      const response = await cartService.getCartItems();
      return response.data; // Extract the actual data from AxiosResponse
    },
  });

  const {mutate:neworder, error:ordererrore, isPending:orderpading} = useMutation({
    mutationKey :["addneworder"],
    mutationFn : async (mutationdata : CardItemserver )=>{
       return await cartService.addNewOrder(mutationdata);
    }
  })
  const {mutate:addmutate, error:adderrore, isPending:addpading} = useMutation({
    mutationKey :["addamount"],
    mutationFn : async (mutationdata :{ productid: number; amount: number; token: string })=>{
       return await cartService.addAmount(mutationdata);
    },
    onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["GetallTheCardsByIdofuser"] })
  },
  onError: (error: any) => {
    const errorMessage = error?.response?.data?.error || t.cart.errors.addError;
    Toast.show({
      type: "error",
      text1: t.cart.errors.title,
      text2: errorMessage,
    });
  },
  })

  const {mutate:minusmutate, error:minuserrore, isPending:minuspading} = useMutation({
    mutationKey :["minusamount"],
    mutationFn : async (mutationdata :{ productid: number; amount: number; token: string })=>{
       return await cartService.minusAmount(mutationdata);
    },
    onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["GetallTheCardsByIdofuser"] })
   },
   onError: (error: any) => {
    const errorMessage = error?.response?.data?.error || t.cart.errors.reduceError;
    Toast.show({
      type: "error",
      text1: t.cart.errors.title,
      text2: errorMessage,
    });
  },
  })

  const DeleteCardMutation = useMutation({
  mutationFn: async ({ productid }: { productid: number }) => {
    const response = await cartService.deleteCartItem({ productid });
    return response.data;
  },

  // 🟡 هذه أهم مرحلة - تحديث متفائم
  onMutate: async (deletedItem) => {
    await queryClient.cancelQueries({ queryKey: ["GetallTheCardsByIdofuser"] });

    const previousData = queryClient.getQueryData(["GetallTheCardsByIdofuser"]);

    queryClient.setQueryData(["GetallTheCardsByIdofuser"], (old: any) => {
      if (!old) return old;
      return {
        ...old,
        data: old.data.filter(
          (item: any) => item.productid !== deletedItem.productid
        )
      };
    });

    return { previousData };
  },

  // 🔴 عند الفشل نرجع كما كان
  onError: (_error, _variables, context) => {
    if (context?.previousData) {
      queryClient.setQueryData(["GetallTheCardsByIdofuser"], context.previousData);
    }

    Toast.show({
      type: "error",
      text1: t.cart.errors.title,
      text2: t.cart.errors.deleteError,
    });
  },

  // 🟢 عند الانتهاء (نجاح أو فشل)
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["GetallTheCardsByIdofuser"] });
  },
});

  const handlePresentModalPress = () => {
    setShowOrderSummaryModal(true);
  };

  const onSubmitUserDetails = (data: UserDetailsForm) => {
    setinfodata({
      name : data.name,
      address : data.address,
      phone : data.phoneNumber
    })
    setShowUserDetailsModal(false);
    setisvisibel(true);
  };

  if (!isAuthenticated) {
    return <CardLocal />
  }

  if (loadingcard || addpading || minuspading) {
    return <PawLoading />
  }

  // Check if we have card data
  const hasCardData = carddata?.success && carddata.data && Array.isArray(carddata.data) && carddata.data.length > 0;

  if (!hasCardData) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <MaterialIcons name="shopping-cart" size={width * 0.25} color={colors.textPrimary} />
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>{t.cart.empty.title}</Text>
        <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>{t.cart.empty.subtitle}</Text>
        <TouchableOpacity 
          style={[styles.continueShoppingButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/(drawer)/(tabs)")}
        >
          <Text style={[styles.continueShoppingText, { color: colors.textOnPrimary }]}>{t.cart.empty.buttonText}</Text>
        </TouchableOpacity>
      </View>
    )
  }
   
  // Extract the actual card data array
  const cardItems: CartItem[] = (carddata?.data && Array.isArray(carddata.data)) ? carddata.data : [];
   
  // Memoized calculation functions for better performance
  const calculateSubtotal = useCallback(() => {
    if (!cardItems.length) return 0;
    // Since CartItem doesn't have price, we'll return a default value
    // In a real app, you'd need to fetch product details to get prices
    return cardItems.reduce((sum: number, item: CartItem) => sum + item.amount, 0);
  }, [cardItems]);

  const calculateTotalItems = useCallback(() => {
    return cardItems.reduce((sum: number, item: CartItem) => sum + Number(item.amount), 0) || 0;
  }, [cardItems]);

  const calculateTotalProducts = useCallback(() => {
    return cardItems.length || 0;
  }, [cardItems]);
  
  // Memoized values
  const subtotal = useMemo(() => calculateSubtotal(), [calculateSubtotal]);
  const totalItems = useMemo(() => calculateTotalItems(), [calculateTotalItems]);
  const totalProducts = useMemo(() => calculateTotalProducts(), [calculateTotalProducts]);
  
  const deliveryFee = 300;
  const total = subtotal + deliveryFee;
  let addamount = async (id: number) => {
     let results = await getValueFor("thetoken")
     if (!results?.payload?.token) {
       Toast.show({
         type: "error",
         text1: t.cart.errors.authError,
         text2: t.cart.errors.authErrorMessage,
       });
       return;
     }
     
     let token = results.payload.token
     let thedata = {
       token : token,
       productid : id,
       amount : 1,
     }
   addmutate(thedata, {
  onSuccess: async (res) => {
    if (res.data.success) {
      Toast.show({
        type: "success",
        text1: t.cart.success.title,
        text2: res.data.Information,
      })
    }
  },
  })
 }
  let minusamount = async (id:number) => {
     let results = await getValueFor("thetoken")
     if (!results?.payload?.token) {
       Toast.show({
         type: "error",
         text1: t.cart.errors.authError,
         text2: t.cart.errors.authErrorMessage,
       });
       return;
     }
     
     let token = results.payload.token
     let thedata = {
       token : token,
       productid : id,
       amount : 1,
     }
   minusmutate(thedata, {
   onSuccess: async (res) => {
     if (res.data.success) {
       Toast.show({
         type: "success",
         text1: t.cart.success.title,
         text2: res.data.Information,
       })
     }
   },
   })
  }

  const deleteCard = async (id: number) => {
  DeleteCardMutation.mutate({ productid: id }, {

    onSuccess: (res) => {
      Toast.show({
        type: "success",
        text1: t.cart.success.title,
        text2: res.Information || t.cart.success.itemRemoved,
      });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || t.cart.errors.deleteError;
      Toast.show({
        type: "error",
        text1: t.cart.errors.title,
        text2: errorMessage,
      });
    }
  });
};

  const confirmDelete = (id: number) => {
    setItemToDelete(id);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = () => {
    if (itemToDelete !== null) {
      deleteCard(itemToDelete);
      setShowDeleteConfirm(false);
      setItemToDelete(null);
    }
  };

  // Optimized renderItem function with useCallback
  const renderItem = useCallback(({ item, index }: { item: CartItem; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 100)} style={[styles.card, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
      {/* Product Image - using a placeholder since CartItem doesn't have image data */}
      <View style={styles.imageContainer}>
        <View style={{ width: '100%', height: '100%', backgroundColor: colors.cardBorder }} />
        <View style={styles.stockBadge}>
          <Text style={[styles.stockText, { color: colors.textOnPrimary }]}>In Stock</Text>
        </View>
      </View>

      {/* Product Info */}
      <View style={styles.infoContainer}>
        <View style={styles.topRow}>
          <View style={styles.productInfo}>
            <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={2}>Product ID: {item.productid}</Text>
            <View style={styles.categoryContainer}>
              <MaterialIcons name="category" size={width * 0.035} color={colors.primary} />
              <Text style={[styles.category, { color: colors.textSecondary }]}>Cart Item</Text>
            </View>
          </View>
          <TouchableOpacity 
            onPress={() => { confirmDelete(item.productid); }} 
            style={[styles.deleteButton, { backgroundColor: colors.error + '20', borderColor: colors.error + '40' }]}
            activeOpacity={0.7}
          >
            <Fontisto name="trash" size={width * 0.045} color={colors.error} />
          </TouchableOpacity>
        </View>

        <View style={styles.bottomRow}>
          <View style={styles.priceContainer}>
            <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Amount</Text>
            <Text style={[styles.price, { color: colors.textPrimary }]}>{item.amount}</Text>
          </View>

          {/* Controls */}
          <View style={[styles.controls, { backgroundColor: colors.primary }]}>
            <TouchableOpacity 
              onPress={() => minusamount(item.productid)}
              style={styles.controlButton}
              activeOpacity={0.7}
            >
              <Entypo name="minus" size={width * 0.05} color={colors.textOnPrimary} />
            </TouchableOpacity>
            <View style={[styles.amountContainer, { backgroundColor: colors.cardBackground, borderColor: colors.primary }]}>
              <Text style={[styles.amountText, { color: colors.textPrimary }]}>{item.amount}</Text>
            </View>
            <TouchableOpacity 
              onPress={() => { addamount(item.productid); }}
              style={styles.controlButton}
              activeOpacity={0.7}
            >
              <Entypo name="plus" size={width * 0.05} color={colors.textOnPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.totalPriceContainer}>
            <Text style={[styles.totalPriceLabel, { color: colors.textSecondary }]}>Total</Text>
            <Text style={[styles.totalPrice, { color: colors.primary }]}>{item.amount} Items</Text>
          </View>
        </View>
      </View>
    </Animated.View>
  ), [addamount, minusamount, confirmDelete, colors, t]);

  const setneworder = async ()=>{
    setisvisibel(false);
    setShowOrderSummaryModal(false);
    let results = await getValueFor("thetoken")
    if (results?.succes && results.payload?.token) {
      let lk = cardItems?.map((item: CartItem)=>({amount :item.amount,productId:item.productid}))
      let data : CardItemserver  = {
          neworder : lk,
          token : results.payload.token,
          infoofuser  :{
            name : infodata.name,
            address : infodata.address,
            phone : infodata.phone
          }
      }
      neworder(data,{
        onSuccess : (res)=>{
          reset();
          
          Toast.show({
            type: "success",
            text1: t.cart.success.title,
            text2: t.cart.success.orderConfirmed,
          });
          router.replace("/(drawer)")
        },
        onError :(error: any)=>{
          reset();
          const errorMessage = error?.response?.data?.error || t.cart.errors.orderError;
          Toast.show({
            type: "error",
            text1: t.cart.errors.title,
            text2: errorMessage,
          });
        }
      })
      
    } else {
      Toast.show({
        type: "error",
        text1: t.cart.errors.authError,
        text2: t.cart.errors.authErrorMessage,
      });
    }
  }

  
const Header = ({ items  }: { items?: number }) => {
  const headerStyles = StyleSheet.create({
    header: {
      paddingTop: height * 0.02,
      paddingHorizontal: width * 0.05,
      paddingBottom: height * 0.025,
      borderBottomLeftRadius: width * 0.05,
      borderBottomRightRadius: width * 0.05,
      marginBottom: height * 0.02,
      elevation: 4,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    },
    headerContent: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    headerTitle: {
      fontSize: width * 0.06,
      fontWeight: '700',
    },
    itemCount: {
      fontSize: width * 0.035,
      fontWeight: '500',
    },
  });

  return (
    <View style={headerStyles.header}>
      <View style={headerStyles.headerContent}>
        <Text style={headerStyles.headerTitle}>{t.cart.title}</Text>
        <Text style={headerStyles.itemCount}>{totalProducts} {totalProducts === 1 ? t.cart.product : t.cart.products}</Text>
      </View>
    </View>
  );
};

  let isLoading = orderpading || addpading || minuspading || DeleteCardMutation.isPending
  if (isLoading) {
    return (
      <PawLoading />
    )
  }

  return (
    <SafeAreaView edges={["bottom","top"]} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Header items={totalItems}/>
      <View style={{flex:1,justifyContent:"space-between",flexDirection:"column-reverse"}}>
        {/* Checkout Button with Summary */}
        <View style={[styles.checkoutSection, { backgroundColor: colors.cardBackground, borderColor: colors.cardBorder }]}>
          <View style={styles.summaryPreview}>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{t.cart.summary.subtotal}</Text>
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>{subtotal.toFixed(2)} Da</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{t.cart.summary.delivery}</Text>
              <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>{deliveryFee} Da</Text>
            </View>
            <View style={styles.dividerThin} />
            <View style={styles.summaryRow}>
              <Text style={[styles.totalLabel, { color: colors.textPrimary }]}>{t.cart.summary.total}</Text>
              <Text style={[styles.totalValue, { color: colors.primary }]}>{total.toFixed(2)} Da</Text>
            </View>
          </View>
          <TouchableOpacity 
            onPress={handlePresentModalPress}
            style={[styles.checkoutButton, { backgroundColor: colors.primary }]}
            activeOpacity={0.8}
          >
            <MaterialIcons name="payment" size={width * 0.06} color={colors.textOnPrimary} />
            <Text style={[styles.checkoutButtonText, { color: colors.textOnPrimary }]}>{t.cart.checkout.buttonText}</Text>
          </TouchableOpacity>
        </View>

        {/* Cart Items */}
        <FlatList<CartItem>
          data={cardItems}
          keyExtractor={(item) => item?.id.toString()}
          contentContainerStyle={styles.listContainer}
          ItemSeparatorComponent={() => <View style={{ height: height * 0.015 }} />}
          showsVerticalScrollIndicator={false}
          renderItem={renderItem}
          initialNumToRender={4}
          maxToRenderPerBatch={2}
          windowSize={3}
          removeClippedSubviews={true}
        />
      </View>
      
      {/* Order Summary Modal */}
      <Modal 
        visible={showOrderSummaryModal} 
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowOrderSummaryModal(false)}
      >
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <Animated.View 
            entering={FadeInDown.duration(400)}
            style={[styles.orderSummaryModalContainer, { backgroundColor: colors.cardBackground }]}
          >
            {/* Header */}
            <View style={styles.summaryModalHeader}>
              <View style={styles.sheetHeader}>
                <View style={[styles.sheetIconContainer, { backgroundColor: colors.primary + '20' }]}>
                  <MaterialIcons name="receipt-long" size={width * 0.08} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>{t.cart.orderSummary.title}</Text>
                  <Text style={[styles.sheetSubtitle, { color: colors.textSecondary }]}>{totalItems} {totalItems === 1 ? t.cart.item : t.cart.items} {t.cart.orderSummary.inCart}</Text>
                </View>
              </View>
              <TouchableOpacity 
                style={styles.summaryCloseButton}
                onPress={() => setShowOrderSummaryModal(false)}
              >
                <Ionicons name="close-circle" size={width * 0.08} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />

            {/* Scrollable Products List */}
            <ScrollView 
              style={styles.summaryScrollView}
              showsVerticalScrollIndicator={false}
            >
              {cardItems?.map((item: CartItem, index: number) => (
                <View key={item.id?.toString() || index}>
                  <View>
                    <View>
                      <View style={[{ backgroundColor: colors.cardBackground }]}>
                        <MaterialIcons name="shopping-bag" size={width * 0.05} color={colors.primary} />
                      </View>
                      <View>
                        <Text style={[{ color: colors.textPrimary }]} numberOfLines={1}>Product ID: {item.productid}</Text>
                        <View>
                          <Text style={[{ color: colors.textSecondary }]}>Cart Item</Text>
                          <View style={[{ backgroundColor: colors.textSecondary }]} />
                          <Text style={[{ color: colors.textSecondary }]}>{t.cart.quantity}: {item.amount}</Text>
                        </View>
                      </View>
                    </View>
                    <Text style={[{ color: colors.textPrimary }]}>
                      {item.amount} Items
                    </Text>
                  </View>
                  {index < (cardItems?.length || 0) - 1 && (
                    <View style={[{ backgroundColor: colors.cardBorder }]} />
                  )}
                </View>
              ))}
            </ScrollView>

            {/* Fixed Footer */}
            <View style={styles.summaryModalFooter}>
              <View style={[styles.divider, { backgroundColor: colors.cardBorder }]} />
              <View style={styles.calculationSection}>
                <View style={styles.calcRow}>
                  <Text style={[styles.calcLabel, { color: colors.textSecondary }]}>{t.cart.summary.subtotal}</Text>
                  <Text style={[styles.calcValue, { color: colors.textPrimary }]}>{subtotal.toFixed(2)} Da</Text>
                </View>
                <View style={styles.calcRow}>
                  <View style={styles.deliveryInfo}>
                    <MaterialIcons name="local-shipping" size={width * 0.045} color={colors.textSecondary} />
                    <Text style={[styles.calcLabel, { color: colors.textSecondary }]}>{t.cart.summary.delivery}</Text>
                  </View>
                  <Text style={[styles.calcValue, { color: colors.textPrimary }]}>{deliveryFee} Da</Text>
                </View>
                <View style={[styles.divider, { marginVertical: height * 0.015, backgroundColor: colors.cardBorder }]} />
                <View style={styles.totalRow}>
                  <Text style={[styles.totalRowLabel, { color: colors.textPrimary }]}>{t.cart.summary.totalAmount}</Text>
                  <Text style={[styles.totalRowValue, { color: colors.primary }]}>{total.toFixed(2)} Da</Text>
                </View>
              </View>
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.confirmButton, { backgroundColor: colors.primary }]}
                  activeOpacity={0.8}
                  onPress={() => {
                    setShowOrderSummaryModal(false);
                    setShowUserDetailsModal(true);
                  }}
                >
                  <MaterialIcons name="check-circle" size={width * 0.06} color={colors.textOnPrimary} />
                  <Text style={[styles.confirmButtonText, { color: colors.textOnPrimary }]}>{t.cart.orderSummary.confirmButton}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.cancelButton, { backgroundColor: 'transparent', borderColor: colors.primary }]}
                  activeOpacity={0.8}
                  onPress={() => setShowOrderSummaryModal(false)}
                >
                  <MaterialIcons name="close" size={width * 0.05} color={colors.primary} />
                  <Text style={[styles.cancelButtonText, { color: colors.primary }]}>{t.cart.orderSummary.cancelButton}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* User Details Modal */}
      <Modal 
        visible={showUserDetailsModal} 
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowUserDetailsModal(false)}
      >
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <Animated.View 
            entering={FadeInDown.duration(400)}
            style={[styles.formModalContainer, { backgroundColor: colors.cardBackground }]}
          >
            <View style={styles.formHeader}>
              <View style={[styles.formIconCircle, { backgroundColor: colors.primary + '20', borderColor: colors.primary }]}>
                <MaterialIcons name="person" size={width * 0.08} color={colors.primary} />
              </View>
              <Text style={[styles.formTitle, { color: colors.textPrimary }]}>{t.cart.deliveryInfo.title}</Text>
              <Text style={[styles.formSubtitle, { color: colors.textSecondary }]}>{t.cart.deliveryInfo.subtitle}</Text>
            </View>

            <ScrollView 
              showsVerticalScrollIndicator={false}
              style={styles.formScrollView}
            >
              {/* Name Field */}
              <View style={styles.formGroup}>
                <View style={styles.labelRow}>
                  <MaterialIcons name="person-outline" size={width * 0.05} color={colors.primary} />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>{t.cart.deliveryInfo.name}</Text>
                  <Text style={styles.required}>*</Text>
                </View>
                <Controller
                  control={control}
                  name="name"
                  rules={{ 
                    required: t.cart.deliveryInfo.nameRequired,
                    minLength: {
                      value: 3,
                      message: t.cart.deliveryInfo.nameMinLength
                    }
                  }}
                  render={({ field: { onChange, value } }) => (
                    <View>
                      <TextInput
                        style={[styles.input, errors.name && styles.inputError, { 
                          backgroundColor: colors.cardBackground, 
                          borderColor: errors.name ? colors.error : colors.cardBorder,
                          color: colors.textPrimary
                        }]}
                        placeholder={t.cart.deliveryInfo.namePlaceholder}
                        placeholderTextColor={colors.textSecondary}
                        value={value}
                        onChangeText={onChange}
                      />
                      {errors.name && (
                        <View style={styles.errorContainer}>
                          <MaterialIcons name="error-outline" size={width * 0.04} color={colors.error} />
                          <Text style={[styles.errorText, { color: colors.error }]}>{errors.name.message}</Text>
                        </View>
                      )}
                    </View>
                  )}
                />
              </View>

              {/* Phone Number Field */}
              <View style={styles.formGroup}>
                <View style={styles.labelRow}>
                  <MaterialIcons name="phone" size={width * 0.05} color={colors.primary} />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>{t.cart.deliveryInfo.phone}</Text>
                  <Text style={styles.required}>*</Text>
                </View>
                <Controller
                  control={control}
                  name="phoneNumber"
                  rules={{ 
                    required: t.cart.deliveryInfo.phoneRequired,
                    pattern: {
                      value: /^[0-9]{10}$/,
                      message: t.cart.deliveryInfo.phoneInvalid
                    }
                  }}
                  render={({ field: { onChange, value } }) => (
                    <View>
                      <TextInput
                        style={[styles.input, errors.phoneNumber && styles.inputError, { 
                          backgroundColor: colors.cardBackground, 
                          borderColor: errors.phoneNumber ? colors.error : colors.cardBorder,
                          color: colors.textPrimary
                        }]}
                        placeholder={t.cart.deliveryInfo.phonePlaceholder}
                        placeholderTextColor={colors.textSecondary}
                        value={value}
                        onChangeText={onChange}
                        keyboardType="phone-pad"
                        maxLength={10}
                      />
                      {errors.phoneNumber && (
                        <View style={styles.errorContainer}>
                          <MaterialIcons name="error-outline" size={width * 0.04} color={colors.error} />
                          <Text style={[styles.errorText, { color: colors.error }]}>{errors.phoneNumber.message}</Text>
                        </View>
                      )}
                    </View>
                  )}
                />
              </View>

              {/* Address Field */}
              <View style={styles.formGroup}>
                <View style={styles.labelRow}>
                  <MaterialIcons name="location-on" size={width * 0.05} color={colors.primary} />
                  <Text style={[styles.label, { color: colors.textPrimary }]}>{t.cart.deliveryInfo.address}</Text>
                  <Text style={styles.required}>*</Text>
                </View>
                <Controller
                  control={control}
                  name="address"
                  rules={{ 
                    required: t.cart.deliveryInfo.addressRequired,
                    minLength: {
                      value: 10,
                      message: t.cart.deliveryInfo.addressMinLength
                    }
                  }}
                  render={({ field: { onChange, value } }) => (
                    <View>
                      <TextInput
                        style={[styles.textArea, errors.address && styles.inputError, { 
                          backgroundColor: colors.cardBackground, 
                          borderColor: errors.address ? colors.error : colors.cardBorder,
                          color: colors.textPrimary
                        }]}
                        placeholder={t.cart.deliveryInfo.addressPlaceholder}
                        placeholderTextColor={colors.textSecondary}
                        value={value}
                        onChangeText={onChange}
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                      />
                      {errors.address && (
                        <View style={styles.errorContainer}>
                          <MaterialIcons name="error-outline" size={width * 0.04} color={colors.error} />
                          <Text style={[styles.errorText, { color: colors.error }]}>{errors.address.message}</Text>
                        </View>
                      )}
                    </View>
                  )}
                />
              </View>
            </ScrollView>

            <View style={styles.formButtonContainer}>
              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: colors.primary }]}
                activeOpacity={0.8}
                onPress={handleSubmit(onSubmitUserDetails)}
              >
                <MaterialIcons name="arrow-forward" size={width * 0.06} color={colors.textOnPrimary} />
                <Text style={[styles.submitButtonText, { color: colors.textOnPrimary }]}>{t.cart.deliveryInfo.continueButton}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.formCancelButton, { backgroundColor: 'transparent', borderColor: colors.primary }]}
                activeOpacity={0.8}
                onPress={() => {
                  setShowUserDetailsModal(false);
                  reset();
                }}
              >
                <Text style={[styles.formCancelButtonText, { color: colors.primary }]}>{t.cart.deliveryInfo.cancelButton}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => {
                setShowUserDetailsModal(false);
                reset();
              }}
            >
              <Ionicons name="close-circle" size={width * 0.08} color={colors.textSecondary} />
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>

      {/* Confirmation Modal */}
      <Modal 
        visible={isvisibel} 
        transparent={true}
        animationType="fade"
        onRequestClose={() => setisvisibel(false)}
      >
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <Animated.View 
            entering={FadeInDown.duration(400)}
            style={[styles.confirmModalContainer, { backgroundColor: colors.cardBackground }]}
          >
            <View style={styles.confirmIconContainer}>
              <View style={[styles.confirmIconCircle, { backgroundColor: colors.success + '20', borderColor: colors.success }]}>
                <MaterialIcons name="task-alt" size={width * 0.15} color={colors.success} />
              </View>
            </View>

            <Text style={[styles.confirmModalTitle, { color: colors.textPrimary }]}>{t.cart.confirmOrder.title}</Text>
            
            <View style={[styles.userInfoCard, { backgroundColor: colors.primary + '20' }]}>
              <View style={styles.infoRow}>
                <MaterialIcons name="person" size={width * 0.05} color={colors.primary} />
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{t.cart.deliveryInfo.name}</Text>
                  <Text style={[styles.infoValue, { color: colors.textPrimary }]}>{infodata.name}</Text>
                </View>
              </View>
              
              <View style={styles.infoRow}>
                <MaterialIcons name="phone" size={width * 0.05} color={colors.primary} />
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{t.cart.deliveryInfo.phone}</Text>
                  <Text style={[styles.infoValue, { color: colors.textPrimary }]}>{infodata.phone}</Text>
                </View>
              </View>
              
              <View style={styles.infoRow}>
                <MaterialIcons name="location-on" size={width * 0.05} color={colors.primary} />
                <View style={styles.infoContent}>
                  <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{t.cart.deliveryInfo.address}</Text>
                  <Text style={[styles.infoValue, { color: colors.textPrimary }]}>{infodata.address}</Text>
                </View>
              </View>
            </View>

            <View style={[styles.orderSummaryCard, { backgroundColor: colors.primary }]}>
              <View style={styles.summaryCardRow}>
                <View style={styles.summaryCardLeft}>
                  <MaterialIcons name="shopping-cart" size={width * 0.05} color={colors.textOnPrimary} />
                  <Text style={[styles.summaryCardLabel, { color: colors.textOnPrimary }]}>{t.cart.totalItems}</Text>
                </View>
                <Text style={[styles.summaryCardValue, { color: colors.textOnPrimary }]}>{totalItems}</Text>
              </View>
              
              <View style={[styles.summaryCardDivider, { backgroundColor: colors.textOnPrimary + '40' }]} />
              
              <View style={styles.summaryCardRow}>
                <View style={styles.summaryCardLeft}>
                  <MaterialIcons name="payments" size={width * 0.05} color={colors.textOnPrimary} />
                  <Text style={[styles.summaryCardLabel, { color: colors.textOnPrimary }]}>{t.cart.summary.totalAmount}</Text>
                </View>
                <Text style={[styles.summaryCardAmount, { color: colors.textOnPrimary }]}>{total.toFixed(2)} Da</Text>
              </View>
            </View>

            <View style={styles.confirmButtonContainer}>
              <TouchableOpacity
                style={[styles.confirmOrderButton, { backgroundColor: colors.primary }]}
                activeOpacity={0.8}
                onPress={()=>{setneworder()}}
              >
                <MaterialIcons name="check-circle" size={width * 0.06} color={colors.textOnPrimary} />
                <Text style={[styles.confirmOrderButtonText, { color: colors.textOnPrimary }]}>{t.cart.confirmOrder.confirmButton}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.cancelOrderButton, { backgroundColor: 'transparent', borderColor: colors.primary }]}
                activeOpacity={0.8}
                onPress={() => setisvisibel(false)}
              >
                <MaterialIcons name="cancel" size={width * 0.05} color={colors.primary} />
                <Text style={[styles.cancelOrderButtonText, { color: colors.primary }]}>{t.cart.confirmOrder.cancelButton}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setisvisibel(false)}
            >
              <Ionicons name="close-circle" size={width * 0.08} color={colors.textSecondary} />
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal 
        visible={showDeleteConfirm} 
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          setShowDeleteConfirm(false);
          setItemToDelete(null);
        }}
      >
        <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
          <Animated.View 
            entering={FadeInDown.duration(400)}
            style={[styles.confirmModalContainer, { backgroundColor: colors.cardBackground }]}
          >
            <View style={styles.confirmIconContainer}>
              <View style={[styles.confirmIconCircle, {backgroundColor: colors.error + '20', borderColor: colors.error}]}>
                <Fontisto name="trash" size={width * 0.15} color={colors.error} />
              </View>
            </View>

            <Text style={[styles.confirmModalTitle, { color: colors.textPrimary }]}>{t.cart.deleteItem.title}</Text>
            <Text style={[styles.confirmModalTitle, {fontSize: width * 0.04, fontWeight: '500', marginBottom: height * 0.03, color: colors.textSecondary}]}>
              {t.cart.deleteItem.subtitle}
            </Text>

            <View style={styles.confirmButtonContainer}>
              <TouchableOpacity
                style={[styles.confirmOrderButton, {backgroundColor: colors.error}]}
                activeOpacity={0.8}
                onPress={handleDeleteConfirm}
              >
                <Fontisto name="trash" size={width * 0.06} color={colors.textOnPrimary} />
                <Text style={[styles.confirmOrderButtonText, { color: colors.textOnPrimary }]}>{t.cart.deleteItem.confirmButton}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.cancelOrderButton, { backgroundColor: 'transparent', borderColor: colors.primary }]}
                activeOpacity={0.8}
                onPress={() => {
                  setShowDeleteConfirm(false);
                  setItemToDelete(null);
                }}
              >
                <MaterialIcons name="cancel" size={width * 0.05} color={colors.primary} />
                <Text style={[styles.cancelOrderButtonText, { color: colors.primary }]}>{t.cart.deleteItem.cancelButton}</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Empty State
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: width * 0.1,
  },
  emptyTitle: {
    fontSize: width * 0.06,
    fontWeight: '700',
    marginTop: height * 0.03,
    marginBottom: height * 0.01,
  },
  emptySubtitle: {
    fontSize: width * 0.04,
    textAlign: 'center',
  },
  continueShoppingButton: {
    borderRadius: width * 0.04,
    paddingVertical: height * 0.02,
    paddingHorizontal: width * 0.1,
    marginTop: height * 0.02,
  },
  continueShoppingText: {
    fontSize: width * 0.04,
    fontWeight: '700',
  },
  // List Styles
  listContainer: {
    paddingVertical: height * 0.015,
  },
  // Card Styles
  card: {
    borderRadius: width * 0.04,
    marginHorizontal: width * 0.04,
    marginVertical: height * 0.01,
    borderWidth: 1,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  imageContainer: {
    borderTopLeftRadius: width * 0.04,
    borderTopRightRadius: width * 0.04,
    overflow: 'hidden',
    aspectRatio: 1,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  stockBadge: {
    position: 'absolute',
    top: width * 0.03,
    right: width * 0.03,
    paddingHorizontal: width * 0.025,
    paddingVertical: height * 0.005,
    borderRadius: width * 0.03,
    borderWidth: 1,
  },
  stockText: {
    fontSize: width * 0.03,
    fontWeight: '700',
  },
  infoContainer: {
    padding: width * 0.04,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: height * 0.015,
  },
  productInfo: {
    flex: 1,
    marginRight: width * 0.02,
  },
  name: {
    fontSize: width * 0.048,
    fontWeight: '700',
    marginBottom: height * 0.008,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.015,
  },
  category: {
    fontSize: width * 0.035,
    fontWeight: '500',
  },
  deleteButton: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: width * 0.05,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: width * 0.02,
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: width * 0.03,
    marginBottom: 2,
  },
  price: {
    fontSize: width * 0.042,
    fontWeight: '700',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: width * 0.08,
    paddingHorizontal: width * 0.015,
    paddingVertical: height * 0.008,
    gap: width * 0.02,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  controlButton: {
    width: width * 0.08,
    height: width * 0.08,
    justifyContent: 'center',
    alignItems: 'center',
  },
  amountContainer: {
    borderRadius: width * 0.03,
    width: width * 0.12,
    height: width * 0.09,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  amountText: {
    fontSize: width * 0.045,
    fontWeight: '700',
  },
  totalPriceContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  totalPriceLabel: {
    fontSize: width * 0.03,
    marginBottom: 2,
  },
  totalPrice: {
    fontSize: width * 0.045,
    fontWeight: '700',
  },
  // Checkout Section
  checkoutSection: {
    borderRadius: width * 0.05,
    padding: width * 0.04,
    marginVertical: height * 0.02,
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    borderWidth: 1,
  },
  summaryPreview: {
    marginBottom: height * 0.015,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: height * 0.008,
  },
  summaryLabel: {
    fontSize: width * 0.038,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: width * 0.038,
    fontWeight: '600',
  },
  dividerThin: {
    height: 1,
    opacity: 0.2,
    marginVertical: height * 0.01,
  },
  totalLabel: {
    fontSize: width * 0.048,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: width * 0.05,
    fontWeight: '700',
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: height * 0.02,
    borderRadius: width * 0.08,
    gap: width * 0.025,
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  checkoutButtonText: {
    fontSize: width * 0.048,
    fontWeight: '700',
  },
  // Order Summary Modal Styles
  orderSummaryModalContainer: {
    borderRadius: width * 0.06,
    width: '100%',
    maxWidth: width * 0.95,
    maxHeight: height * 0.85,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  summaryModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.025,
    paddingBottom: height * 0.015,
    backgroundColor: 'transparent',
  },
  summaryCloseButton: {
    padding: width * 0.02,
  },
  summaryScrollView: {
    maxHeight: height * 0.45,
    paddingHorizontal: width * 0.05,
  },
  summaryModalFooter: {
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.015,
    paddingBottom: height * 0.025,
    backgroundColor: 'transparent',
    borderTopWidth: 1,
  },
  // Added missing styles
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: width * 0.03,
  },
  sheetIconContainer: {
    width: width * 0.12,
    height: width * 0.12,
    borderRadius: width * 0.06,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetTitle: {
    fontSize: width * 0.055,
    fontWeight: '700',
    marginBottom: height * 0.005,
  },
  sheetSubtitle: {
    fontSize: width * 0.035,
    opacity: 0.7,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: height * 0.015,
  },
  summaryItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  itemIconContainer: {
    width: width * 0.1,
    height: width * 0.1,
    borderRadius: width * 0.05,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: width * 0.03,
  },
  itemTextContainer: {
    flex: 1,
  },
  summaryItemName: {
    fontSize: width * 0.04,
    fontWeight: '600',
    marginBottom: height * 0.005,
  },
  itemDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.02,
  },
  summaryItemCategory: {
    fontSize: width * 0.03,
    opacity: 0.7,
  },
  itemDot: {
    width: width * 0.015,
    height: width * 0.015,
    borderRadius: width * 0.0075,
  },
  summaryItemQty: {
    fontSize: width * 0.03,
    opacity: 0.7,
  },
  summaryItemPrice: {
    fontSize: width * 0.04,
    fontWeight: '600',
  },
  itemSeparator: {
    height: 1,
    opacity: 0.1,
    marginVertical: height * 0.01,
  },
  // Bottom Sheet Styles (keeping for reference but not used)
  bottomSheetWrapper: {
    flex: 1,
  },
  divider: {
    height: 1,
    opacity: 0.3,
    marginVertical: height * 0.015,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: width * 0.05,
  },
  modalContainer: {
    borderRadius: width * 0.06,
    width: '100%',
    maxWidth: width * 0.95,
    maxHeight: height * 0.85,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.025,
    paddingBottom: height * 0.015,
  },
  modalTitle: {
    fontSize: width * 0.055,
    fontWeight: '700',
  },
  closeButton: {
    padding: width * 0.02,
  },
  modalContent: {
    paddingHorizontal: width * 0.05,
    paddingBottom: height * 0.02,
  },
  inputGroup: {
    marginBottom: height * 0.02,
  },
  label: {
    fontSize: width * 0.04,
    fontWeight: '600',
    marginBottom: height * 0.01,
  },
  input: {
    borderRadius: width * 0.03,
    padding: width * 0.04,
    fontSize: width * 0.04,
    borderWidth: 1,
  },
  errorText: {
    fontSize: width * 0.03,
    marginTop: height * 0.005,
  },
  modalFooter: {
    paddingHorizontal: width * 0.05,
    paddingTop: height * 0.015,
    paddingBottom: height * 0.025,
    borderTopWidth: 1,
  },
  calculationSection: {
    width: '100%',
  },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: height * 0.005,
  },
  calcLabel: {
    fontSize: width * 0.035,
  },
  calcValue: {
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.02,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: height * 0.01,
  },
  totalRowLabel: {
    fontSize: width * 0.045,
    fontWeight: '700',
  },
  totalRowValue: {
    fontSize: width * 0.045,
    fontWeight: '700',
  },
  actionButtons: {
    flexDirection: 'column',
    gap: height * 0.015,
    marginTop: height * 0.02,
  },
  confirmButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    gap: width * 0.02,
  },
  confirmButtonText: {
    fontSize: width * 0.04,
    fontWeight: '700',
  },
  cancelButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    borderWidth: 1,
    gap: width * 0.02,
  },
  cancelButtonText: {
    fontSize: width * 0.04,
    fontWeight: '700',
  },
  formModalContainer: {
    borderRadius: width * 0.06,
    width: '100%',
    maxWidth: width * 0.95,
    maxHeight: height * 0.85,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  formHeader: {
    alignItems: 'center',
    paddingVertical: height * 0.03,
    paddingHorizontal: width * 0.05,
  },
  formIconCircle: {
    width: width * 0.15,
    height: width * 0.15,
    borderRadius: width * 0.075,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: height * 0.02,
  },
  formTitle: {
    fontSize: width * 0.055,
    fontWeight: '700',
    marginBottom: height * 0.01,
  },
  formSubtitle: {
    fontSize: width * 0.035,
    textAlign: 'center',
    opacity: 0.7,
  },
  formScrollView: {
    paddingHorizontal: width * 0.05,
    maxHeight: height * 0.5,
  },
  formGroup: {
    marginBottom: height * 0.02,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.01,
    gap: width * 0.02,
  },

  required: {
    color: 'red',
  },

  inputError: {
    borderColor: 'red',
  },
  textArea: {
    borderRadius: width * 0.03,
    padding: width * 0.04,
    fontSize: width * 0.04,
    borderWidth: 1,
    textAlignVertical: 'top',
    height: height * 0.15,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: height * 0.005,
    gap: width * 0.01,
  },
  formButtonContainer: {
    paddingHorizontal: width * 0.05,
    paddingVertical: height * 0.02,
    gap: height * 0.015,
  },
  submitButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    gap: width * 0.02,
  },
  submitButtonText: {
    fontSize: width * 0.04,
    fontWeight: '700',
  },
  formCancelButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    borderWidth: 1,
    gap: width * 0.02,
  },
  formCancelButtonText: {
    fontSize: width * 0.04,
    fontWeight: '700',
  },
  // Confirm modal styles
  confirmModalContainer: {
    borderRadius: width * 0.06,
    width: '100%',
    maxWidth: width * 0.95,
    maxHeight: height * 0.85,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    padding: width * 0.05,
  },
  confirmIconContainer: {
    alignItems: 'center',
    marginBottom: height * 0.02,
  },
  confirmIconCircle: {
    width: width * 0.2,
    height: width * 0.2,
    borderRadius: width * 0.1,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    marginBottom: height * 0.02,
  },
  confirmModalTitle: {
    fontSize: width * 0.05,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: height * 0.02,
  },
  userInfoCard: {
    borderRadius: width * 0.03,
    padding: width * 0.04,
    marginBottom: height * 0.02,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: height * 0.015,
  },
  infoContent: {
    marginLeft: width * 0.03,
  },
  infoLabel: {
    fontSize: width * 0.03,
    opacity: 0.7,
    marginBottom: height * 0.005,
  },
  infoValue: {
    fontSize: width * 0.04,
    fontWeight: '600',
  },
  orderSummaryCard: {
    borderRadius: width * 0.03,
    padding: width * 0.04,
    marginBottom: height * 0.03,
  },
  summaryCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.01,
  },
  summaryCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: width * 0.02,
  },
  summaryCardLabel: {
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  summaryCardValue: {
    fontSize: width * 0.035,
    fontWeight: '600',
  },
  summaryCardAmount: {
    fontSize: width * 0.045,
    fontWeight: '700',
  },
  summaryCardDivider: {
    height: 1,
    opacity: 0.3,
    marginVertical: height * 0.015,
  },
  confirmButtonContainer: {
    flexDirection: 'column',
    gap: height * 0.015,
  },
  confirmOrderButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    gap: width * 0.02,
  },
  confirmOrderButtonText: {
    fontSize: width * 0.04,
    fontWeight: '700',
  },
  cancelOrderButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: height * 0.015,
    borderRadius: width * 0.03,
    borderWidth: 1,
    gap: width * 0.02,
  },
  cancelOrderButtonText: {
    fontSize: width * 0.04,
    fontWeight: '700',
  },
});
