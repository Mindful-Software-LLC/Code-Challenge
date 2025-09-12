import * as React from "react";
import { useSignUp } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import {
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Input, Text, Divider, Card, Avatar } from "@rneui/themed";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { DiamondLogo } from "@/components/diamondLogo";

const signUpSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    ),
});

type SignUpFormData = z.infer<typeof signUpSchema>;

export default function SignUpScreen() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();
  const [pendingVerification, setPendingVerification] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationError, setVerificationError] = useState("");

  const signUpForm = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSignUpSubmit = async (data: SignUpFormData) => {
    if (!isLoaded) return;

    setIsLoading(true);
    setApiError("");

    try {
      await signUp.create({
        emailAddress: data.email,
        password: data.password,
      });

      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });

      setUserEmail(data.email);

      setVerificationCode("");
      setVerificationError("");

      setPendingVerification(true);
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      setApiError(
        err?.errors?.[0]?.message ||
          "An error occurred during sign up. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const onVerificationSubmit = async () => {
    if (!isLoaded) return;

    if (
      !verificationCode ||
      verificationCode.length !== 6 ||
      !/^\d+$/.test(verificationCode)
    ) {
      setVerificationError("Please enter a valid 6-digit verification code");
      return;
    }

    setIsLoading(true);
    setApiError("");
    setVerificationError("");

    try {
      const signUpAttempt = await signUp.attemptEmailAddressVerification({
        code: verificationCode,
      });

      if (signUpAttempt.status === "complete") {
        await setActive({ session: signUpAttempt.createdSessionId });
        router.replace("/");
      } else {
        console.error(JSON.stringify(signUpAttempt, null, 2));
        setApiError(
          "Verification failed. Please check your code and try again."
        );
      }
    } catch (err: any) {
      console.error(JSON.stringify(err, null, 2));
      setApiError(
        err?.errors?.[0]?.message || "Verification failed. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToSignUp = () => {
    setPendingVerification(false);
    setApiError("");
    setVerificationCode("");
    setVerificationError("");
    setUserEmail("");
  };

  if (pendingVerification) {
    return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{ flex: 1, backgroundColor: "#2C2C2E" }}>
          <SafeAreaView style={{ flex: 1 }}>
            <KeyboardAvoidingView
              style={{
                flex: 1,
                justifyContent: "center",
                paddingHorizontal: 24,
              }}
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              keyboardVerticalOffset={80}
            >
              <View
                style={{
                  alignItems: "center",
                  marginBottom: 40,
                  marginTop: 20,
                }}
              >
                <Avatar
                  size={80}
                  rounded
                  title="📧"
                  titleStyle={{ fontSize: 32 }}
                  containerStyle={{
                    backgroundColor: "#6B8E5A",
                    marginBottom: 24,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.3,
                    shadowRadius: 8,
                    elevation: 8,
                  }}
                />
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
                  Verify Your Email
                </Text>
                <Text
                  style={{
                    color: "#A0A0A0",
                    fontSize: 16,
                    textAlign: "center",
                    paddingHorizontal: 20,
                    lineHeight: 22,
                  }}
                >
                  We've sent a verification code to{"\n"}
                  {userEmail}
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

                <Input
                  placeholder="000000"
                  label="Verification Code"
                  labelStyle={{
                    color: "#8B7355",
                    fontSize: 14,
                    fontWeight: "500",
                    marginBottom: 8,
                  }}
                  leftIcon={
                    <Icon name="verified-user" size={20} color="#8B7355" />
                  }
                  value={verificationCode}
                  onChangeText={(text) => {
                    const cleanText = text.replace(/[^0-9]/g, "");
                    const numericValue = cleanText.slice(0, 6);
                    setVerificationCode(numericValue);

                    if (verificationError) {
                      setVerificationError("");
                    }
                  }}
                  keyboardType="number-pad"
                  maxLength={6}
                  autoFocus={true}
                  selectTextOnFocus={true}
                  errorMessage={verificationError}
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
                    borderWidth: verificationError ? 1 : 0,
                    borderColor: verificationError ? "#8B3A3A" : "transparent",
                  }}
                  inputStyle={{
                    color: "#F5F5F7",
                    fontSize: 18,
                    marginLeft: 12,
                    textAlign: "center",
                    letterSpacing: 4,
                  }}
                  placeholderTextColor="#A0A0A0"
                  containerStyle={{ paddingHorizontal: 0 }}
                  onSubmitEditing={onVerificationSubmit}
                />

                <Button
                  title={isLoading ? "Verifying..." : "Verify Email"}
                  onPress={onVerificationSubmit}
                  disabled={verificationCode.length !== 6 || isLoading}
                  loading={isLoading}
                  buttonStyle={{
                    backgroundColor:
                      verificationCode.length !== 6 || isLoading
                        ? "#4A4A4A"
                        : "#6B8E5A",
                    borderRadius: 12,
                    paddingVertical: 16,
                    marginTop: 24,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.25,
                    shadowRadius: 4,
                    elevation: 4,
                    opacity:
                      verificationCode.length !== 6 || isLoading ? 0.6 : 1,
                  }}
                  titleStyle={{
                    fontSize: 16,
                    fontWeight: "600",
                    color: "#FFFFFF",
                  }}
                  loadingProps={{ color: "#FFFFFF" }}
                />

                <Button
                  title="Back to Sign Up"
                  type="clear"
                  onPress={handleBackToSignUp}
                  buttonStyle={{
                    marginTop: 16,
                    backgroundColor: "transparent",
                  }}
                  titleStyle={{
                    color: "#A0A0A0",
                    fontSize: 14,
                    fontWeight: "500",
                  }}
                />
              </Card>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </View>
      </TouchableWithoutFeedback>
    );
  }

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
                Start Reflecting Today
              </Text>
              <Text
                style={{
                  color: "#A0A0A0",
                  fontSize: 18,
                  textAlign: "center",
                }}
              >
                Find clarity through daily reflection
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
                control={signUpForm.control}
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
                    errorMessage={signUpForm.formState.errors.email?.message}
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
                      borderWidth: signUpForm.formState.errors.email ? 1 : 0,
                      borderColor: signUpForm.formState.errors.email
                        ? "#8B3A3A"
                        : "transparent",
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
                control={signUpForm.control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    placeholder="Create a strong password"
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
                    errorMessage={signUpForm.formState.errors.password?.message}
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
                      borderWidth: signUpForm.formState.errors.password ? 1 : 0,
                      borderColor: signUpForm.formState.errors.password
                        ? "#8B3A3A"
                        : "transparent",
                    }}
                    inputStyle={{
                      color: "#F5F5F7",
                      fontSize: 16,
                      marginLeft: 12,
                    }}
                    placeholderTextColor="#A0A0A0"
                    onSubmitEditing={signUpForm.handleSubmit(onSignUpSubmit)}
                    containerStyle={{ paddingHorizontal: 0 }}
                  />
                )}
              />

              <Button
                title={isLoading ? "Creating Account..." : "Create Account"}
                onPress={signUpForm.handleSubmit(onSignUpSubmit)}
                disabled={!signUpForm.formState.isValid || isLoading}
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
                  }}
                >
                  Already have an account?
                </Text>
                <Button
                  title="Sign In"
                  type="clear"
                  onPress={() => router.push("/sign-in")}
                  buttonStyle={{
                    backgroundColor: "transparent",
                    paddingHorizontal: 4,
                    paddingVertical: 0,
                    marginLeft: 4,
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
                    maxWidth: 300,
                  }}
                >
                  Start building healthier habits today.
                </Text>
              </View>
            </Card>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </TouchableWithoutFeedback>
  );
}
