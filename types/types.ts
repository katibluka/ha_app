// {"data": [{"amount": "1", "id": 1, "productid": "2", "userid": "9"}], "success": true}

import { ReactNode } from "react";


export type CardData = {
   amount : string,
   id : number,
   productid: number,
   userid: number
}
export type TheCardData = {
  data  : CardData[]
}

export type Product = {
  id?: number;
  name?: string;
  category?: string;
  animal?: string;
  description?: string;
  price?: number;
  location? : string,
  rating?: number;
  comments?: {
    user: string;
    text: string;
    stars: number;
    id: number,
  }[];
  stars?:{id :number}[]
  in_stock?: boolean;
  image_url?: string;
  amount? : string,
  productid?: number,
};

export type alldata = {
  data : Product[]
}
export type alldatabyid = {
  data : Product
}


export type ProductCard ={
  productid : number,
  name : string,
  category : string,
  rating : string,
  price : number,
  in_stock :boolean,
  image_url : string,
  amount : number,
  description : string,
}
export type AllProductOfCard ={
  data : ProductCard[]
}
export type ProductCards ={
  name: ReactNode;
  id : number,
  productid : number,
  category : string,
  price : number,
  image : string,
  amount : number,
  title_18n : {
    ar : string,
    fr : string,
    en : string
  }
}
export type AllProductOfCards ={
  data : ProductCards[]
}

export type  VeterinaryResponse ={
  SuccesInformation?: string; // e.g., "all data",
  ErrorInformation?: string; // e.g., "all data",
  success?: boolean,
  error?: boolean,
  data : VeterinaryResponsedata[],
}

export type VeterinaryResponsedata = {
    firstname: string;
    secendname: string;
    id: number;
    des: string;
    rating: number | null;
    user_id: number;
    experience: string;
    

};
export type  ResponseVeterinaryalldata ={
  SuccesInformation?: string; // e.g., "all data",
  ErrorInformation?: string; // e.g., "all data",
  success?: boolean,
  error?: boolean,
  data : VeterinaryResponsealldata,
}
export type VeterinaryResponsealldata = {
    firstname: string;
    email: string;
    phone: string;
    secendname: string;
    id: number;
    des: string;
    rating: number | null;
    specialty: string | null;
    wilaya: string;
    commune: string;
    userid: number;
    experience: string;
    services: string | null; // or array if needed
    specialization: string | null;
    workinghoursfrom: string; // "HH:mm:ss"
    workinghoursto: string;   // "HH:mm:ss"


};

// appoitments
export type allappoitmentsdata ={
  data : appoitments[],
  SuccessMessage? : string,
  ErrorMessage? : string,
  success? : boolean,
  error ?: boolean
}
export type appoitments ={
  id : number,
  user_id : number,
  vet_id: number,
  date : string,
  time : string,
  status : "Pending" | "Confirmed" |"Completed" | "Rejected",
  firstname : string,
  secendname : string,
}

export type alladeatailsppoitmentsdata ={
  data : alldestailsofappoitments,
  SuccessMessage? : string,
  ErrorMessage? : string,
  success? : boolean,
  error ?: boolean
}
export type alldestailsofappoitments ={
  id : number,
  vet_id: number,
  date : string,
  time : string,
  status : "Pending" | "Confirmed" |"Completed" | "Rejected",
  firstname : string,
  secendname : string,
  vet_phone : string,
  user_phone: string,
  email : string,
  wilaya:string,
  commune : string
}
export type dataofcardofappiofvet ={
  data : allcardsofappiofvet[],
  SuccessMessage? : string,
  ErrorMessage? : string,
  success? : boolean,
  error ?: boolean
}
export type allcardsofappiofvet ={
  id : number,
  vet_id: number,
  date : string,
  time : string,
  status : "Pending" | "Confirmed" |"Completed" | "Rejected",
  notes : string,
  name : string,
  user_id : string,
  service : string,
  phone : string
}

//
export type dataofcateroys ={
  data?: allcateroys[],
  SuccessInformation? : string,
  ErrorInformation? : string,
  success? : boolean,
  error ?: boolean
}
export type allcateroys ={
  code : string,
  created_at : string,
  id: number,
  name_i18n : {
    ar: string,
    en: string,
    fr: string
  },
  image : string ,
  updated_at : string,
}
export type dataofcateroysofgroups ={
  data?: allcateroysofgroups[],
  SuccessInformation? : string,
  ErrorInformation? : string,
  success? : boolean,
  error ?: boolean
}
export type allcateroysofgroups ={
  code : string,
  id: number,
  animal_id?: number
  name_i18n : {
    ar: string,
    en: string,
    fr: string
  },
}
export type dataofcateroysofgroupsofitmes ={
  data?: allcateroysofgroupsofitmes[],
  SuccessInformation? : string,
  ErrorInformation? : string,
  success? : boolean,
  error ?: boolean
}
export type allcateroysofgroupsofitmes ={
  code : string,
  id: number,
  name_i18n : {
    ar: string,
    en: string,
    fr: string
  },
  group_id : number
}

//


export type Fields = {
    similar_products: any;
    id : number,
    title_i18n :{
      fr: string,
      en: string,
      ar: string,
    },
    description_i18n :{
      fr: string,
      en: string,
      ar: string,
    },
    animal_id: number,
    group_id: number,
    itmes_id: number,
    stars : number,
    price : string,
    image : string,
    images :{
      url : string,
      id : string
    }[],
    is_active : boolean,
    created_at : string,
    updated_at : string,
    comments?  : {
      id  : string,
      text : string
    }[]
    
}

export type resutls = {
  data : Fields[]
}
export type resutlsonoproduct = {
  data : Fields
}


