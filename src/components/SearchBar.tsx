import { useAppTheme } from '@/src/contexts/ThemeContext';
import { getInputStyles } from '@/src/utils/designSystem';
import React from 'react';
import { TextInput, TouchableOpacity, View } from 'react-native';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  placeholder?: string;
  onSubmitEditing?: () => void;
  style?: any;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  onClear,
  placeholder = 'Search...',
  onSubmitEditing,
  style,
}) => {
  const { theme } = useAppTheme();
  const inputStyles = getInputStyles(theme, 'filled');
  
  return (
    <View style={[{
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.borderRadius.full,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
      paddingHorizontal: theme.spacing.sm,
    }, style]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={inputStyles.placeholder.color}
        style={{
          flex: 1,
          paddingVertical: theme.spacing.md,
          paddingHorizontal: theme.spacing.sm,
          fontSize: theme.typography.body.fontSize,
          color: theme.colors.textPrimary,
        }}
        onSubmitEditing={onSubmitEditing}
      />
      
      {value.length > 0 && onClear && (
        <TouchableOpacity
          onPress={onClear}
          style={{
            padding: theme.spacing.sm,
          }}
        >
          <View style={{
            width: 20,
            height: 20,
            borderRadius: theme.borderRadius.full,
            backgroundColor: theme.colors.textSecondary,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
            <View style={{
              width: 10,
              height: 2,
              backgroundColor: theme.colors.background,
              transform: [{ rotate: '45deg' }],
            }} />
            <View style={{
              width: 10,
              height: 2,
              backgroundColor: theme.colors.background,
              position: 'absolute',
              transform: [{ rotate: '-45deg' }],
            }} />
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
};