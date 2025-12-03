import { useAppTheme } from '@/src/contexts/ThemeContext';
import React from 'react';
import { Image, Text, View } from 'react-native';

interface UserAvatarProps {
  name: string;
  image?: string;
  size?: 'small' | 'medium' | 'large';
  style?: any;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  image,
  size = 'medium',
  style,
}) => {
  const { theme } = useAppTheme();
  
  // Size configuration
  const sizeConfig = {
    small: { width: 32, fontSize: 12 },
    medium: { width: 48, fontSize: 16 },
    large: { width: 64, fontSize: 20 },
  };
  
  const config = sizeConfig[size];
  
  // Get initials from name
  const getInitials = (name: string) => {
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    
    return initials;
  };
  
  if (image) {
    return (
      <Image
        source={{ uri: image }}
        style={[
          {
            width: config.width,
            height: config.width,
            borderRadius: config.width / 2,
            backgroundColor: theme.colors.primary + '20',
          },
          style,
        ]}
        resizeMode="cover"
      />
    );
  }
  
  return (
    <View
      style={[
        {
          width: config.width,
          height: config.width,
          borderRadius: config.width / 2,
          backgroundColor: theme.colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
        },
        style,
      ]}
    >
      <Text
        style={{
          color: theme.colors.textOnPrimary,
          fontSize: config.fontSize,
          fontWeight: '600',
        }}
      >
        {getInitials(name)}
      </Text>
    </View>
  );
};