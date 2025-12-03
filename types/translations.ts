import { ReactNode } from "react";

export type Language = 'en' | 'fr' | 'ar';

export interface AddCategoryTranslations {
  title: string;
  typeArabic: string;
  typeEnglish: string;
  typeFrench: string;
  selectImage: string;
  selectImagePlaceholder: string;
  addCategory: string;
  category: string;
  deleteCategory: string;
  addSubcategory: string;
  subcategory: string;
  deleteSubcategory: string;
  submit: string;
  submitting: string;
  categoryNameArabic: string;
  categoryNameEnglish: string;
  categoryNameFrench: string;
  subcategoryNameArabic: string;
  subcategoryNameEnglish: string;
  subcategoryNameFrench: string;
  requiredField: string;
  imageRequired: string;
  atLeastOneCategory: string;
  atLeastOneSubcategory: string;
}

export interface AddProductTranslations {
  title: string;
  titleFrench: string;
  titleEnglish: string;
  titleArabic: string;
  descriptionFrench: string;
  descriptionEnglish: string;
  descriptionArabic: string;
  animalType: string;
  categoryGroup: string;
  categoryItem: string;
  mainImage: string;
  galleryImages: string;
  rating: string;
  submit: string;
  selectAnimal: string;
  selectCategory: string;
  selectItem: string;
  reset: string;
  price: string;
  takePhoto: string;
  selectGalleryImages: string;
  adding: string;
  required: string;
  mainImageRequired: string;
  galleryImagesRequired: string;
  priceRequired: string;
  priceInvalid: string;
  ratingRequired: string;
}

export interface CartTranslations {
  title: string;
  product: string;
  products: string;
  item: string;
  items: string;
  totalItems: string;
  inStock: string;
  price: string;
  total: string;
  quantity: string;
  empty: {
    title: string;
    subtitle: string;
    buttonText: string;
  };
  errors: {
    title: string;
    authError: string;
    authErrorMessage: string;
    addError: string;
    reduceError: string;
    deleteError: string;
    orderError: string;
  };
  success: {
    title: string;
    itemRemoved: string;
    orderConfirmed: string;
  };
  summary: {
    subtotal: string;
    delivery: string;
    total: string;
    totalAmount: string;
  };
  checkout: {
    buttonText: string;
  };
  orderSummary: {
    title: string;
    inCart: string;
    confirmButton: string;
    cancelButton: string;
  };
  deliveryInfo: {
    title: string;
    subtitle: string;
    name: string;
    namePlaceholder: string;
    nameRequired: string;
    nameMinLength: string;
    phone: string;
    phonePlaceholder: string;
    phoneRequired: string;
    phoneInvalid: string;
    address: string;
    addressPlaceholder: string;
    addressRequired: string;
    addressMinLength: string;
    continueButton: string;
    cancelButton: string;
  };
  confirmOrder: {
    title: string;
    confirmButton: string;
    cancelButton: string;
  };
  deleteItem: {
    title: string;
    subtitle: string;
    confirmButton: string;
    cancelButton: string;
  };
}

export interface Service {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
  workingHours: string;
}

export interface AboutSection {
  introduction: string;
  whyChooseUs: {
    title: string;
    features: string[];
  };
  conclusion: string;
}

export interface EmergencySection {
  title: string;
  description: string;
  buttonText: string;
}

