import { View } from "react-native";

export const DiamondIcon = () => {
  return (
    <View
      style={{
        width: 40,
        height: 40,
        justifyContent: "center",
      }}
    >
      <View style={{ position: "relative" }}>
        <View
          style={{
            width: 14,
            height: 14,
            backgroundColor: "rgba(255,255,255,0.6)",
            transform: [{ rotate: "45deg" }],
            position: "absolute",
            left: -6,
            top: -6,
          }}
        />
        <View
          style={{
            width: 14,
            height: 14,
            backgroundColor: "rgba(255,255,255,0.4)",
            transform: [{ rotate: "45deg" }],
            position: "absolute",
            left: -2,
            top: -6,
          }}
        />
        <View
          style={{
            width: 14,
            height: 14,
            backgroundColor: "rgba(255,255,255,0.8)",
            transform: [{ rotate: "45deg" }],
            position: "absolute",
            left: 2,
            top: -6,
          }}
        />
      </View>
    </View>
  );
};
