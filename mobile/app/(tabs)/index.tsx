import { useUser, useAuth } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  View,
  FlatList,
  TouchableWithoutFeedback,
  Keyboard,
  Text,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Input, Overlay } from "@rneui/themed";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createJournal, getJournals } from "@/lib/actions/actions";
import dateConversion from "../utils/dateConversionUtil";
import { SignOutButton } from "@/components/signOutButton";
import { DiamondIcon } from "@/components/diamondIcon";
import { HeaderMenu } from "@/components/headerMenu";

const journalSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .min(3, "Title must be at least 3 characters")
    .max(25, "Title must be less than 25 characters"),
  description: z
    .string()
    .max(200, "Description must be less than 200 characters")
    .optional()
    .or(z.literal("")),
});

type JournalFormData = z.infer<typeof journalSchema>;

interface Journal {
  id: string;
  title: string;
  description: string;
  created_at: string;
}

export default function HomePage() {
  const { user } = useUser();
  const router = useRouter();
  const [journals, setJournals] = useState<Journal[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { isSignedIn, getToken } = useAuth();
  const userId = user?.id || "";

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<JournalFormData>({
    resolver: zodResolver(journalSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      description: "",
    },
  });

  useEffect(() => {
    if (isSignedIn && userId) {
      loadJournals();
    }
  }, []);

  const loadJournals = async () => {
    setIsLoading(true);
    try {
      const token = await getToken();
      const journalsData = await getJournals(userId, token);
      setJournals(journalsData);
    } catch (error) {
      console.error("Failed to load journals:", error);
      Alert.alert("Error", "Failed to load journals. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: JournalFormData) => {
    setIsLoading(true);

    try {
      const token = await getToken();
      await createJournal(userId, token, data.title, data.description || "");

      reset(); 
      setModalVisible(false);
      await loadJournals();

      Alert.alert("Success", "Journal created successfully!");
    } catch (error) {
      console.error("Failed to create journal:", error);
      Alert.alert("Error", "Failed to create journal. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    reset();
    setModalVisible(false);
  };

  const navigateToJournal = (journal: Journal) => {
    router.push(
      `/journal/${journal.id}?title=${encodeURIComponent(journal.title)}`
    );
  };

  const renderJournalItem = ({ item }: { item: Journal }) => (
    <Button
      onPress={() => navigateToJournal(item)}
      buttonStyle={{
        backgroundColor: "#3A3A3C",
        marginBottom: 12,
        borderRadius: 12,
        marginHorizontal: 16,
        paddingVertical: 16,
        paddingHorizontal: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        justifyContent: "flex-start",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          width: "100%",
        }}
      >
        <DiamondIcon />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: "#F5F5F7",
              fontSize: 18,
              fontWeight: "600",
              marginBottom: 4,
              textAlign: "left",
            }}
          >
            {item.title}
          </Text>
          {item.description && (
            <Text
              style={{
                color: "#A0A0A0",
                fontSize: 14,
                marginBottom: 6,
                textAlign: "left",
              }}
            >
              {item.description}
            </Text>
          )}
          <Text
            style={{
              color: "#8B7355",
              fontSize: 12,
              textAlign: "left",
            }}
          >
            {dateConversion(item.created_at)}
          </Text>
        </View>

        <Icon name="chevron-right" size={20} color="#8B7355" />
      </View>
    </Button>
  );

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={{ flex: 1, backgroundColor: "#2C2C2E" }}>
        <SafeAreaView style={{ flex: 1 }}>
      
          <HeaderMenu onNewJournalPress={() => setModalVisible(true)} />
          <View style={{ flex: 1, paddingTop: 16 }}>
            <View
              style={{
                alignItems: "center",
                marginBottom: 20,
                paddingHorizontal: 16,
              }}
            >
              <Text
                style={{
                  color: "#F5F5F7",
                  fontSize: 16,
                  textAlign: "center",
                }}
              >
                Welcome back!
              </Text>
              <Text
                style={{
                  color: "#8B7355",
                  fontSize: 14,
                  textAlign: "center",
                  marginTop: 4,
                }}
              >
                Continue your wellness journey
              </Text>
            </View>

            {isLoading ? (
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                  paddingTop: 100,
                }}
              >
                <ActivityIndicator size="large" color="#6B8E5A" />
                <Text
                  style={{
                    color: "#A0A0A0",
                    fontSize: 14,
                    marginTop: 16,
                    textAlign: "center",
                  }}
                >
                  Loading journals...
                </Text>
              </View>
            ) : journals.length === 0 ? (
              <View
                style={{
                  backgroundColor: "#3A3A3C",
                  borderRadius: 12,
                  marginTop: 40,
                  padding: 32,
                  marginHorizontal: 16,
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: "#6B8E5A",
                    justifyContent: "center",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                >
                  <Text style={{ fontSize: 24 }}>📝</Text>
                </View>
                <Text
                  style={{
                    color: "#F5F5F7",
                    fontSize: 18,
                    fontWeight: "600",
                    textAlign: "center",
                    marginBottom: 8,
                  }}
                >
                  Start Your Journey
                </Text>
                <Text
                  style={{
                    color: "#A0A0A0",
                    fontSize: 14,
                    textAlign: "center",
                    lineHeight: 20,
                  }}
                >
                  Create your first journal to begin tracking your wellness
                  journey and personal growth.
                </Text>
              </View>
            ) : (
              <FlatList
                data={journals}
                renderItem={renderJournalItem}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 100 }}
              />
            )}
          </View>

          <Overlay
            isVisible={modalVisible}
            onBackdropPress={handleCancel}
            overlayStyle={{
              backgroundColor: "#2C2C2E",
              borderRadius: 16,
              padding: 24,
              margin: 20,
              maxWidth: 400,
              width: "90%",
            }}
          >
            <View style={{ alignItems: "center", marginBottom: 24 }}>
              <View
                style={{
                  width: 75,
                  height: 75,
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
              <Text
                style={{
                  color: "#A0A0A0",
                  fontSize: 14,
                  textAlign: "center",
                  marginTop: 4,
                }}
              >
                Start a new chapter in your wellness journey
              </Text>
            </View>

            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="Journal Title"
                  label="Title"
                  labelStyle={{
                    color: "#8B7355",
                    fontSize: 14,
                    fontWeight: "500",
                    marginBottom: 8,
                  }}
                  leftIcon={<Icon name="title" size={20} color="#8B7355" />}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  errorMessage={errors.title?.message}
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
                    borderWidth: errors.title ? 1 : 0,
                    borderColor: errors.title ? "#8B3A3A" : "transparent",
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
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="Description (optional)"
                  label="Description"
                  labelStyle={{
                    color: "#8B7355",
                    fontSize: 14,
                    fontWeight: "500",
                    marginBottom: 8,
                  }}
                  leftIcon={
                    <Icon name="description" size={20} color="#8B7355" />
                  }
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  multiline
                  numberOfLines={3}
                  errorMessage={errors.description?.message}
                  errorStyle={{
                    color: "#FFB3B3",
                    fontSize: 12,
                  }}
                  inputContainerStyle={{
                    backgroundColor: "#3A3A3C",
                    borderBottomWidth: 0,
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    marginBottom: 8,
                    minHeight: 60,
                    borderWidth: errors.description ? 1 : 0,
                    borderColor: errors.description ? "#8B3A3A" : "transparent",
                  }}
                  inputStyle={{
                    color: "#F5F5F7",
                    fontSize: 16,
                    marginLeft: 12,
                    textAlignVertical: "top",
                  }}
                  placeholderTextColor="#A0A0A0"
                  containerStyle={{ paddingHorizontal: 0 }}
                />
              )}
            />

            <View style={{ marginTop: 16 }}>
              <Button
                title={isLoading ? "Creating..." : "Create Journal"}
                onPress={handleSubmit(onSubmit)}
                disabled={!isValid || isLoading}
                loading={isLoading}
                buttonStyle={{
                  backgroundColor: "#6B8E5A",
                  borderRadius: 12,
                  paddingVertical: 16,
                  marginVertical: 8,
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

              <Button
                title="Cancel"
                type="clear"
                onPress={handleCancel}
                buttonStyle={{
                  backgroundColor: "transparent",
                }}
                titleStyle={{
                  color: "#A0A0A0",
                  fontSize: 14,
                  fontWeight: "500",
                }}
              />
            </View>
          </Overlay>
        </SafeAreaView>
      </View>
    </TouchableWithoutFeedback>
  );
}
