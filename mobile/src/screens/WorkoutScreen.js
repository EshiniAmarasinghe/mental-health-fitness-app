import React, { useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  BoltIcon,
  PlusIcon,
  TrashIcon,
  PencilIcon,
  XMarkIcon,
  CheckIcon,
  FireIcon,
  ClockIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ArrowLeftIcon,
} from "react-native-heroicons/outline";
import { useFocusEffect } from "@react-navigation/native";
import api from "../services/api";

const { width } = Dimensions.get("window");

// ─── Exercise Library ─────────────────────────────────────────────────────────

const EXERCISE_CATEGORIES = [
  {
    category: "Strength",
    color: "#ff5900",
    bg: "#FFF0E8",
    exercises: [
      { name: "Bench Press", caloriesPerMin: 8 },
      { name: "Deadlift", caloriesPerMin: 9 },
      { name: "Squat", caloriesPerMin: 8 },
      { name: "Pull-ups", caloriesPerMin: 7 },
      { name: "Overhead Press", caloriesPerMin: 7 },
      { name: "Barbell Row", caloriesPerMin: 7 },
    ],
  },
  {
    category: "Cardio",
    color: "#007AFF",
    bg: "#E3F2FD",
    exercises: [
      { name: "Running", caloriesPerMin: 11 },
      { name: "Cycling", caloriesPerMin: 9 },
      { name: "Jump Rope", caloriesPerMin: 12 },
      { name: "Swimming", caloriesPerMin: 10 },
      { name: "Rowing Machine", caloriesPerMin: 10 },
      { name: "Stair Climber", caloriesPerMin: 9 },
    ],
  },
  {
    category: "HIIT",
    color: "#EF4444",
    bg: "#FEECEC",
    exercises: [
      { name: "Burpees", caloriesPerMin: 13 },
      { name: "Box Jumps", caloriesPerMin: 11 },
      { name: "Kettlebell Swings", caloriesPerMin: 12 },
      { name: "Battle Ropes", caloriesPerMin: 13 },
      { name: "Mountain Climbers", caloriesPerMin: 11 },
      { name: "Jumping Jacks", caloriesPerMin: 9 },
    ],
  },
  {
    category: "Flexibility",
    color: "#16A34A",
    bg: "#E8F5E9",
    exercises: [
      { name: "Yoga Flow", caloriesPerMin: 4 },
      { name: "Pilates", caloriesPerMin: 5 },
      { name: "Stretching", caloriesPerMin: 3 },
      { name: "Foam Rolling", caloriesPerMin: 3 },
    ],
  },
  {
    category: "Bodyweight",
    color: "#7C3AED",
    bg: "#EDE7F6",
    exercises: [
      { name: "Push-ups", caloriesPerMin: 7 },
      { name: "Sit-ups", caloriesPerMin: 6 },
      { name: "Lunges", caloriesPerMin: 7 },
      { name: "Plank", caloriesPerMin: 5 },
      { name: "Dips", caloriesPerMin: 7 },
      { name: "Diamond Push-ups", caloriesPerMin: 8 },
    ],
  },
];

// Flatten all exercises with their category info for lookup
const ALL_EXERCISES = EXERCISE_CATEGORIES.flatMap((cat) =>
  cat.exercises.map((ex) => ({
    ...ex,
    category: cat.category,
    color: cat.color,
    bg: cat.bg,
  })),
);

