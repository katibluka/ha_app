import uuid from "react-native-uuid";
import * as SecureStore from 'expo-secure-store';

export type AuthDatalogin = {
  token: string | null;
};


export async function save(key:string, value:AuthDatalogin) {
  await SecureStore.setItemAsync(key, JSON.stringify(value));
}
export async function savetokenlocal(key:string, value:string) {
  await SecureStore.setItemAsync(key, value);
}
type AuthDatalocal = {
  success?: boolean,
  error?: boolean,
  token ?: string
};

export const gettokenlocal = async (key:string): Promise<AuthDatalocal | null> => {
  const result = await SecureStore.getItemAsync(key);
  if (!result) return {error : true};
  try {
    return {success : true,token : result};
  } catch (err) {
    console.error("Failed to parse stored auth:", err);
    return null;
  }
};




type AuthData = {
  succes?: boolean,
  error?: boolean,
  payload? : {
     token: string | null; 
  }
};


export const getValueFor = async (key:string): Promise<AuthData | null> => {
  const result = await SecureStore.getItemAsync(key);
  if (!result) return {
    error : true
  };
  try {
    const parsed: {
     token: string | null;
    } = JSON.parse(result);
    return {
      succes : true,
      payload : parsed
      
    };
  } catch (err) {
    console.error("Failed to parse stored auth:", err);
    return null;
  }
};

export async function DeletThetoken(key:string):Promise<{success?:boolean}> {
  await SecureStore.deleteItemAsync(key);
    return {
        success : true
    }
}