import { useSignIn } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Input, Text, Divider, Card } from "@rneui/themed";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DiamondLogo } from "@/components/diamondLogo";


const signInSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

type SignInFormData = z.infer<typeof signInSchema>;

export default function SignInScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);
  const [apiError, setApiError] = React.useState<string>("");

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: SignInFormData) => {
    if (!isLoaded) return;

    setIsLoading(true);
    setApiError("");

    try {
      const signInAttempt = await signIn.create({
        identifier: data.email,
        password: data.password,
      });

      if (signInAttempt.status === "complete") {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace("/");
      } else {
        setApiError("Sign in failed. Please try again.");
      }
    } catch (err: any) {
      setApiError(
        err?.errors?.[0]?.message ||
          "An error occurred. Please check your credentials and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={{ flex: 1, backgroundColor: "#2C2C2E" }}>
        <SafeAreaView style={{ flex: 1 }}>
          <KeyboardAvoidingView
            style={{ flex: 1, justifyContent: "center", paddingHorizontal: 24 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={80}
          >
            <View
              style={{ alignItems: "center", marginBottom: 40, marginTop: 20 }}
            >
              <DiamondLogo />
              <Text
                h2
                h2Style={{
                  color: "#F5F5F7",
                  fontSize: 32,
                  fontWeight: "300",
                  marginBottom: 8,
                  textAlign: "center",
                }}
              >
                Welcome Back
              </Text>
              <Text
                style={{
                  color: "#A0A0A0",
                  fontSize: 18,
                  textAlign: "center",
                }}
              >
                Keep reflecting and growing
              </Text>
            </View>

            <Card
              containerStyle={{
                backgroundColor: "transparent",
                borderWidth: 0,
                shadowColor: "transparent",
                margin: 0,
                padding: 0,
                maxWidth: 400,
                width: "100%",
                alignSelf: "center",
              }}
            >
     
              {apiError && (
                <Card
                  containerStyle={{
                    backgroundColor: "#4A2A2A",
                    borderWidth: 1,
                    borderColor: "#8B3A3A",
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 16,
                  }}
                >
                  <Text
                    style={{
                      color: "#FFB3B3",
                      textAlign: "center",
                      fontSize: 14,
                    }}
                  >
                    {apiError}
                  </Text>
                </Card>
              )}

 
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Enter your email"
                    label="Email Address"
                    labelStyle={{
                      color: "#8B7355",
                      fontSize: 14,
                      fontWeight: "500",
                      marginBottom: 8,
                    }}
                    leftIcon={<Icon name="email" size={20} color="#8B7355" />}
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="none"
                    autoComplete="email"
                    keyboardType="email-address"
                    errorMessage={errors.email?.message}
                    errorStyle={{
                      color: "#FFB3B3",
                      fontSize: 12,
                    }}
                    inputContainerStyle={{
                      backgroundColor: "#3A3A3C",
                      borderBottomWidth: 0,
                      borderRadius: 12,
                      paddingHorizontal: 16,
                      paddingVertical: 4,
                      marginBottom: 8,
                      borderWidth: errors.email ? 1 : 0,
                      borderColor: errors.email ? "#8B3A3A" : "transparent",
                    }}
                    inputStyle={{
                      color: "#F5F5F7",
                      fontSize: 16,
                      marginLeft: 12,
                    }}
                    placeholderTextColor="#A0A0A0"
                    containerStyle={{ paddingHorizontal: 0 }}
                  />
                )}
              />

            
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Enter your password"
                    label="Password"
                    labelStyle={{
                      color: "#8B7355",
                      fontSize: 14,
                      fontWeight: "500",
                      marginBottom: 8,
                    }}
                    leftIcon={<Icon name="lock" size={20} color="#8B7355" />}
                    rightIcon={
                      <Icon
                        name={showPassword ? "visibility-off" : "visibility"}
                        size={20}
                        color="#8B7355"
                        onPress={() => setShowPassword(!showPassword)}
                      />
                    }
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    secureTextEntry={!showPassword}
                    errorMessage={errors.password?.message}
                    errorStyle={{
                      color: "#FFB3B3",
                      fontSize: 12,
                    }}
                    inputContainerStyle={{
                      backgroundColor: "#3A3A3C",
                      borderBottomWidth: 0,
                      borderRadius: 12,
                      paddingHorizontal: 16,
                      paddingVertical: 4,
                      marginBottom: 8,
                      borderWidth: errors.password ? 1 : 0,
                      borderColor: errors.password ? "#8B3A3A" : "transparent",
                    }}
                    inputStyle={{
                      color: "#F5F5F7",
                      fontSize: 16,
                      marginLeft: 12,
                    }}
                    placeholderTextColor="#A0A0A0"
                    onSubmitEditing={handleSubmit(onSubmit)}
                    containerStyle={{ paddingHorizontal: 0 }}
                  />
                )}
              />

  
              <Button
                title={isLoading ? "Signing In..." : "Sign In"}
                onPress={handleSubmit(onSubmit)}
                disabled={!isValid || isLoading}
                loading={isLoading}
                buttonStyle={{
                  backgroundColor: "#6B8E5A",
                  borderRadius: 12,
                  paddingVertical: 16,
                  marginTop: 24,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.25,
                  shadowRadius: 4,
                  elevation: 4,
                }}
                disabledStyle={{
                  backgroundColor: "#8FA68E",
                }}
                disabledTitleStyle={{
                  color: "#FFFFFF",
                  fontSize: 16,
                  fontWeight: "600",
                }}
                titleStyle={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: "#FFFFFF",
                }}
                loadingProps={{ color: "#FFFFFF" }}
              />

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginVertical: 32,
                }}
              >
                <Divider
                  style={{
                    flex: 1,
                    backgroundColor: "#4A4A4A",
                    height: 1,
                  }}
                />
                <Text
                  style={{
                    color: "#8B7355",
                    fontSize: 14,
                    marginHorizontal: 16,
                  }}
                >
                  or
                </Text>
                <Divider
                  style={{
                    flex: 1,
                    backgroundColor: "#4A4A4A",
                    height: 1,
                  }}
                />
              </View>

        
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 32,
                }}
              >
                <Text
                  style={{
                    color: "#A0A0A0",
                    fontSize: 14,
                    paddingRight: 4,
                  }}
                >
                  New To Mindful?
                </Text>
                <Button
                  title="Create Account"
                  type="clear"
                  onPress={() => router.push("/sign-up")}
                  buttonStyle={{
                    backgroundColor: "transparent",
                    paddingHorizontal: 4,
                    paddingVertical: 0,
                  }}
                  titleStyle={{
                    color: "#8FA68E",
                    fontSize: 14,
                    fontWeight: "600",
                  }}
                />
              </View>

              <View
                style={{
                  alignItems: "center",
                  marginTop: 16,
                }}
              >
                <Text
                  style={{
                    color: "#8B7355",
                    fontSize: 12,
                    textAlign: "center",
                    lineHeight: 18,
                    maxWidth: 280,
                  }}
                >
                  Your journey begins here one day at a time.
                </Text>
              </View>
            </Card>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </TouchableWithoutFeedback>
  );
}
