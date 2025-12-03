import { useAppTheme } from '@/src/contexts/ThemeContext';
import { BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Button } from './Button';

interface FilterOption {
  id: string;
  label: string;
  value: string;
}

interface FilterBottomSheetProps {
  title?: string;
  options: FilterOption[];
  selectedOptions: string[];
  onOptionToggle: (optionId: string) => void;
  onApply: () => void;
  onClear: () => void;
}

export const FilterBottomSheet = React.forwardRef<BottomSheetModal, FilterBottomSheetProps>(({
  title = 'Filter Options',
  options,
  selectedOptions,
  onOptionToggle,
  onApply,
  onClear,
}, ref) => {
  const { theme } = useAppTheme();
  const snapPoints = React.useMemo(() => ['50%', '70%'], []);
  
  return (
    <BottomSheetModal
      ref={ref}
      index={0}
      snapPoints={snapPoints}
      backdropComponent={(props) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
        />
      )}
      backgroundStyle={{
        backgroundColor: theme.colors.background,
      }}
      handleIndicatorStyle={{
        backgroundColor: theme.colors.textSecondary,
      }}
    >
      <View style={{
        flex: 1,
        padding: theme.spacing.md,
      }}>
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: theme.spacing.md,
        }}>
          <Text style={{
            ...theme.typography.h3,
            color: theme.colors.textPrimary,
          }}>
            {title}
          </Text>
          
          <TouchableOpacity onPress={onClear}>
            <Text style={{
              color: theme.colors.primary,
              fontSize: theme.typography.body.fontSize,
            }}>
              Clear All
            </Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView 
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
        >
          {options.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: theme.spacing.md,
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.border,
              }}
              onPress={() => onOptionToggle(option.id)}
            >
              <View style={{
                width: 24,
                height: 24,
                borderRadius: theme.borderRadius.sm,
                borderWidth: 2,
                borderColor: selectedOptions.includes(option.id) 
                  ? theme.colors.primary 
                  : theme.colors.border,
                backgroundColor: selectedOptions.includes(option.id) 
                  ? theme.colors.primary 
                  : 'transparent',
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: theme.spacing.md,
              }}>
                {selectedOptions.includes(option.id) && (
                  <View style={{
                    width: 12,
                    height: 12,
                    borderRadius: theme.borderRadius.sm,
                    backgroundColor: theme.colors.textOnPrimary,
                  }} />
                )}
              </View>
              
              <Text style={{
                ...theme.typography.body,
                color: theme.colors.textPrimary,
              }}>
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
        
        <View style={{
          flexDirection: 'row',
          gap: theme.spacing.md,
          marginTop: theme.spacing.md,
        }}>
          <Button
            title="Apply Filters"
            variant="primary"
            onPress={onApply}
            style={{ flex: 1 }}
          />
        </View>
      </View>
    </BottomSheetModal>
  );
});