import React from 'react';
import { Icon } from '@rneui/themed';
import { useRouter } from 'expo-router'; 

const BackButton = () => {
  const router = useRouter();

  return (
    <Icon
      name="arrow-back"
      type="material"
      size={24}
      color="#F5F5F7"
      onPress={() => router.back()}
      containerStyle={{ 
        backgroundColor: 'transparent',
       
      }}
      iconStyle={{ 
        backgroundColor: 'transparent' 
      }}
    />
  );
};

export default BackButton;