export interface Translations {
  clear: ReactNode;
  recentSearches: ReactNode;
  gatewayMessage: ReactNode;
  welcomeBack: ReactNode;
  home: string | ((props: { color: string; focused: boolean; }) => ReactNode) | undefined;
  veterinary: ReactNode;
  card: string | ((props: { color: string; focused: boolean; }) => ReactNode) | undefined;
  veterinarys: string | ((props: { color: string; focused: boolean; }) => ReactNode) | undefined;
  login: ReactNode;
  myorders: string | ((props: { color: string; focused: boolean; }) => ReactNode) | undefined;
  profile: string | ((props: { color: string; focused: boolean; }) => ReactNode) | undefined;
  dashboard: string | ((props: { color: string; focused: boolean; }) => ReactNode) | undefined;
  settings: string;
  subtitle: string;
  account: string;
  language: string;
  languageDesc: string;
  english: string;
  french: string;
  arabic: string;
  notifications: string;
  pushNotifications: string;
  pushDesc: string;
  emailNotifications: string;
  emailDesc: string;
  smsNotifications: string;
  smsDesc: string;
  privacy: string;
  twoFactor: string;
  twoFactorDesc: string;
  profileVisibility: string;
  profileVisibilityDesc: string;
  showEmail: string;
  showEmailDesc: string;
  showPhone: string;
  showPhoneDesc: string;
  preferences: string;
  darkMode: string;
  darkModeDesc: string;
  autoUpdate: string;
  autoUpdateDesc: string;
  dataSaver: string;
  dataSaverDesc: string;
  support: string;
  helpCenter: string;
  contactUs: string;
  reportBug: string;
  rateApp: string;
  about: string;
  version: string;
  termsOfService: string;
  privacyPolicy: string;
  logout: string;
  logoutDesc: string;
  deleteAccount: string;
  deleteAccountDesc: string;
  cancel: string;
  ok: string;
  disable: string;
  minutes: string;
  authenticationFailed: string;
  authenticationFailedDesc: string;
  authenticationRequiredToChange: string;
  disableTwoFactor: string;
  disableTwoFactorDesc: string;
  lockTime: string;
  lockTimeDesc: string;
  lockUntilChange: string;
  untilIChange: string;
  selectLockTime: string;
  lockTimeChangeDesc: string;
  lockTimeUpdated: string;
  tooManyAttempts: string;
  tryAgain: string;
  retry: string;
  error: string;
  authenticationError: string;
  success: string;
  appLocked: string;
  appLockedDesc: string;
  autoLockAfter: string;
  failedAttempts: string;
  authenticating: string;
  tapToUnlock: string;
  changeLockTime: string;
  biometricHelp: string;
  search : string,
  categories : string,
  headerTitle: string;
  headerSubtitle: string;
  searchPlaceholder: string;
  searchButton: string;
  emptyStartTitle: string;
  emptyStartText: string;
  noResultsTitle: string;
  noResultsText: string;
  errorSearchEmpty: string;
  errorSearchLong: string;
  resultsFound: string; // You can use placeholders like {count}
  clearResults: string;
  security: string;
  changePassword: string;
  featureComingSoon: string;
  thankYouSupport: string;
  openingTerms: string;
  openingPrivacyPolicy: string;
  addCategory: AddCategoryTranslations;
  addProduct: AddProductTranslations;
  cart: CartTranslations;
  messages: {
    title: string;
  };
  header: {
    title: string;
    subtitle: string;
  };
  tabs: {
    services: string;
    about: string;
    contact: string;
  };
  services: {
    title: string;
    subtitle: string;
    list: Service[];
  };
  abouts: AboutSection;
  contact: {
    title: string;
    subtitle: string;
    info: ContactInfo;
    quickActions: {
      title: string;
      buttons: {
        call: string;
        email: string;
        whatsapp: string;
      };
    };
  };
  emergency: EmergencySection;
  profileEdit: {
    headerTitle: string;
    headerSubtitle: string;
    changePhoto: string;
    firstName: string;
    firstNamePlaceholder: string;
    secondName: string;
    secondNamePlaceholder: string;
    phoneNumber: string;
    phoneNumberPlaceholder: string;
    email: string;
    emailPlaceholder: string;
    updating: string;
    updateProfile: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    loginButton: string;
    signupLink: string;
    loginFailed: string;
    signupTitle: string;
    firstNameLabel: string;
    secondNameLabel: string;
    firstNamePlaceholder: string;
    secondNamePlaceholder: string;
    signupButton: string;
    passwordRequirements: {
      minLength: string;
      lowercase: string;
      uppercase: string;
      number: string;
      special: string;
    };
    validation: {
      firstNameRequired: string;
      secondNameRequired: string;
      invalidEmail: string;
    };
  }
}