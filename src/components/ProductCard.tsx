import { useAppTheme } from '@/src/contexts/ThemeContext';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { Button } from './Button';
import { Card } from './Card';

interface ProductCardProps {
  id: number;
  title: string;
  price: number;
  image: string;
  rating: number;
  reviewCount: number;
  onAddToCart: (productId: number) => void;
  onPress: (productId: number) => void;
  style?: any;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  id,
  title,
  price,
  image,
  rating,
  reviewCount,
  onAddToCart,
  onPress,
  style,
}) => {
  const { theme } = useAppTheme();
  
  return (
    <Card 
      variant="elevated"
      style={[{
        width: '100%',
        maxWidth: 300,
        margin: theme.spacing.sm,
      }, style]}
      onPress={() => onPress(id)}
    >
      <View style={{
        position: 'relative',
      }}>
        <Image 
          source={{ uri: image }}
          style={{
            width: '100%',
            height: 180,
            borderTopLeftRadius: theme.borderRadius.lg,
            borderTopRightRadius: theme.borderRadius.lg,
          }}
          resizeMode="cover"
        />
        
        {/* Rating badge */}
        <View style={{
          position: 'absolute',
          top: theme.spacing.sm,
          right: theme.spacing.sm,
          backgroundColor: theme.colors.primary,
          borderRadius: theme.borderRadius.full,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.xs,
          flexDirection: 'row',
          alignItems: 'center',
        }}>
          <Text style={{
            color: theme.colors.textOnPrimary,
            fontSize: theme.typography.caption.fontSize,
            fontWeight: '600',
          }}>
            {rating}
          </Text>
        </View>
      </View>
      
      <View style={{
        padding: theme.spacing.md,
      }}>
        <Text 
          style={{
            ...theme.typography.bodyLarge,
            color: theme.colors.textPrimary,
            fontWeight: '600',
            marginBottom: theme.spacing.xs,
          }}
          numberOfLines={2}
        >
          {title}
        </Text>
        
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: theme.spacing.md,
        }}>
          <Text style={{
            ...theme.typography.body,
            color: theme.colors.textSecondary,
            marginRight: theme.spacing.xs,
          }}>
            ({reviewCount})
          </Text>
        </View>
        
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <Text style={{
            ...theme.typography.h3,
            color: theme.colors.primary,
          }}>
            ${price}
          </Text>
          
          <Button
            title="Add to Cart"
            variant="primary"
            onPress={() => onAddToCart(id)}
            style={{
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.sm,
              minHeight: 36,
            }}
            textStyle={{
              fontSize: theme.typography.bodySmall.fontSize,
            }}
          />
        </View>
      </View>
    </Card>
  );
};