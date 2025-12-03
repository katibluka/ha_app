import { useAppTheme } from "@/src/contexts/ThemeContext";
import { Product } from "@/types/types";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Dimensions, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useDispatch } from "react-redux";
import { z } from "zod";
import { addCard, Card } from "../store/counterslice";
import { AppDispatch } from "../store/store";

const { width, height } = Dimensions.get("window");

const productSchema = z.object({
  amount: z.string(),
  
});

type ProductFormData = z.infer<typeof productSchema>;

export default function CardAdder({data}:{data?:Product})  {
  const { theme } = useAppTheme();
  const { colors } = theme;

  const { control, handleSubmit, setValue, reset, formState: { errors ,isSubmitting} } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      amount:""
    },
  });

  const dispatch = useDispatch<AppDispatch>();
  // const cards = useSelector((state: RootState) => state.counter.cards);
  
  const handleAdd = (thedataofinput : ProductFormData) => {
      const newCard: Card = {
          id: data?.id!,
          catigoru :data?.category!,
          amount :thedataofinput.amount
        };
        dispatch(addCard(newCard));
        // Removed console.log for production
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.heading, { color: colors.textPrimary }]}>Add To Card</Text>

      <Controller
         control={control}
         name="amount"
         render={({ field: { onChange, value } }) => (
             <BottomSheetTextInput
             value={""+value}
             onChangeText={onChange}
             placeholder="0"
             keyboardType="number-pad"
             placeholderTextColor={colors.textSecondary}
             style={{
                 backgroundColor: colors.inputBackground,
                 padding: width * 0.045,
                 borderRadius: 15,
                 fontSize: width * 0.03,
                 color: colors.textPrimary,
                 width:width*.85,
                 borderWidth :width*.01,
                 borderColor: colors.inputBorder,
                 marginBottom :height*.02,
             }}
             />
         )}
          />
        {errors.amount && <Text style={{ color: colors.error, marginTop: height * 0.01,fontSize:width*.03}}>{errors.amount.message}</Text>}


      <TouchableOpacity disabled={isSubmitting} style={[styles.addBtn, { backgroundColor: colors.primary }]} onPress={handleSubmit(handleAdd)}>
        {
            isSubmitting ? (
                <>
                  <ActivityIndicator size="large" color={colors.textOnPrimary} />
                </>
            ):(
                <>
                  <Text style={[styles.addBtnText, { color: colors.textOnPrimary }]}>Add To Card</Text>
                </>
            )
        }
      </TouchableOpacity>

      {/* {cards.map((card) => (
        <View key={card.id} style={styles.card}>
          <Text style={styles.cardTitle}>{card.title}</Text>
          <Text style={styles.cardDescription}>{card.description}</Text>
          <TouchableOpacity onPress={() => dispatch(removeCard(card.id))}>
            <Text style={styles.removeText}>Remove</Text>
          </TouchableOpacity>
        </View>
      ))} */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: width * 0.05,
    flex: 1,
  },
  heading: {
    fontSize: width * 0.06,
    fontWeight: "bold",
    marginBottom: height * 0.02,
  },
  addBtn: {
    padding: width * 0.04,
    borderRadius: width * 0.03,
    alignItems: "center",
    marginBottom: height * 0.03,
  },
  addBtnText: {
    fontSize: width * 0.045,
    fontWeight: "bold",
  },
  card: {
    padding: width * 0.04,
    borderRadius: width * 0.03,
    marginBottom: height * 0.015,
  },
  cardTitle: {
    fontSize: width * 0.045,
    fontWeight: "bold",
  },
  cardDescription: {
    fontSize: width * 0.04,
    marginTop: height * 0.005,
  },
  removeText: {
    marginTop: height * 0.005,
  },
});