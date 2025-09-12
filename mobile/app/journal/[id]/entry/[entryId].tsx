import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import {
  View,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Text, Divider } from "@rneui/themed";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useAuth } from "@clerk/clerk-expo";
import { getJournalEntry, JournalEntry } from "@/lib/actions/actions";
import dateConversion from "@/app/utils/dateConversionUtil";
import BackButton from "@/components/backButton";

export default function EntryEditorScreen() {
  const { id, entryId, title, isNew } = useLocalSearchParams<{
    id: string;
    entryId: string;
    title: string;
    isNew?: string;
  }>();
  const router = useRouter();

  const [entryTitle, setEntryTitle] = useState(decodeURIComponent(title || ""));
  const [content, setContent] = useState<JournalEntry>();
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const { getToken } = useAuth();

  useEffect(() => {
    loadEntry();
  }, []);

  const loadEntry = async () => {
    try {
      setIsLoading(true);
      setError("");
      const token = await getToken();
      const data = await getJournalEntry(id, entryId, token);
      setContent(data);
    } catch (error) {
      console.error("Failed to load entry:", error);
      setError("Failed to load journal entry. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const saveEntry = async () => {
    if (!entryTitle.trim()) {
      Alert.alert("Error", "Please enter a title");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setHasUnsavedChanges(false);
      Alert.alert("Success", "Entry saved!");
    } catch (error) {
      console.error("Failed to save entry:", error);
      setError("Failed to save entry. Please try again.");
      Alert.alert("Error", "Failed to save entry");
    } finally {
      setIsSaving(false);
    }
  };

  const handleBack = () => {
    if (hasUnsavedChanges) {
      Alert.alert(
        "Unsaved Changes",
        "You have unsaved changes. Save before leaving?",
        [
          {
            text: "Don't Save",
            onPress: () => router.back(),
            style: "destructive",
          },
          { text: "Cancel", style: "cancel" },
          { text: "Save", onPress: saveAndGoBack },
        ]
      );
    } else {
      router.back();
    }
  };

  const saveAndGoBack = async () => {
    await saveEntry();
    if (!hasUnsavedChanges) {
      router.back();
    }
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: "#2C2C2E" }}>
        <SafeAreaView style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 16,
              paddingVertical: 16,
              backgroundColor: "#2C2C2E",
              borderBottomColor: "#4A4A4A",
              borderBottomWidth: 1,
            }}
          >
            <TouchableOpacity onPress={() => router.back()}>
              <Icon name="arrow-back" size={24} color="#F5F5F7" />
            </TouchableOpacity>

            <Text
              style={{
                color: "#F5F5F7",
                fontSize: 24,
                fontWeight: "600",
                textAlign: "center",
                flex: 1,
                marginHorizontal: 16,
              }}
            >
              Loading...
            </Text>

            <View style={{ width: 24 }} />
          </View>

          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 16,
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
              <Text style={{ fontSize: 24 }}>📖</Text>
            </View>
            <Text
              style={{
                color: "#A0A0A0",
                fontSize: 16,
                textAlign: "center",
              }}
            >
              Loading your journal entry...
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={{ flex: 1, backgroundColor: "#2C2C2E" }}>
        <SafeAreaView style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 16,
              paddingVertical: 16,
              backgroundColor: "#2C2C2E",
              borderBottomColor: "#4A4A4A",
              borderBottomWidth: 1,
            }}
          >
            <TouchableOpacity onPress={handleBack}>
              <Icon name="arrow-back" size={24} color="#F5F5F7" />
            </TouchableOpacity>

            <View
              style={{
                flex: 1,
                alignItems: "center",
                marginHorizontal: 16,
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  color: "#F5F5F7",
                  fontSize: 18,
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                {content?.title || "Journal Entry"}
              </Text>
            </View>
          </View>

          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            {error && (
              <View
                style={{
                  backgroundColor: "#4A2A2A",
                  borderWidth: 1,
                  borderColor: "#8B3A3A",
                  borderRadius: 12,
                  margin: 16,
                  padding: 16,
                }}
              >
                <Text
                  style={{
                    color: "#FFB3B3",
                    textAlign: "center",
                    fontSize: 14,
                  }}
                >
                  {error}
                </Text>
              </View>
            )}

            <View style={{ flex: 1, paddingHorizontal: 16 }}>
              <View
                style={{
                  backgroundColor: "#3A3A3C",
                  borderRadius: 12,
                  marginTop: 16,
                  marginBottom: 16,
                  paddingVertical: 20,
                  paddingHorizontal: 20,
                }}
              >
                <View style={{ alignItems: "center", marginBottom: 16 }}>
                  <Text
                    style={{
                      color: "#F5F5F7",
                      fontSize: 20,
                      fontWeight: "600",
                      textAlign: "center",
                      marginBottom: 8,
                    }}
                  >
                    {content?.title}
                  </Text>
                  {content?.created_at && (
                    <Text
                      style={{
                        color: "#8B7355",
                        fontSize: 14,
                        textAlign: "center",
                      }}
                    >
                      {dateConversion(content.created_at)}
                    </Text>
                  )}
                </View>

                <Divider
                  style={{
                    backgroundColor: "#4A4A4A",
                    marginVertical: 16,
                  }}
                />

                <View style={{ marginBottom: 20 }}>
                  <Text
                    style={{
                      color: "#8B7355",
                      fontSize: 14,
                      fontWeight: "600",
                      marginBottom: 8,
                    }}
                  >
                    Entry Content
                  </Text>
                  <Text
                    style={{
                      color: "#F5F5F7",
                      fontSize: 16,
                      lineHeight: 24,
                    }}
                  >
                    {content?.content || "No content available for this entry."}
                  </Text>
                </View>

                {content?.mood_analysis && (
                  <>
                    <Divider
                      style={{
                        backgroundColor: "#4A4A4A",
                        marginVertical: 16,
                      }}
                    />

                    <View>
                      <Text
                        style={{
                          color: "#8B7355",
                          fontSize: 14,
                          fontWeight: "600",
                          marginBottom: 12,
                        }}
                      >
                        Mood Analysis
                      </Text>

                      {content.mood_analysis.primary_mood && (
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            marginBottom: 12,
                          }}
                        >
                          <View
                            style={{
                              width: 35,
                              height: 35,
                              borderRadius: 17.5,
                              backgroundColor: "#6B8E5A",
                              justifyContent: "center",
                              alignItems: "center",
                              marginRight: 12,
                            }}
                          >
                            <Text
                              style={{
                                color: "#FFFFFF",
                                fontSize: 14,
                                fontWeight: "600",
                              }}
                            >
                              {content.mood_analysis.primary_mood
                                .charAt(0)
                                .toUpperCase()}
                            </Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text
                              style={{
                                color: "#A0A0A0",
                                fontSize: 12,
                                marginBottom: 2,
                              }}
                            >
                              Primary Mood
                            </Text>
                            <Text
                              style={{
                                color: "#F5F5F7",
                                fontSize: 16,
                                fontWeight: "500",
                                textTransform: "capitalize",
                              }}
                            >
                              {content.mood_analysis.primary_mood}
                            </Text>
                          </View>
                        </View>
                      )}

                      {content.mood_analysis.summary && (
                        <View style={{ marginTop: 8 }}>
                          <Text
                            style={{
                              color: "#A0A0A0",
                              fontSize: 14,
                              lineHeight: 20,
                              fontStyle: "italic",
                            }}
                          >
                            "{content.mood_analysis.summary}"
                          </Text>
                        </View>
                      )}
                    </View>
                  </>
                )}
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </TouchableWithoutFeedback>
  );
}
