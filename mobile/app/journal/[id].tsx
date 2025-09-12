import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import {
  View,
  FlatList,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Input, Text, Overlay } from "@rneui/themed";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useAuth } from "@clerk/clerk-expo";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  createJournalEntry,
  deleteJournalEntry,
  getAvailableMoods,
  getJournalEntriesFiltered,
  JournalEntry,
  updateJournalEntry,
} from "@/lib/actions/actions";
import dateConversion from "../utils/dateConversionUtil";
import { DiamondIcon } from "@/components/diamondIcon";

const entrySchema = z.object({
  title: z
    .string()
    .min(1, "Entry title is required")
    .max(25, "Title must be less than 25 characters"),
  content: z
    .string()
    .max(200, "Content must be less than 200 characters")
    .optional(),
});

type EntryFormData = z.infer<typeof entrySchema>;

export default function JournalEntriesScreen() {
  const { id, title } = useLocalSearchParams<{ id: string; title: string }>();
  const router = useRouter();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableMoods, setAvailableMoods] = useState<string[]>([]);
  const [selectedMood, setSelectedMood] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { getToken } = useAuth();

  const entryForm = useForm<EntryFormData>({
    resolver: zodResolver(entrySchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      content: "",
    },
  });

  useEffect(() => {
    if (id) {
      loadEntries();
      loadAvailableMoods();
    }
  }, []);

  const loadEntries = async () => {
    setIsLoading(true);
    try {
      setError("");
      const token = await getToken();
      const data = await getJournalEntriesFiltered(id, token);
      setEntries(data);
    } catch (error) {
      console.error("Failed to load entries:", error);
      setError("Failed to load entries. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const loadAvailableMoods = async () => {
    try {
      const token = await getToken();
      const moods = await getAvailableMoods(id, token);
      setAvailableMoods(moods);
    } catch (error) {
      console.error("Failed to load moods:", error);
    }
  };

  const filterByMood = async (mood: string) => {
    try {
      setError("");
      const token = await getToken();
      const data = await getJournalEntriesFiltered(
        id,
        token,
        mood || undefined
      );
      setEntries(data);
      setSelectedMood(mood);
      setFilterModalVisible(false);
    } catch (error) {
      console.error("Failed to filter entries:", error);
      setError("Failed to filter entries. Please try again.");
    }
  };

  const handleSubmit = async (data: EntryFormData) => {
    setIsSubmitting(true);
    setError("");

    try {
      const token = await getToken();

      if (modalMode === "create") {
        const newEntry = await createJournalEntry(
          id,
          data.title,
          token,
          data.content || ""
        );
        setEntries([newEntry, ...entries]);
        router.push(`/journal/${id}/entry/${newEntry.id}?isNew=true`);
      } else {
        // Edit mode
        const updatedEntry = await updateJournalEntry(
          id,
          editingEntry!.id,
          token,
          data.title,
          data.content || ""
        );
        setEntries(
          entries.map((entry) =>
            entry.id === editingEntry!.id ? updatedEntry : entry
          )
        );
      }

      entryForm.reset();
      setModalVisible(false);
      setEditingEntry(null);
      loadAvailableMoods();
    } catch (error) {
      console.error(`Failed to ${modalMode} entry:`, error);
      setError(`Failed to ${modalMode} entry. Please try again.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openCreateModal = () => {
    setModalMode("create");
    setEditingEntry(null);
    entryForm.reset();
    setError("");
    setModalVisible(true);
  };

  const openEditModal = (entry: JournalEntry) => {
    setModalMode("edit");
    setEditingEntry(entry);
    entryForm.setValue("title", entry.title);
    entryForm.setValue("content", entry.content || "");
    setError("");
    setModalVisible(true);
  };

  const navigateToEntry = (entry: JournalEntry) => {
    router.push(`/journal/${id}/entry/${entry.id}`);
  };

  const deleteEntry = async (entryId: string) => {
    Alert.alert("Delete Entry", "Are you sure you want to delete this entry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const token = await getToken();
            await deleteJournalEntry(id, entryId, token);
            setEntries(entries.filter((entry) => entry.id !== entryId));
          } catch (error) {
            console.error("Failed to delete entry:", error);
            Alert.alert("Error", "Failed to delete entry. Please try again.", [
              { text: "OK" },
            ]);
          }
        },
      },
    ]);
  };

  const handleModalClose = () => {
    setModalVisible(false);
    entryForm.reset();
    setError("");
    setEditingEntry(null);
  };

  const renderEntryItem = ({ item }: { item: JournalEntry }) => (
    <TouchableOpacity
      key={`entry-${item.id}`}
      onPress={() => navigateToEntry(item)}
      style={{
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
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
        <DiamondIcon />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: "#F5F5F7",
              fontSize: 18,
              fontWeight: "600",
              marginBottom: 4,
            }}
          >
            {item.title}
          </Text>

          <Text
            style={{
              color: "#A0A0A0",
              fontSize: 14,
              marginBottom: 8,
              lineHeight: 18,
            }}
            numberOfLines={2}
          >
            {item.content || "No content yet..."}
          </Text>

          {item.mood_analysis?.primary_mood && (
            <Text
              style={{
                color: "#6B8E5A",
                fontSize: 12,
                fontWeight: "500",
                marginBottom: 4,
                textTransform: "capitalize",
              }}
            >
              Mood: {item.mood_analysis.primary_mood}
            </Text>
          )}

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: "#8B7355",
                fontSize: 12,
              }}
            >
              {dateConversion(item.created_at)}
            </Text>
            <View
              style={{
                flexDirection: "row",
                gap: 8,
                alignItems: "center",
              }}
            >
              <TouchableOpacity
                onPress={() => openEditModal(item)}
                style={{
                  backgroundColor: "#8B7355",
                  borderRadius: 6,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontSize: 10,
                    fontWeight: "500",
                  }}
                >
                  Edit
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => deleteEntry(item.id)}
                style={{
                  backgroundColor: "#B85C3E",
                  borderRadius: 6,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                }}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontSize: 10,
                    fontWeight: "500",
                  }}
                >
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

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
            <TouchableOpacity onPress={() => router.back()}>
              <Icon name="arrow-back" size={24} color="#F5F5F7" />
            </TouchableOpacity>

            <Text
              style={{
                color: "#F5F5F7",
                fontSize: 18,
                fontWeight: "600",
                textAlign: "center",
                flex: 1,
                marginHorizontal: 16,
              }}
            >
              {decodeURIComponent(title || "Journal")}
            </Text>

            <TouchableOpacity
              onPress={openCreateModal}
              style={{
                backgroundColor: "#6B8E5A",
                borderRadius: 6,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 12,
                  fontWeight: "600",
                }}
              >
                + Entry
              </Text>
            </TouchableOpacity>
          </View>

          {error && (
            <View
              style={{
                backgroundColor: "#4A2A2A",
                borderWidth: 1,
                borderColor: "#8B3A3A",
                borderRadius: 12,
                padding: 16,
                margin: 16,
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

          <View style={{ flex: 1, paddingTop: 16 }}>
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
                  Loading entries...
                </Text>
              </View>
            ) : entries.length === 0 ? (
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
                  <Text style={{ fontSize: 24 }}>✍️</Text>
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
                  No Entries Yet
                </Text>
                <Text
                  style={{
                    color: "#A0A0A0",
                    fontSize: 14,
                    textAlign: "center",
                    lineHeight: 20,
                  }}
                >
                  Start writing your thoughts and reflections in this journal.
                </Text>
              </View>
            ) : (
              <>
                <View
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 16,
                    backgroundColor: "#2C2C2E",
                  }}
                >
                  <TouchableOpacity
                    onPress={() => setFilterModalVisible(true)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      backgroundColor: "#3A3A3C",
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: "#4A4A4A",
                    }}
                  >
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <Icon
                        name="filter-list"
                        size={18}
                        color="#8B7355"
                        style={{ marginRight: 8 }}
                      />
                      <Text
                        style={{
                          color: "#8B7355",
                          fontSize: 14,
                          fontWeight: "500",
                          marginRight: 8,
                        }}
                      >
                        Filter:
                      </Text>
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#F5F5F7",
                          fontWeight: "500",
                        }}
                      >
                        {selectedMood || "All moods"}
                      </Text>
                    </View>
                    <Icon
                      name="keyboard-arrow-down"
                      size={20}
                      color="#8B7355"
                    />
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={entries}
                  renderItem={renderEntryItem}
                  keyExtractor={(item, index) => `entry-${item.id || index}`}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 100 }}
                />
              </>
            )}
          </View>

          <Overlay
            isVisible={modalVisible}
            onBackdropPress={handleModalClose}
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
                  color: "#F5F5F7",
                  fontSize: 20,
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                {modalMode === "create" ? "New Entry" : "Edit Entry"}
              </Text>
              <Text
                style={{
                  color: "#A0A0A0",
                  fontSize: 14,
                  textAlign: "center",
                  marginTop: 4,
                }}
              >
                {modalMode === "create"
                  ? "Capture your thoughts and feelings"
                  : "Update your thoughts and feelings"}
              </Text>
            </View>

            {error && (
              <View
                style={{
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
                  {error}
                </Text>
              </View>
            )}

            <Controller
              control={entryForm.control}
              name="title"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="Entry Title"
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
                  autoCapitalize="sentences"
                  errorMessage={entryForm.formState.errors.title?.message}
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
                    borderWidth: entryForm.formState.errors.title ? 1 : 0,
                    borderColor: entryForm.formState.errors.title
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
              control={entryForm.control}
              name="content"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  placeholder="What's on your mind? (optional)"
                  label="Content"
                  labelStyle={{
                    color: "#8B7355",
                    fontSize: 14,
                    fontWeight: "500",
                    marginBottom: 8,
                  }}
                  leftIcon={<Icon name="edit" size={20} color="#8B7355" />}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  multiline
                  numberOfLines={4}
                  autoCapitalize="sentences"
                  errorMessage={entryForm.formState.errors.content?.message}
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
                    minHeight: 80,
                    borderWidth: entryForm.formState.errors.content ? 1 : 0,
                    borderColor: entryForm.formState.errors.content
                      ? "#8B3A3A"
                      : "transparent",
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
                title={
                  isSubmitting
                    ? modalMode === "create"
                      ? "Creating..."
                      : "Updating..."
                    : modalMode === "create"
                    ? "Create Entry"
                    : "Update Entry"
                }
                onPress={entryForm.handleSubmit(handleSubmit)}
                disabled={!entryForm.formState.isValid || isSubmitting}
                loading={isSubmitting}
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

              <Button
                title="Cancel"
                type="clear"
                onPress={handleModalClose}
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

          <Overlay
            isVisible={filterModalVisible}
            onBackdropPress={() => setFilterModalVisible(false)}
            overlayStyle={{
              backgroundColor: "#2C2C2E",
              borderRadius: 16,
              padding: 24,
              margin: 20,
              maxWidth: 350,
              width: "90%",
            }}
          >
            <View style={{ alignItems: "center", marginBottom: 24 }}>
              <Text
                style={{
                  color: "#F5F5F7",
                  fontSize: 20,
                  fontWeight: "600",
                  textAlign: "center",
                }}
              >
                Filter by Mood
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => filterByMood("")}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                padding: 16,
                backgroundColor:
                  selectedMood === "" ? "#3A3A3C" : "transparent",
                borderRadius: 8,
                marginBottom: 8,
              }}
            >
              <Text
                style={{
                  fontSize: 16,
                  color: "#F5F5F7",
                }}
              >
                All entries
              </Text>
              {selectedMood === "" && (
                <Icon name="check" size={20} color="#6B8E5A" />
              )}
            </TouchableOpacity>

            {availableMoods.map((mood) => (
              <TouchableOpacity
                key={mood}
                onPress={() => filterByMood(mood)}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: 16,
                  backgroundColor:
                    selectedMood === mood ? "#3A3A3C" : "transparent",
                  borderRadius: 8,
                  marginBottom: 8,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      backgroundColor: "#6B8E5A",
                      marginRight: 12,
                    }}
                  />
                  <Text
                    style={{
                      fontSize: 16,
                      color: "#F5F5F7",
                      textTransform: "capitalize",
                    }}
                  >
                    {mood}
                  </Text>
                </View>
                {selectedMood === mood && (
                  <Icon name="check" size={20} color="#6B8E5A" />
                )}
              </TouchableOpacity>
            ))}

            <Button
              title="Close"
              type="clear"
              onPress={() => setFilterModalVisible(false)}
              buttonStyle={{
                backgroundColor: "transparent",
                marginTop: 16,
              }}
              titleStyle={{
                color: "#A0A0A0",
                fontSize: 14,
                fontWeight: "500",
              }}
            />
          </Overlay>
        </SafeAreaView>
      </View>
    </TouchableWithoutFeedback>
  );
}
