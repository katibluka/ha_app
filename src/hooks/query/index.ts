// Explicitly import and rename conflicting hooks from useCategory
import {
    useCategories as useCategoryList,
    useGroups as useGroupList,
    useItems as useItemList
} from './useCategory';

// Export all non-conflicting hooks
export * from './useAuth';
export * from './useCart';
export * from './useOrder';
export * from './useProduct';
export * from './useReview';
export * from './useUpload';
export * from './useUser';

// Export the renamed hooks from useCategory
export { useCategoryList, useGroupList, useItemList };