function getExerciseMeta(name) {
  return ALL_EXERCISES.find((e) => e.name === name) ?? null;
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// ─── Log Form Modal ───────────────────────────────────────────────────────────

function WorkoutFormModal({ visible, onClose, onSave, editItem }) {
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [duration, setDuration] = useState("");
  const [caloriesOverride, setCaloriesOverride] = useState("");
  const [expandedCat, setExpandedCat] = useState("Strength");
  const [saving, setSaving] = useState(false);

  // Pre-fill when editing
  React.useEffect(() => {
    if (editItem) {
      const meta = getExerciseMeta(editItem.exerciseName);
      setSelectedExercise(
        meta ?? {
          name: editItem.exerciseName,
          caloriesPerMin: 0,
          category: "Other",
          color: "#8e8e93",
          bg: "#f2f2f7",
        },
      );
      setDuration(String(editItem.duration));
      setCaloriesOverride(String(editItem.caloriesBurned));
      setExpandedCat(meta?.category ?? "Strength");
    } else {
      setSelectedExercise(null);
      setDuration("");
      setCaloriesOverride("");
      setExpandedCat("Strength");
    }
  }, [editItem, visible]);

  const estimatedCals =
    selectedExercise && duration
      ? Math.round(selectedExercise.caloriesPerMin * Number(duration))
      : null;

  const displayCals = caloriesOverride || (estimatedCals ?? "");

  async function handleSave() {
    if (!selectedExercise) {
      Alert.alert("Select exercise", "Please pick an exercise first.");
      return;
    }
    if (!duration || isNaN(Number(duration)) || Number(duration) <= 0) {
      Alert.alert("Invalid duration", "Enter a valid duration in minutes.");
      return;
    }
    const cals =
      caloriesOverride && !isNaN(Number(caloriesOverride))
        ? Number(caloriesOverride)
        : (estimatedCals ?? 0);

    try {
      setSaving(true);
      await onSave({
        exerciseName: selectedExercise.name,
        duration: Number(duration),
        caloriesBurned: cals,
      });
      onClose();
    } catch (err) {
      Alert.alert(
        "Error",
        err.response?.data?.error || "Could not save workout.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <SafeAreaView style={modal.safe}>
          {/* Header */}
          <View style={modal.header}>
            <TouchableOpacity onPress={onClose} style={modal.closeBtn}>
              <XMarkIcon size={20} color="#4A3728" />
            </TouchableOpacity>
            <Text style={modal.title}>
              {editItem ? "Edit Workout" : "Log Workout"}
            </Text>
            <TouchableOpacity
              style={[modal.saveBtn, saving && { opacity: 0.6 }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={modal.saveBtnText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={modal.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Selected exercise pill */}
            {selectedExercise && (
              <View
                style={[
                  modal.selectedPill,
                  { backgroundColor: selectedExercise.bg },
                ]}
              >
                <View
                  style={[
                    modal.pillDot,
                    { backgroundColor: selectedExercise.color },
                  ]}
                />
                <Text
                  style={[modal.pillText, { color: selectedExercise.color }]}
                >
                  {selectedExercise.name}
                </Text>
                <TouchableOpacity onPress={() => setSelectedExercise(null)}>
                  <XMarkIcon size={14} color={selectedExercise.color} />
                </TouchableOpacity>
              </View>
            )}

            {/* Exercise picker */}
            <Text style={modal.sectionLabel}>Choose Exercise</Text>
            {EXERCISE_CATEGORIES.map((cat) => (
              <View key={cat.category} style={modal.catBlock}>
                <TouchableOpacity
                  style={[modal.catHeader, { borderLeftColor: cat.color }]}
                  onPress={() =>
                    setExpandedCat(
                      expandedCat === cat.category ? null : cat.category,
                    )
                  }
                  activeOpacity={0.75}
                >
                  <Text style={[modal.catTitle, { color: cat.color }]}>
                    {cat.category}
                  </Text>
                  {expandedCat === cat.category ? (
                    <ChevronUpIcon size={16} color={cat.color} />
                  ) : (
                    <ChevronDownIcon size={16} color={cat.color} />
                  )}
                </TouchableOpacity>

                {expandedCat === cat.category && (
                  <View style={modal.exerciseGrid}>
                    {cat.exercises.map((ex) => {
                      const active = selectedExercise?.name === ex.name;
                      return (
                        <TouchableOpacity
                          key={ex.name}
                          style={[
                            modal.exChip,
                            active && {
                              backgroundColor: cat.color,
                              borderColor: cat.color,
                            },
                          ]}
                          onPress={() =>
                            setSelectedExercise({
                              ...ex,
                              category: cat.category,
                              color: cat.color,
                              bg: cat.bg,
                            })
                          }
                          activeOpacity={0.75}
                        >
                          {active && (
                            <CheckIcon
                              size={12}
                              color="#fff"
                              style={{ marginRight: 4 }}
                            />
                          )}
                          <Text
                            style={[
                              modal.exChipText,
                              active && { color: "#fff" },
                            ]}
                          >
                            {ex.name}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>
            ))}

            {/* Duration & Calories */}
            <Text style={[modal.sectionLabel, { marginTop: 20 }]}>Details</Text>
            <View style={modal.detailRow}>
              <View style={modal.detailField}>
                <Text style={modal.fieldLabel}>Duration (min)</Text>
                <View style={modal.fieldInput}>
                  <ClockIcon size={16} color="#C8B89A" />
                  <TextInput
                    style={modal.fieldText}
                    placeholder="30"
                    placeholderTextColor="#C8B89A"
                    keyboardType="numeric"
                    value={duration}
                    onChangeText={setDuration}
                  />
                </View>
                <View style={modal.fieldLine} />
              </View>
              <View style={modal.detailField}>
                <Text style={modal.fieldLabel}>
                  Calories{estimatedCals ? ` (~${estimatedCals})` : ""}
                </Text>
                <View style={modal.fieldInput}>
                  <FireIcon size={16} color="#C8B89A" />
                  <TextInput
                    style={modal.fieldText}
                    placeholder={estimatedCals ? String(estimatedCals) : "0"}
                    placeholderTextColor="#C8B89A"
                    keyboardType="numeric"
                    value={caloriesOverride}
                    onChangeText={setCaloriesOverride}
                  />
                </View>
                <View style={modal.fieldLine} />
              </View>
            </View>
            {estimatedCals && !caloriesOverride && (
              <Text style={modal.calHint}>
                Auto-estimated · tap calories to override
              </Text>
            )}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function WorkoutScreen({ navigation }) {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      fetchWorkouts();
    }, []),
  );

  async function fetchWorkouts() {
    try {
      setLoading(true);
      const res = await api.get("/workouts");
      const data = Array.isArray(res.data) ? res.data : [];
      setWorkouts(data);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start();
    } catch {
      Alert.alert("Error", "Could not load workouts.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(payload) {
    if (editItem) {
      const res = await api.put(`/workouts/${editItem._id}`, payload);
      setWorkouts((prev) =>
        prev.map((w) => (w._id === editItem._id ? res.data : w)),
      );
    } else {
      const res = await api.post("/workouts", payload);
      setWorkouts((prev) => [res.data, ...prev]);
    }
    setEditItem(null);
  }

  async function handleDelete(id) {
    Alert.alert("Delete workout?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setDeleting(id);
            await api.delete(`/workouts/${id}`);
            setWorkouts((prev) => prev.filter((w) => w._id !== id));
          } catch {
            Alert.alert("Error", "Could not delete workout.");
          } finally {
            setDeleting(null);
          }
        },
      },
    ]);
  }

  // ── Stats ──────────────────────────────────────────────────────────────────

  const totalWorkouts = workouts.length;
  const totalMins = workouts.reduce((s, w) => s + (w.duration ?? 0), 0);
  const totalCals = workouts.reduce((s, w) => s + (w.caloriesBurned ?? 0), 0);

  // This week
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);
  const weekWorkouts = workouts.filter((w) => new Date(w.date) >= weekAgo);

  // ── Group by date for timeline display ────────────────────────────────────

  const grouped = workouts.reduce((acc, w) => {
    const key = formatDate(w.date);
    if (!acc[key]) acc[key] = [];
    acc[key].push(w);
    return acc;
  }, {});

  return (
    <View style={{ flex: 1, backgroundColor: "#fffefc" }}>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation?.goBack?.()}
            style={styles.backBtn}
          >
            <ArrowLeftIcon size={20} color="#4A3728" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.screenTitle}>Workouts</Text>
            <Text style={styles.screenSub}>
              {weekWorkouts.length} session
              {weekWorkouts.length !== 1 ? "s" : ""} this week
            </Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              setEditItem(null);
              setModalVisible(true);
            }}
            activeOpacity={0.8}
          >
            <PlusIcon size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Summary cards */}
        <View style={styles.summaryRow}>
          {[
            {
              label: "Workouts",
              value: totalWorkouts,
              color: "#ff5900",
              bg: "#FFF0E8",
            },
            {
              label: "Total min",
              value: totalMins,
              color: "#007AFF",
              bg: "#E3F2FD",
            },
            {
              label: "Cal burned",
              value: totalCals,
              color: "#EF4444",
              bg: "#FEECEC",
            },
          ].map((s) => (
            <View
              key={s.label}
              style={[styles.summaryCard, { backgroundColor: s.bg }]}
            >
              <Text style={[styles.summaryValue, { color: s.color }]}>
                {s.value.toLocaleString()}
              </Text>
              <Text style={styles.summaryLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Workout list */}
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color="#ff5900" size="large" />
          </View>
        ) : workouts.length === 0 ? (
          <View style={styles.center}>
            <View style={styles.emptyIcon}>
              <BoltIcon size={32} color="#C8B89A" />
            </View>
            <Text style={styles.emptyTitle}>No workouts yet</Text>
            <Text style={styles.emptySub}>Tap + to log your first session</Text>
          </View>
        ) : (
          <Animated.ScrollView
            style={{ opacity: fadeAnim }}
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            {Object.entries(grouped).map(([dateLabel, items]) => (
              <View key={dateLabel}>
                <Text style={styles.dateLabel}>{dateLabel}</Text>
                {items.map((w) => {
                  const meta = getExerciseMeta(w.exerciseName);
                  return (
                    <View key={w._id} style={styles.workoutCard}>
                      <View
                        style={[
                          styles.cardAccent,
                          { backgroundColor: meta?.color ?? "#C8B89A" },
                        ]}
                      />
                      <View
                        style={[
                          styles.cardIcon,
                          { backgroundColor: meta?.bg ?? "#f2f2f7" },
                        ]}
                      >
                        <BoltIcon size={18} color={meta?.color ?? "#8e8e93"} />
                      </View>
                      <View style={styles.cardBody}>
                        <Text style={styles.exerciseName}>
                          {w.exerciseName}
                        </Text>
                        {meta && (
                          <Text
                            style={[styles.categoryTag, { color: meta.color }]}
                          >
                            {meta.category}
                          </Text>
                        )}
                        <View style={styles.cardStats}>
                          <View style={styles.cardStat}>
                            <ClockIcon size={12} color="#8e8e93" />
                            <Text style={styles.cardStatText}>
                              {w.duration} min
                            </Text>
                          </View>
                          <View style={styles.cardStat}>
                            <FireIcon size={12} color="#ff5900" />
                            <Text style={styles.cardStatText}>
                              {w.caloriesBurned} kcal
                            </Text>
                          </View>
                        </View>
                      </View>
                      <View style={styles.cardActions}>
                        <TouchableOpacity
                          style={styles.actionBtn}
                          onPress={() => {
                            setEditItem(w);
                            setModalVisible(true);
                          }}
                        >
                          <PencilIcon size={15} color="#4A3728" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.actionBtn, styles.deleteBtn]}
                          onPress={() => handleDelete(w._id)}
                          disabled={deleting === w._id}
                        >
                          {deleting === w._id ? (
                            <ActivityIndicator size="small" color="#EF4444" />
                          ) : (
                            <TrashIcon size={15} color="#EF4444" />
                          )}
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            ))}
            <View style={{ height: 100 }} />
          </Animated.ScrollView>
        )}
      </SafeAreaView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setEditItem(null);
          setModalVisible(true);
        }}
        activeOpacity={0.85}
      >
        <PlusIcon size={26} color="#fff" />
      </TouchableOpacity>

      {/* Log/Edit Modal */}
      <WorkoutFormModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setEditItem(null);
        }}
        onSave={handleSave}
        editItem={editItem}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fffefc" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderColor: "#efeffa",
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f5f0ea",
    alignItems: "center",
    justifyContent: "center",
  },
  screenTitle: { fontSize: 20, fontWeight: "600", color: "#1c1c1e" },
  screenSub: { fontSize: 11, color: "#8e8e93", marginTop: 1 },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#ff5900",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#ff5900",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },

  summaryRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
  },
  summaryValue: { fontSize: 20, fontWeight: "700" },
  summaryLabel: { fontSize: 10, color: "#8e8e93", marginTop: 2 },

  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#f5f0ea",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: "#4A3728" },
  emptySub: { fontSize: 12, color: "#8e8e93" },

  scroll: { paddingTop: 4, paddingHorizontal: 16 },
  dateLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 16,
    marginBottom: 8,
  },
  workoutCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    shadowColor: "#4A3728",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardAccent: { width: 4, alignSelf: "stretch" },
  cardIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  cardBody: { flex: 1, paddingVertical: 12, paddingHorizontal: 12 },
  exerciseName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1c1c1e",
    marginBottom: 2,
  },
  categoryTag: { fontSize: 10, fontWeight: "500", marginBottom: 6 },
  cardStats: { flexDirection: "row", gap: 12 },
  cardStat: { flexDirection: "row", alignItems: "center", gap: 4 },
  cardStatText: { fontSize: 11, color: "#8e8e93" },

  cardActions: { flexDirection: "column", gap: 6, paddingRight: 12 },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#f5f0ea",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtn: { backgroundColor: "#FEECEC" },

  fab: {
    position: "absolute",
    bottom: 90,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#ff5900",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#ff5900",
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});

