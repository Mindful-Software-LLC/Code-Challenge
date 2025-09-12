import { View } from "react-native"

export const DiamondLogo = () =>{
    return( 
        <View
                        style={{
                          width: 120,
                          height: 120,
                          borderRadius: 60,
                          backgroundColor: "#6B8E5A",
                          justifyContent: "center",
                          alignItems: "center",
                          marginBottom: 24,
                          shadowColor: "#000",
                          shadowOffset: { width: 0, height: 4 },
                          shadowOpacity: 0.3,
                          shadowRadius: 8,
                          elevation: 8,
                        }}
                      >
                        <View
                          style={{
                            width: 48,
                            height: 48,
                            backgroundColor: "rgba(255,255,255,0.2)",
                            transform: [{ rotate: "45deg" }],
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <View
                            style={{
                              width: 24,
                              height: 24,
                              backgroundColor: "rgba(255,255,255,0.5)",
                              transform: [{ rotate: "0deg" }],
                            }}
                          />
                        </View>
                      </View>
    )
}