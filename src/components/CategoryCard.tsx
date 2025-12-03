import { useAppTheme } from '@/src/contexts/ThemeContext';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { Card } from './Card';

interface CategoryCardProps {
  id: number;
  title: string;
  image: string;
  itemCount: number;
  onPress: (categoryId: number) => void;
  style?: any;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  id,
  title,
  image,
  itemCount,
  onPress,
  style,
}) => {
  const { theme } = useAppTheme();
  
  return (
    <Card 
      variant="elevated"
      style={[{
        width: '100%',
        maxWidth: 160,
        margin: theme.spacing.sm,
      }, style]}
      onPress={() => onPress(id)}
    >
      <View style={{
        alignItems: 'center',
        padding: theme.spacing.md,
      }}>
        <View style={{
          width: 80,
          height: 80,
          borderRadius: theme.borderRadius.full,
          backgroundColor: theme.colors.primary + '10',
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: theme.spacing.md,
        }}>
          <Image 
            source={{ uri: image }}
            style={{
              width: 50,
              height: 50,
              borderRadius: theme.borderRadius.full,
            }}
            resizeMode="cover"
          />
        </View>
        
        <Text 
          style={{
            ...theme.typography.body,
            color: theme.colors.textPrimary,
            fontWeight: '600',
            textAlign: 'center',
            marginBottom: theme.spacing.xs,
          }}
          numberOfLines={2}
        >
          {title}
        </Text>
        
        <Text style={{
          ...theme.typography.caption,
          color: theme.colors.textSecondary,
        }}>
          {itemCount} items
        </Text>
      </View>
    </Card>
  );
};