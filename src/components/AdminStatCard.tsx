import { useAppTheme } from '@/src/contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Text, View } from 'react-native';
import { Card } from './Card';

interface AdminStatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  trend?: number;
  onPress?: () => void;
  style?: any;
}

export const AdminStatCard: React.FC<AdminStatCardProps> = ({
  title,
  value,
  icon,
  color,
  trend,
  onPress,
  style,
}) => {
  const { theme } = useAppTheme();
  
  return (
    <Card 
      variant="elevated"
      style={[{
        width: '100%',
        margin: theme.spacing.sm,
      }, style]}
      onPress={onPress}
    >
      <LinearGradient
        colors={[color + '20', theme.colors.background]}
        style={{
          borderRadius: theme.borderRadius.lg,
          padding: theme.spacing.md,
        }}
      >
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}>
          <View style={{
            flex: 1,
          }}>
            <Text style={{
              ...theme.typography.bodySmall,
              color: theme.colors.textSecondary,
              marginBottom: theme.spacing.xs,
            }}>
              {title}
            </Text>
            
            <Text style={{
              ...theme.typography.h2,
              color: theme.colors.textPrimary,
              fontWeight: '700',
            }}>
              {value}
            </Text>
            
            {trend !== undefined && (
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: theme.spacing.xs,
              }}>
                <Text style={{
                  ...theme.typography.caption,
                  color: trend >= 0 ? theme.colors.success : theme.colors.error,
                }}>
                  {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
                </Text>
              </View>
            )}
          </View>
          
          <View style={{
            width: 48,
            height: 48,
            borderRadius: theme.borderRadius.full,
            backgroundColor: color + '20',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
            {icon}
          </View>
        </View>
      </LinearGradient>
    </Card>
  );
};