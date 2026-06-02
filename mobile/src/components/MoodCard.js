import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";

const moodEmoji = {
  Happy: "😊",
  Sad: "😔",
  Stress: "😣",
  Angry: "😡",
  Calm: "😌",
  Tired: "😴",
  Excited: "🤩",
};

const moodColor = {
  Happy: "#f9ca24",
  Calm: "#55efc4",
  Excited: "#74b9ff",
  Stress: "#ff7675",
  Sad: "#a29bfe",
  Angry: "#fab1a0",
  Tired: "#b2bec3",
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export default function MoodCard({ mood, onEdit, onDelete }) {
  const handleDelete = () => {
    Alert.alert("Delete Mood", "Do you want to delete this mood entry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => onDelete(mood._id),
      },
    ]);
  };

  const color = moodColor[mood.moodType] || "#dfe6e9";

  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <View style={styles.header}>
        <Text style={styles.emoji}>{moodEmoji[mood.moodType] || "🙂"}</Text>
        <View style={styles.titleGroup}>
          <Text style={styles.moodType}>{mood.moodType}</Text>
          <Text style={styles.date}>{formatDate(mood.date)}</Text>
        </View>
      </View>

      {!!mood.note && <Text style={styles.note}>{mood.note}</Text>}

      <View style={styles.actions}>
        <TouchableOpacity style={styles.btnEdit} onPress={() => onEdit(mood)}>
          <Text style={styles.btnEditText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnDelete} onPress={handleDelete}>
          <Text style={styles.btnDeleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  emoji: { fontSize: 32, marginRight: 12 },
  titleGroup: { flex: 1 },
  moodType: { fontSize: 16, fontWeight: "700", color: "#2d3436" },
  date: { fontSize: 12, color: "#636e72", marginTop: 2 },
  note: { fontSize: 14, color: "#555", marginBottom: 10, lineHeight: 20 },
  actions: { flexDirection: "row", gap: 8 },
  btnEdit: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#f1f2f6",
    alignItems: "center",
  },
  btnEditText: { color: "#2d3436", fontWeight: "600", fontSize: 13 },
  btnDelete: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#ffe0e0",
    alignItems: "center",
  },
  btnDeleteText: { color: "#d63031", fontWeight: "600", fontSize: 13 },
});
