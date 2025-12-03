import PawLoading from "@/clientComponent/loading";
import {
  DeletThetoken,
  gettokenlocal,
  getValueFor,
  savetokenlocal
} from "@/clientComponent/token";
import { DataOfCartLocal, getAllCard } from "@/database/db";
import apiClient from '@/src/services/api/client';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as LocalAuthentication from "expo-local-authentication";
import { useSQLiteContext } from "expo-sqlite";
import React, {
  createContext,
  Dispatch,
  ReactElement,
  ReactNode,
  SetStateAction,
  useContext,
  useEffect,
  useState
} from "react";
import { Alert } from "react-native";
import uuid from "react-native-uuid";

type TheContextType = {
  log: boolean;
  setlog: Dispatch<SetStateAction<boolean>>;
  ver: boolean;
  setver: Dispatch<SetStateAction<boolean>>;
  setimages: Dispatch<SetStateAction<{ img: string }[]>>;
  allimage: { img: string }[];
  isAuthenticated: boolean;
  setIsAuthenticated: Dispatch<SetStateAction<boolean>>;
  setloading: Dispatch<SetStateAction<boolean>>;
  loading : boolean,
  setIds: Dispatch<SetStateAction<number[]>>;
  ids: number[];
  Authentication: () => Promise<void>;
  logout: () => void;
  get: () => Promise<void>;
  usersrole: "veterinary" | "user";
  localdata: DataOfCartLocal[];
  setLocalData: Dispatch<SetStateAction<DataOfCartLocal[]>>;
  useNotificationHandlers?: ()=>void,
  UserInformation : {
    UserInformation: {
    email?: string;
    firstname?: string;
    phone?: string;
    secendname?: string;
    accountverified?: boolean,
    image?: string,
    verifyotp ?: boolean,
    role ?: "user" |"veterinary" |"admin",
    accountstatus? : "pending" | "approved" | "rejected"
  };
  }
};

export type  lk ={
  UserInformation: {
    email?: string;
    firstname?: string;
    phone?: string;
    secendname?: string;
    accountverified?:boolean,
    verifyotp ?: boolean,
    image?: string,
    role ?: "user" |"veterinary" | "admin",
    accountstatus? : "pending" | "approved" | "rejected",
  };
}

const ProviderApp = createContext<TheContextType | undefined>(undefined);

const AppContextProvider = ({ children }: { children: ReactNode }): ReactElement => {
  let theQuery = useQueryClient()
  const [log, setlog] = useState(false);
  const db = useSQLiteContext();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [usersrole, setusersrole] = useState<"veterinary" | "user">("user");
  const [UserInformation, setUserInformation] = useState<lk>({UserInformation: {}});
  const [ver, setver] = useState(false);
  const [allimage, setimages] = useState<{ img: string }[]>([]);
  const [loading, setloading] = useState(true);
  const [localdata, setLocalData] = useState<DataOfCartLocal[]>([]);
  const [ids, setIds] = useState<number[]>([]);

  
  //
  const [lastActiveTime, setLastActiveTime] = useState(Date.now());
  const INACTIVITY_LIMIT = 5 * 60 * 1000; // 5 دقائق = 300000 ملي ثانية

  // 🔹 التحقق عند بدء التطبيق
  useEffect(() => {
    const checkLogin = async () => {
      const loggedIn = await AsyncStorage.getItem("isLoggedIn");
      setIsAuthenticated(loggedIn === "true");
      setloading(false);
    };
    checkLogin();
  }, []);

  // 🔹 مصادقة بالبصمة
  const authenticate = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) {
      Alert.alert("❌ لا يوجد دعم للبصمة أو Face ID");
      return;
    }

    const savedBiometrics = await LocalAuthentication.isEnrolledAsync();
    if (!savedBiometrics) {
      Alert.alert("⚠️ لم يتم إعداد بصمة أو Face ID");
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: "قم بتأكيد هويتك 🔒",
      fallbackLabel: "استخدام كلمة المرور",
    });

    if (result.success) {
      await AsyncStorage.setItem("isLoggedIn", "true");
      setIsAuthenticated(true);
      setLastActiveTime(Date.now());
      Alert.alert("✅ تم تسجيل الدخول بنجاح!");
    } else {
      Alert.alert("❌ فشل التحقق بالبصمة");
    }
  };

  // 🔹 تسجيل الخروج
  const logoutauth = async () => {
    await AsyncStorage.removeItem("isLoggedIn");
    setIsAuthenticated(false);
  };

  //
  /** Get cart from DB safely */
  async function get() {
    if (!db) return; // Guard
    const tokenData = await gettokenlocal("tokenlocal");
    if (tokenData?.token && tokenData?.success) {
      const formdata = new FormData();
      formdata.append("userid", tokenData.token);
      const results = await getAllCard(formdata, db);
      if (results?.data && results.success) {
        setLocalData(results.data);
        setIds(results.data.map((item) => item.id));
      }
    }
  }

  /** Logout */
  const logout = async () => {
    setloading(true);
    const result = await DeletThetoken("thetoken");
    if (result.success) {
      setIsAuthenticated(false);
      setloading(false);
      setUserInformation({UserInformation: {}});
      theQuery.clear();
      // <Redirect href={"/(drawer)"} />
    }
  };
  
  /** Auth check from secure store */
  const Authentication = async () => {
    setloading(true);
    const data = await getValueFor("thetoken");
    if (data?.succes && data.payload) {
      setloading(false);
      setIsAuthenticated(true);
      refetch();
    } else {
      setloading(false);
    }
  };

  /** Local token check & creation */
  const authlocal = async () => {
    try {
      const data = await gettokenlocal("tokenlocal");
      if (!isAuthenticated && !data?.success) {
        const newToken = uuid.v4().toString();
        await savetokenlocal("tokenlocal", newToken);
      }
      if (data?.success) {
        setloading(false);
      }
    } catch (err) {
      console.error("Error in authlocal:", err);
    }
  };

  /** Example user info query */
  const { data: userInfo, refetch } = useQuery({
    queryKey: ['getinfo'],
    queryFn: async () => {
      const response = await apiClient.get<lk>('/GetUsers');
      return response.data.data; // Extract the actual data from ApiResponse
    },
    enabled: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 30, // 30 minutes
  });

  useEffect(() => {
    if (userInfo) {
      setUserInformation({UserInformation: userInfo.UserInformation});
      setIsAuthenticated(true)
    }
  }, [userInfo])
  useEffect(() => {
    if (!db) return;
    (async () => {
      await Authentication();
      await authlocal();
      await get();
    })();
  }, [db]);


  if(loading){
    return (
      <>
        <PawLoading></PawLoading>
      </>
    )

  }
  return (
    <ProviderApp.Provider
      value={{
        UserInformation,
        // useNotificationHandlers,
        setloading,
        loading,
        log,
        setlog,
        ids,
        setIds,
        get,
        usersrole,
        setimages,
        setLocalData,
        Authentication,
        allimage,
        localdata,
        logout,
        ver,
        setver,
        setIsAuthenticated,
        isAuthenticated
      }}
    >
      {children}
    </ProviderApp.Provider>
  );
};

export default AppContextProvider;

export const useContextApp = () => {
  const ctx = useContext(ProviderApp);
  if (!ctx) throw Error("ProviderApp is missing in component tree");
  return ctx;
};