const modal = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fffefc" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderColor: "#efeffa",
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f5f0ea",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 16, fontWeight: "700", color: "#1c1c1e" },
  saveBtn: {
    backgroundColor: "#ff5900",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    minWidth: 60,
    alignItems: "center",
  },
  saveBtnText: { fontSize: 13, fontWeight: "700", color: "#fff" },

  scroll: { padding: 16, paddingBottom: 60 },

  selectedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 16,
  },
  pillDot: { width: 8, height: 8, borderRadius: 4 },
  pillText: { fontSize: 13, fontWeight: "600" },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },

  catBlock: {
    marginBottom: 10,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    backgroundColor: "#fff",
  },
  catHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderLeftWidth: 3,
  },
  catTitle: { fontSize: 13, fontWeight: "700" },

  exerciseGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 12,
    paddingTop: 4,
    borderTopWidth: 0.5,
    borderColor: "#f2f2f7",
  },
  exChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e5e5ea",
    backgroundColor: "#f5f0ea",
  },
  exChipText: { fontSize: 12, fontWeight: "500", color: "#4A3728" },

  detailRow: { flexDirection: "row", gap: 16 },
  detailField: { flex: 1 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4A3728",
    marginBottom: 8,
  },
  fieldInput: { flexDirection: "row", alignItems: "center", gap: 8 },
  fieldText: { flex: 1, fontSize: 16, color: "#1c1c1e", paddingVertical: 4 },
  fieldLine: { height: 0.5, backgroundColor: "#C8B89A", marginTop: 6 },

  calHint: {
    fontSize: 10,
    color: "#C8B89A",
    marginTop: 8,
    fontStyle: "italic",
  },
});
