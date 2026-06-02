import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ChevronRightIcon,
  XMarkIcon,
  CheckIcon,
  FireIcon,
  BoltIcon,
  HeartIcon,
  MoonIcon,
  ScaleIcon,
  TrophyIcon,
  ArrowTrendingUpIcon,
  FaceSmileIcon,
} from "react-native-heroicons/outline";

// ─── Colors ───────────────────────────────────────────────────────────────────

const C = {
  offWhite: "#FFF8E7",
  cream: "#f8eddb",
  border: "#e5e5ea",
  navy: "#1c1c1e",
  muted: "#8e8e93",
  accent: "#ff5900",
  success: "#34C759",
  danger: "#FF3B30",
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const fitnessGoals = [
  {
    id: "lose_weight",
    icon: <ScaleIcon size={20} color="#2563EB" />,
    bg: "#E3F2FD",
    label: "Lose weight",
  },
  {
    id: "build_muscle",
    icon: <BoltIcon size={20} color="#16A34A" />,
    bg: "#E8F5E9",
    label: "Build muscle",
  },
  {
    id: "improve_cardio",
    icon: <HeartIcon size={20} color="#E11D48" />,
    bg: "#FFF0F4",
    label: "Improve cardio",
  },
  {
    id: "stay_active",
    icon: <FireIcon size={20} color="#ff5900" />,
    bg: "#FFF3E0",
    label: "Stay active",
  },
  {
    id: "improve_mood",
    icon: <FaceSmileIcon size={20} color="#7C3AED" />,
    bg: "#EDE7F6",
    label: "Improve mood",
  },
  {
    id: "reduce_stress",
    icon: <ArrowTrendingUpIcon size={20} color="#D97706" />,
    bg: "#FFF3E0",
    label: "Reduce stress",
  },
  {
    id: "win_challenge",
    icon: <TrophyIcon size={20} color="#CA8A04" />,
    bg: "#FEF9C3",
    label: "Win a challenge",
  },
];

const activityLevels = [
  { id: "sedentary", label: "Sedentary", sub: "Little or no exercise" },
  { id: "light", label: "Light", sub: "1–3 days per week" },
  { id: "moderate", label: "Moderate", sub: "3–5 days per week" },
  { id: "active", label: "Active", sub: "6–7 days per week" },
  {
    id: "very_active",
    label: "Very active",
    sub: "Twice a day or physical job",
  },
];

const workoutFrequencies = [
  "1x / week",
  "2x / week",
  "3x / week",
  "4x / week",
  "5x / week",
  "6x / week",
  "Every day",
];

const dietTypes = [
  { id: "balanced", label: "Balanced", sub: "Everything in moderation" },
  { id: "vegetarian", label: "Vegetarian", sub: "No meat" },
  { id: "vegan", label: "Vegan", sub: "No animal products" },
  { id: "keto", label: "Keto", sub: "High fat, low carb" },
  { id: "paleo", label: "Paleo", sub: "Whole foods, no processed" },
  { id: "intermittent", label: "Intermittent", sub: "Time-restricted eating" },
];

// ─── Section Header ───────────────────────────────────────────────────────────

function SectionHeader({ number, title, sub }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionNumber}>
        <Text style={styles.sectionNumberText}>{number}</Text>
      </View>
      <View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {sub && <Text style={styles.sectionSub}>{sub}</Text>}
      </View>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function GoalSettingScreen({ navigation }) {
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [activityLevel, setActivityLevel] = useState("");
  const [workoutFrequency, setWorkoutFrequency] = useState("");
  const [dietType, setDietType] = useState("");
  const [targetWeight, setTargetWeight] = useState("");
  const [dailyCalories, setDailyCalories] = useState("");
  const [dailyWater, setDailyWater] = useState("");
  const [moodCheckIn, setMoodCheckIn] = useState("");

  const moodOptions = ["Daily", "Every 2 days", "Weekly"];
  const waterOptions = ["1.5L", "2L", "2.5L", "3L", "3.5L+"];

  function toggleGoal(id) {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id],
    );
  }

  const isFormValid =
    selectedGoals.length > 0 &&
    activityLevel !== "" &&
    workoutFrequency !== "" &&
    dietType !== "";

  function handleSave() {
    if (!isFormValid) {
      Alert.alert(
        "Incomplete",
        "Please select at least one goal, your activity level, workout frequency and diet type.",
      );
      return;
    }
    Alert.alert("Goals saved!", "Your personalised plan is ready.", [
      { text: "Let's go!", onPress: () => navigation.navigate("GoalsReport") },
    ]);
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <SafeAreaView style={styles.container}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.topBtn}
          >
            <ChevronRightIcon
              size={22}
              color={C.navy}
              style={{ transform: [{ rotate: "180deg" }] }}
            />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Goal Setting</Text>
          <TouchableOpacity style={styles.topBtn} onPress={handleSave}>
            <CheckIcon size={22} color={C.accent} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Banner */}
          <View style={styles.banner}>
            <TrophyIcon size={26} color={C.accent} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Set your goals</Text>
              <Text style={styles.bannerSub}>
                Tell us what you want to achieve and we'll personalise your
                experience.
              </Text>
            </View>
          </View>

          {/* 1 — Fitness goals */}
          <SectionHeader
            number="1"
            title="What are your goals?"
            sub="Select all that apply"
          />
          <View style={styles.goalGrid}>
            {fitnessGoals.map((goal) => {
              const selected = selectedGoals.includes(goal.id);
              return (
                <TouchableOpacity
                  key={goal.id}
                  style={[styles.goalCard, selected && styles.goalCardSelected]}
                  onPress={() => toggleGoal(goal.id)}
                  activeOpacity={0.8}
                >
                  <View
                    style={[styles.goalIconBox, { backgroundColor: goal.bg }]}
                  >
                    {goal.icon}
                  </View>
                  <Text
                    style={[
                      styles.goalLabel,
                      selected && styles.goalLabelSelected,
                    ]}
                  >
                    {goal.label}
                  </Text>
                  {selected && (
                    <View style={styles.goalCheck}>
                      <CheckIcon size={10} color="#fff" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* 2 — Activity level */}
          <SectionHeader
            number="2"
            title="Current activity level"
            sub="Choose the one that best describes you"
          />
          <View style={styles.card}>
            {activityLevels.map((item, i) => {
              const selected = activityLevel === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.listRow,
                    i < activityLevels.length - 1 && styles.listRowBorder,
                    selected && styles.listRowSelected,
                  ]}
                  onPress={() => setActivityLevel(item.id)}
                  activeOpacity={0.7}
                >
                  <View>
                    <Text
                      style={[
                        styles.listLabel,
                        selected && styles.listLabelSelected,
                      ]}
                    >
                      {item.label}
                    </Text>
                    <Text style={styles.listSub}>{item.sub}</Text>
                  </View>
                  <View
                    style={[
                      styles.radioOuter,
                      selected && styles.radioOuterSelected,
                    ]}
                  >
                    {selected && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* 3 — Workout frequency */}
          <SectionHeader
            number="3"
            title="Workout frequency"
            sub="How often do you want to work out?"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {workoutFrequencies.map((freq) => {
              const selected = workoutFrequency === freq;
              return (
                <TouchableOpacity
                  key={freq}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() => setWorkoutFrequency(freq)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextSelected,
                    ]}
                  >
                    {freq}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* 4 — Diet preference */}
          <SectionHeader
            number="4"
            title="Diet preference"
            sub="What best describes your eating style?"
          />
          <View style={styles.card}>
            {dietTypes.map((item, i) => {
              const selected = dietType === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.listRow,
                    i < dietTypes.length - 1 && styles.listRowBorder,
                    selected && styles.listRowSelected,
                  ]}
                  onPress={() => setDietType(item.id)}
                  activeOpacity={0.7}
                >
                  <View>
                    <Text
                      style={[
                        styles.listLabel,
                        selected && styles.listLabelSelected,
                      ]}
                    >
                      {item.label}
                    </Text>
                    <Text style={styles.listSub}>{item.sub}</Text>
                  </View>
                  <View
                    style={[
                      styles.radioOuter,
                      selected && styles.radioOuterSelected,
                    ]}
                  >
                    {selected && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* 5 — Numeric targets */}
          <SectionHeader
            number="5"
            title="Personal targets"
            sub="Optional — fill in what applies to you"
          />
          <View style={styles.card}>
            {/* Target weight */}
            <View style={styles.numRow}>
              <View style={styles.numLeft}>
                <Text style={styles.numLabel}>Target weight</Text>
                <Text style={styles.numSub}>Your goal body weight</Text>
              </View>
              <View style={styles.numInputBox}>
                <TextInput
                  style={styles.numInput}
                  value={targetWeight}
                  onChangeText={(t) =>
                    setTargetWeight(t.replace(/[^0-9]/g, ""))
                  }
                  keyboardType="number-pad"
                  placeholder="70"
                  placeholderTextColor="#ccc"
                  maxLength={3}
                />
                <Text style={styles.numUnit}>kg</Text>
              </View>
            </View>
            <View style={styles.divider} />

            {/* Daily calories */}
            <View style={styles.numRow}>
              <View style={styles.numLeft}>
                <Text style={styles.numLabel}>Daily calories</Text>
                <Text style={styles.numSub}>Calorie intake goal</Text>
              </View>
              <View style={styles.numInputBox}>
                <TextInput
                  style={styles.numInput}
                  value={dailyCalories}
                  onChangeText={(t) =>
                    setDailyCalories(t.replace(/[^0-9]/g, ""))
                  }
                  keyboardType="number-pad"
                  placeholder="2000"
                  placeholderTextColor="#ccc"
                  maxLength={4}
                />
                <Text style={styles.numUnit}>kcal</Text>
              </View>
            </View>
          </View>

          {/* 6 — Daily water */}
          <SectionHeader
            number="6"
            title="Daily water intake"
            sub="How much water do you want to drink?"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {waterOptions.map((w) => {
              const selected = dailyWater === w;
              return (
                <TouchableOpacity
                  key={w}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() => setDailyWater(w)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextSelected,
                    ]}
                  >
                    {w}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* 8 — Mood check-in */}
          <SectionHeader
            number="8"
            title="Mood check-in frequency"
            sub="How often should we ask how you're feeling?"
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {moodOptions.map((m) => {
              const selected = moodCheckIn === m;
              return (
                <TouchableOpacity
                  key={m}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() => setMoodCheckIn(m)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selected && styles.chipTextSelected,
                    ]}
                  >
                    {m}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Progress indicator */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Profile completion</Text>
              <Text style={styles.progressPct}>
                {Math.round(
                  (((selectedGoals.length > 0 ? 1 : 0) +
                    (activityLevel ? 1 : 0) +
                    (workoutFrequency ? 1 : 0) +
                    (dietType ? 1 : 0) +
                    (targetWeight ? 1 : 0) +
                    (dailyCalories ? 1 : 0) +
                    (dailyWater ? 1 : 0) +
                    (moodCheckIn ? 1 : 0)) /
                    8) *
                    100,
                )}
                %
              </Text>
            </View>
            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.round(
                      (((selectedGoals.length > 0 ? 1 : 0) +
                        (activityLevel ? 1 : 0) +
                        (workoutFrequency ? 1 : 0) +
                        (dietType ? 1 : 0) +
                        (targetWeight ? 1 : 0) +
                        (dailyCalories ? 1 : 0) +
                        (dailyWater ? 1 : 0) +
                        (moodCheckIn ? 1 : 0)) /
                        8) *
                        100,
                    )}%`,
                  },
                ]}
              />
            </View>
          </View>

          {/* Save button */}
          <TouchableOpacity
            style={[styles.saveBtn, !isFormValid && styles.saveBtnDisabled]}
            activeOpacity={0.85}
            onPress={handleSave}
          >
            <Text style={styles.saveBtnText}>SAVE GOALS</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipBtn}
            onPress={() => navigation.navigate("Home")}
          >
            <Text style={styles.skipText}>Skip for now</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scroll: { paddingBottom: 40 },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 0.5,
    borderColor: "#e5e5ea",
  },
  topBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontSize: 16, fontWeight: "500", color: "#1c1c1e" },

  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    margin: 16,
    backgroundColor: "#f8eddb",
    borderRadius: 16,
    padding: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
  },
  bannerTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1c1c1e",
    marginBottom: 3,
  },
  bannerSub: { fontSize: 11, color: "#8e8e93", lineHeight: 16 },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 16,
    marginTop: 24,
    marginBottom: 14,
  },
  sectionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#ff5900",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionNumberText: { fontSize: 13, fontWeight: "700", color: "#fff" },
  sectionTitle: { fontSize: 14, fontWeight: "600", color: "#1c1c1e" },
  sectionSub: { fontSize: 11, color: "#8e8e93", marginTop: 2 },

  goalGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 10,
    marginBottom: 8,
  },
  goalCard: {
    width: "47%",
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    position: "relative",
  },
  goalCardSelected: {
    borderColor: "#ff5900",
    borderWidth: 1.5,
    backgroundColor: "#fff9f6",
  },
  goalIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  goalLabel: { fontSize: 12, fontWeight: "500", color: "#1c1c1e", flex: 1 },
  goalLabelSelected: { color: "#ff5900" },
  goalCheck: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#ff5900",
    alignItems: "center",
    justifyContent: "center",
  },

  card: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    overflow: "hidden",
    marginBottom: 8,
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  listRowBorder: { borderBottomWidth: 0.5, borderColor: "#e5e5ea" },
  listRowSelected: { backgroundColor: "#fff9f6" },
  listLabel: { fontSize: 14, color: "#1c1c1e", marginBottom: 2 },
  listLabelSelected: { color: "#ff5900", fontWeight: "500" },
  listSub: { fontSize: 11, color: "#8e8e93" },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#e5e5ea",
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterSelected: { borderColor: "#ff5900" },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#ff5900",
  },

  chipRow: { paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
  },
  chipSelected: { backgroundColor: "#ff5900", borderColor: "#ff5900" },
  chipText: { fontSize: 13, color: "#1c1c1e" },
  chipTextSelected: { color: "#fff", fontWeight: "500" },

  numRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  numLeft: { flex: 1 },
  numLabel: { fontSize: 14, color: "#1c1c1e", marginBottom: 2 },
  numSub: { fontSize: 11, color: "#8e8e93" },
  numInputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8eddb",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  numInput: {
    fontSize: 16,
    fontWeight: "500",
    color: "#1c1c1e",
    minWidth: 40,
    textAlign: "center",
  },
  numUnit: { fontSize: 12, color: "#8e8e93" },
  divider: { height: 0.5, backgroundColor: "#e5e5ea", marginHorizontal: 16 },

  progressSection: { marginHorizontal: 16, marginTop: 24, marginBottom: 8 },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressLabel: { fontSize: 12, color: "#8e8e93" },
  progressPct: { fontSize: 12, fontWeight: "500", color: "#ff5900" },
  progressBg: {
    height: 6,
    backgroundColor: "#f8eddb",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: "#ff5900", borderRadius: 3 },

  saveBtn: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: "#ff5900",
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#ff5900",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  saveBtnDisabled: {
    backgroundColor: "#f8eddb",
    elevation: 0,
    shadowOpacity: 0,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 1.5,
  },

  skipBtn: { alignItems: "center", paddingVertical: 12 },
  skipText: { fontSize: 13, color: "#8e8e93" },
});
