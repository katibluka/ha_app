import * as SQLite from "expo-sqlite";

// ====== Types ======
export type AddToCartResult =
  | {
      success?: boolean;
      error?: boolean;
      messageerror?: string;
      messagesuccess?: string;
    }
  | undefined;

export type DataOfCartLocal = {
  id: number;
  userid: number;
  productid: number;
  name: string;
  amount: number;
};
export type DataOfCarttoServer = {
  productid: number;
  amount: number;
};

export type GetAllCardsResult =
  | {
      success?: boolean;
      error?: boolean;
      messageerror?: string;
      messagesuccess?: string;
      data?: DataOfCartLocal[];
    }
  | undefined;

// ====== Helpers ======
function extractFormData(
  formdata: FormData
): { productid: string; userid: string; amount?: string } {
  return {
    productid: formdata.get("productid") as string,
    userid: formdata.get("userid") as string,
    amount: formdata.get("amount") as string | undefined,
  };
}

// ====== Cart Functions ======

// Add a new product to cart
export async function addCardLocal(
  formdata: FormData,
  db: SQLite.SQLiteDatabase
): Promise<AddToCartResult> {
  try {
    const { productid, userid,amount } = extractFormData(formdata);
    const results = await db.runAsync(
      "INSERT INTO card (productid, userid, amount) VALUES (?, ?, ?)",
      [productid, userid, amount ?? "1"]
    );

    if (results.changes) return { success: true };
    return { error: true, messageerror: "Insert failed" };
  } catch (error) {
    // Error logging removed for production
    return { error: true, messageerror: "Unexpected error" };
  }
}

// Delete a product from cart
export async function deleteCard(
  formdata: FormData,
  db: SQLite.SQLiteDatabase
): Promise<AddToCartResult> {
  try {
    const { productid, userid } = extractFormData(formdata);
    const results = await db.runAsync(
      "DELETE FROM card WHERE productid = ? AND userid = ?",
      [productid, userid]
    );

    if (results.changes) return { success: true };
    return { error: true, messageerror: "Delete failed" };
  } catch (error) {
    // Error logging removed for production
    return { error: true, messageerror: "Unexpected error" };
  }
}

// Get all products in cart for a user
export async function getAllCard(
  formdata: FormData,
  db: SQLite.SQLiteDatabase
): Promise<GetAllCardsResult> {
  try {
    const { userid } = extractFormData(formdata);
    const results = await db.getAllAsync<DataOfCartLocal>(
      "SELECT * FROM card WHERE userid = ? ORDER BY id ASC",
      [userid]
    );

    if (results) return { success: true, data: results };
    return { error: true, messageerror: "No data found" };
  } catch (error) {
    // Error logging removed for production
    return { error: true, messageerror: "Unexpected error" };
  }
}

// Increase amount of a product in cart
export async function addAmountLocal(
  formdata: FormData,
  db: SQLite.SQLiteDatabase
): Promise<AddToCartResult> {
  try {
    const { productid, userid, amount } = extractFormData(formdata);
    // Removed console.log for production
    const rows = await db.getAllAsync<{ amount: number }>(
      "SELECT amount FROM card WHERE userid = ? AND productid = ?",
      [userid, productid]
    );
    if (rows.length > 0) {
      const newAmount = rows[0].amount + Number(amount);
      const result = await db.runAsync(
        "UPDATE card SET amount = ? WHERE userid = ? AND productid = ?",
        [newAmount, userid, productid]
      );
      if (result.changes) return { success: true };
    }
    return { error: true, messageerror: "Update failed" };
  } catch (error) {
    // Error logging removed for production
    return { error: true, messageerror: "Unexpected error" };
  }
}

// Decrease amount of a product in cart
export async function minusAmountLocal(
  formdata: FormData,
  db: SQLite.SQLiteDatabase
): Promise<AddToCartResult> {
  try {
    const { productid, userid, amount } = extractFormData(formdata);

    const rows = await db.getAllAsync<{ amount: number }>(
      "SELECT amount FROM card WHERE userid = ? AND productid = ?",
      [userid, productid]
    );

    if (rows.length > 0 && rows[0].amount > 1) {
      const newAmount = rows[0].amount - Number(amount);
      const result = await db.runAsync(
        "UPDATE card SET amount = ? WHERE userid = ? AND productid = ?",
        [newAmount, userid, productid]
      );
      if (result.changes) return { success: true };
    }
    return { error: true, messageerror: "Cannot reduce below 1" };
  } catch (error) {
    // Error logging removed for production
    return { error: true, messageerror: "Unexpected error" };
  }
}

// Delete product from cart (local)
export async function deleteCardLocal(
  formdata: FormData,
  db: SQLite.SQLiteDatabase
): Promise<AddToCartResult> {
  try {
    const { productid, userid } = extractFormData(formdata);
    
    const result = await db.runAsync(
      "DELETE FROM card WHERE userid = ? AND productid = ?",
      [userid, productid]
    );
    if (result.changes) return { success: true };
    return { error: true, messageerror: "Delete failed" };
  } catch (error) {
    // Error logging removed for production
    return { error: true, messageerror: "Unexpected error" };
  }
}
export async function deleteAllCardsLocal(
  db: SQLite.SQLiteDatabase
): Promise<AddToCartResult> {
  try {
    const result = await db.runAsync(
      "DELETE FROM card ",
    );
    if (result.changes) return { success: true };
    return { error: true, messageerror: "Delete failed" };
  } catch (error) {
    // Error logging removed for production
    return { error: true, messageerror: "Unexpected error" };
  }
}
