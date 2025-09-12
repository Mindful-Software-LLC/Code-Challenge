// components/HeaderMenu.tsx
import React, { useState } from "react";
import { View, TouchableOpacity } from "react-native";
import { Button, Text, Overlay } from "@rneui/themed";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useAuth } from "@clerk/clerk-expo";

interface HeaderMenuProps {
  title?: string;
  onNewJournalPress: () => void;
}

export const HeaderMenu = ({
  title = "My Journals",
  onNewJournalPress,
}: HeaderMenuProps) => {
  const [bottomSheetVisible, setBottomSheetVisible] = useState(false);
  const { signOut } = useAuth();

  return (
    <>
      <View
        style={{
          flexDirection: "row",
          alignItems: "baseline",
        justifyContent:'space-between',
          paddingHorizontal: 16,
          paddingVertical: 16,
          backgroundColor: "#2C2C2E",
          borderBottomColor: "#4A4A4A",
          borderBottomWidth: 1,
        }}
      >
        <View>
        <Text
          style={{
      
            color: "#F5F5F7",
            fontSize: 20,
            fontWeight: "600",
            textAlign: "center",
            flex: 1,
          }}
        >
          {title}
        </Text>
        </View>

        <TouchableOpacity
          onPress={() => setBottomSheetVisible(true)}
          style={{
            padding: 8,
            backgroundColor: "#3A3A3C",
            borderRadius: 20,
          }}
        >
          <Icon name="more-vert" size={24} color="#F5F5F7" />
        </TouchableOpacity>
      </View>

      <Overlay
        isVisible={bottomSheetVisible}
        onBackdropPress={() => setBottomSheetVisible(false)}
        overlayStyle={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#2C2C2E",
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          padding: 0,
          margin: 0,
          maxHeight: "50%",
        }}
        backdropStyle={{
          backgroundColor: "rgba(0,0,0,0.5)",
        }}
      >
        <View style={{ padding: 24 }}>
          {/* Handle bar */}
          <View
            style={{
              width: 40,
              height: 4,
              backgroundColor: "#4A4A4A",
              borderRadius: 2,
              alignSelf: "center",
              marginBottom: 24,
            }}
          />

          <Button
            title="New Journal"
            onPress={() => {
              setBottomSheetVisible(false);
              onNewJournalPress();
            }}
            buttonStyle={{
              backgroundColor: "#6B8E5A",
              borderRadius: 12,
              paddingVertical: 16,
              marginBottom: 16,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 4,
              elevation: 4,
            }}
            titleStyle={{
              fontSize: 16,
              fontWeight: "600",
              color: "#FFFFFF",
            }}
            icon={{
              name: "add",
              size: 20,
              color: "#FFFFFF",
              type: "material",
            }}
            iconPosition="left"
          />

          <Button
            title="Sign Out"
            onPress={() => {
              setBottomSheetVisible(false);
              signOut();
            }}
            type="outline"
            buttonStyle={{
              borderColor: "#8B7355",
              borderRadius: 12,
              paddingVertical: 16,
              backgroundColor: "transparent",
            }}
            titleStyle={{
              fontSize: 16,
              fontWeight: "600",
              color: "#8B7355",
            }}
            icon={{
              name: "logout",
              size: 20,
              color: "#8B7355",
              type: "material",
            }}
            iconPosition="left"
          />

          <Button
            title="Cancel"
            type="clear"
            onPress={() => setBottomSheetVisible(false)}
            buttonStyle={{
              backgroundColor: "transparent",
              marginTop: 8,
            }}
            titleStyle={{
              color: "#A0A0A0",
              fontSize: 14,
              fontWeight: "500",
            }}
          />
        </View>
      </Overlay>
    </>
  );
};
