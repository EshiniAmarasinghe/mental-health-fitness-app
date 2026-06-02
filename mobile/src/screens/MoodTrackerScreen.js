import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import MoodCard from "../components/MoodCard";
import { moodApi } from "../services/moodApi";
import { SafeAreaView } from "react-native-safe-area-context";
const moodOptions = [
  { label: "Happy", emoji: "😊", color: "#f9ca24" },
  { label: "Calm", emoji: "😌", color: "#55efc4" },
  { label: "Excited", emoji: "🤩", color: "#74b9ff" },
  { label: "Stress", emoji: "😣", color: "#ff7675" },
  { label: "Sad", emoji: "😔", color: "#a29bfe" },
  { label: "Angry", emoji: "😡", color: "#fab1a0" },
  { label: "Tired", emoji: "😴", color: "#b2bec3" },
];

const toDateString = (d) => d.toISOString().slice(0, 10);

export default function MoodTrackerScreen({ navigation }) {
  const [moods, setMoods] = useState([]);
  const [selectedMood, setSelectedMood] = useState("Happy");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [editingMoodId, setEditingMoodId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const scrollRef = React.useRef(null);

  const selectedOption = useMemo(
    () => moodOptions.find((m) => m.label === selectedMood),
    [selectedMood],
  );

  const loadMoods = useCallback(async () => {
    try {
      const data = await moodApi.getMoods();
      setMoods(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", `Could not load mood history: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMoods();
  }, [loadMoods]);

  const resetForm = () => {
    setSelectedMood("Happy");
    setNote("");
    setDate(new Date());
    setEditingMoodId(null);
  };

  const saveMood = async () => {
    if (!selectedMood) {
      Alert.alert("Missing mood", "Please choose how you feel today.");
      return;
    }
    try {
      setSaving(true);
      const payload = {
        moodType: selectedMood,
        note: note.trim(),
        date: toDateString(date),
      };
      if (editingMoodId) {
        await moodApi.updateMood(editingMoodId, payload);
      } else {
        await moodApi.createMood(payload);
      }
      resetForm();
      await loadMoods();
    } catch (error) {
      Alert.alert("Error", `Could not save mood: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const editMood = (mood) => {
    setEditingMoodId(mood._id);
    setSelectedMood(mood.moodType);
    setNote(mood.note || "");
    setDate(new Date(mood.date));
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const deleteMood = async (id) => {
    try {
      await moodApi.deleteMood(id);
      await loadMoods();
    } catch (error) {
      Alert.alert("Error", `Could not delete mood: ${error.message}`);
    }
  };

  const accentColor = selectedOption?.color || "#ff5900";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Mood Tracker</Text>
          <Text style={styles.subtitle}>Log your daily mental state</Text>
      </View>

      {/* Form card */}
      <View style={styles.formCard}>
        <Text style={styles.formLabel}>How are you feeling?</Text>
        <View style={styles.moodGrid}>
          {moodOptions.map((item) => {
            const isSelected = item.label === selectedMood;
            return (
              <TouchableOpacity
                key={item.label}
                onPress={() => setSelectedMood(item.label)}
                style={[
                  styles.moodOption,
                  {
                    borderColor: isSelected ? item.color : "transparent",
                    backgroundColor: isSelected ? `${item.color}25` : "#f8fafc",
                  },
                ]}
              >
                <Text style={styles.moodEmoji}>{item.emoji}</Text>
                <Text style={styles.moodLabel}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Date picker */}
        <Text style={styles.formLabel}>Date</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowPicker(true)}
        >
          <Text style={styles.dateButtonText}>
            📅{" "}
            {date.toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </Text>
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            maximumDate={new Date()}
            onChange={(_, selected) => {
              setShowPicker(Platform.OS === "ios"); // stay open on iOS
              if (selected) setDate(selected);
            }}
          />
        )}
        {Platform.OS === "ios" && showPicker && (
          <TouchableOpacity
            onPress={() => setShowPicker(false)}
            style={styles.doneBtn}
          >
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        )}

        {/* Note */}
        <Text style={styles.formLabel}>Note</Text>
        <TextInput
          style={styles.noteField}
          value={note}
          onChangeText={setNote}
          placeholder="Write a short note about your mood"
          placeholderTextColor="#aaa"
          multiline
          maxLength={300}
        />

        {/* Save */}
        <TouchableOpacity
          style={[styles.btnSave, { backgroundColor: accentColor }]}
          onPress={saveMood}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnSaveText}>
              {editingMoodId ? "Update Mood" : "Add Mood"}
            </Text>
          )}
        </TouchableOpacity>

        {editingMoodId && (
          <TouchableOpacity style={styles.btnCancel} onPress={resetForm}>
            <Text style={styles.btnCancelText}>Cancel Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* History */}
      <Text style={styles.historyTitle}>Mood History</Text>

      {loading ? (
        <ActivityIndicator color="#ff5900" style={{ marginTop: 24 }} />
      ) : moods.length > 0 ? (
        moods.map((mood) => (
          <MoodCard
            key={mood._id}
            mood={mood}
            onEdit={editMood}
            onDelete={deleteMood}
          />
        ))
      ) : (
        <Text style={styles.emptyText}>No mood entries yet.</Text>
      )}
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f6fa" },
  content: { padding: 20, paddingBottom: 40 },
  header: { marginBottom: 20 },
  backBtn: {
    marginBottom: 8,
    alignSelf: "flex-start",
  },
  backBtnText: {
    fontSize: 15,
    color: "#ff5900",
    fontWeight: "600",
  },
  title: { fontSize: 26, fontWeight: "800", color: "#2d3436" },
  subtitle: { fontSize: 14, color: "#636e72", marginTop: 4 },
  formCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2d3436",
    marginBottom: 10,
    marginTop: 16,
  },
  moodGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  moodOption: {
    width: "30%",
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
  },
  moodEmoji: { fontSize: 24 },
  moodLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#2d3436",
    marginTop: 4,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#dfe6e9",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "#f8fafc",
  },
  dateButtonText: { fontSize: 14, color: "#2d3436" },
  doneBtn: { alignItems: "flex-end", marginTop: 6 },
  doneBtnText: { color: "#ff5900", fontWeight: "700" },
  noteField: {
    borderWidth: 1,
    borderColor: "#dfe6e9",
    borderRadius: 10,
    padding: 12,
    minHeight: 90,
    textAlignVertical: "top",
    fontSize: 14,
    color: "#2d3436",
    backgroundColor: "#f8fafc",
  },
  btnSave: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  btnSaveText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  btnCancel: {
    marginTop: 10,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#f1f2f6",
  },
  btnCancelText: { color: "#636e72", fontWeight: "600" },
  historyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2d3436",
    marginBottom: 12,
  },
  emptyText: {
    textAlign: "center",
    color: "#b2bec3",
    marginTop: 32,
    fontSize: 15,
  },
});
