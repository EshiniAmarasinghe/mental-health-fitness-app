import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeftIcon,
  CheckIcon,
  FireIcon,
  BeakerIcon,
  ScaleIcon,
  ClockIcon,
  ChevronRightIcon,
} from "react-native-heroicons/outline";
import { useFocusEffect } from "@react-navigation/native";
import api from "../services/api";

// Preset plans

const PRESET_PLANS = [
  {
    label: "Weight Loss",
    emoji: "🔥",
    color: "#EF4444",
    bg: "#FEE2E2",
    desc: "Moderate deficit with high protein",
    values: { dailyCalories: 1600, dailyWater: 2.5, sleepHours: 8 },
  },
  {
    label: "Maintenance",
    emoji: "⚖️",
    color: "#6366F1",
    bg: "#EDE9FE",
    desc: "Balanced intake to maintain weight",
    values: { dailyCalories: 2000, dailyWater: 2.0, sleepHours: 7 },
  },
  {
    label: "Muscle Gain",
    emoji: "💪",
    color: "#10B981",
    bg: "#E8F5E9",
    desc: "Calorie surplus with high protein",
    values: { dailyCalories: 2600, dailyWater: 3.0, sleepHours: 8 },
  },
  {
    label: "Endurance",
    emoji: "🏃",
    color: "#F59E0B",
    bg: "#FFF8E1",
    desc: "High carb for sustained energy",
    values: { dailyCalories: 2400, dailyWater: 3.5, sleepHours: 8 },
  },
];

const DIET_TYPES = [
  "None",
  "Balanced",
  "Low-carb",
  "Keto",
  "Vegan",
  "Vegetarian",
  "Paleo",
  "Mediterranean",
];
const ACTIVITY_LEVELS = [
  "Sedentary",
  "Lightly Active",
  "Moderately Active",
  "Very Active",
  "Extra Active",
];
const FITNESS_GOALS = [
  "Lose weight",
  "Maintain weight",
  "Build muscle",
  "Improve endurance",
  "Stay healthy",
];

// Number Stepper

function Stepper({
  value,
  onChange,
  min = 0,
  max = 9999,
  step = 50,
  unit = "",
}) {
  return (
    <View style={st.stepperRow}>
      <TouchableOpacity
        style={st.stepBtn}
        onPress={() => onChange(Math.max(min, value - step))}
        activeOpacity={0.7}
      >
        <Text style={st.stepIcon}>−</Text>
      </TouchableOpacity>
      <Text style={st.stepVal}>
        {value}
        {unit}
      </Text>
      <TouchableOpacity
        style={[st.stepBtn, st.stepBtnPlus]}
        onPress={() => onChange(Math.min(max, value + step))}
        activeOpacity={0.7}
      >
        <Text style={[st.stepIcon, { color: "#fff" }]}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

// Section Card

function SectionCard({ title, icon, children }) {
  return (
    <View style={s.card}>
      <View style={s.cardHeader}>
        {icon}
        <Text style={s.cardTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

// Screen

export default function GoalsScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(null);

  // Goal fields
  const [fitnessGoals, setFitnessGoals] = useState([]);
  const [activityLevel, setActivityLevel] = useState("Moderately Active");
  const [dietType, setDietType] = useState("Balanced");
  const [dailyCalories, setDailyCalories] = useState(2000);
  const [dailyWater, setDailyWater] = useState(2.0);
  const [sleepHours, setSleepHours] = useState(7);
  const [workoutFrequency, setWorkoutFrequency] = useState(3);

  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      fetchGoals();
    }, []),
  );

  async function fetchGoals() {
    try {
      setLoading(true);
      const res = await api.get("/users/goals");
      const g = res.data?.goals;
      if (g) {
        setFitnessGoals(g.fitnessGoals ?? []);
        setActivityLevel(g.activityLevel ?? "Moderately Active");
        setDietType(g.dietType ?? "Balanced");
        setDailyCalories(g.dailyCalories ?? 2000);
        setDailyWater(g.dailyWater ?? 2.0);
        setSleepHours(g.sleepHours ?? 7);
        const freq = parseInt(g.workoutFrequency) || 3;
        setWorkoutFrequency(freq);
      }
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start();
    } catch {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start();
    } finally {
      setLoading(false);
    }
  }

  function applyPreset(preset) {
    setSelectedPreset(preset.label);
    setDailyCalories(preset.values.dailyCalories);
    setDailyWater(preset.values.dailyWater);
    setSleepHours(preset.values.sleepHours);
  }

  function toggleFitnessGoal(goal) {
    setFitnessGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    );
  }

  async function handleSave() {
    try {
      setSaving(true);
      await api.put("/users/goals", {
        fitnessGoals,
        activityLevel,
        dietType,
        dailyCalories,
        dailyWater,
        sleepHours,
        workoutFrequency: `${workoutFrequency} days/week`,
      });
      Alert.alert("Saved!", "Your goals have been updated.", [{ text: "OK" }]);
    } catch (err) {
      Alert.alert(
        "Error",
        err.response?.data?.message || "Could not save goals.",
      );
    } finally {
      setSaving(false);
    }
  }

  // Macro split estimate
  const proteinCals = Math.round(dailyCalories * 0.3);
  const carbCals = Math.round(dailyCalories * 0.45);
  const fatCals = Math.round(dailyCalories * 0.25);
  const proteinG = Math.round(proteinCals / 4);
  const carbG = Math.round(carbCals / 4);
  const fatG = Math.round(fatCals / 9);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={{ flex: 1, backgroundColor: "#fffefc" }}>
        <SafeAreaView style={s.container}>
          {/* Header */}
          <View style={s.header}>
            <TouchableOpacity
              style={s.backBtn}
              onPress={() => navigation?.goBack?.()}
            >
              <ArrowLeftIcon size={20} color="#4A3728" />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={s.title}>Diet Goals</Text>
              <Text style={s.sub}>Personalise your nutrition plan</Text>
            </View>
            <TouchableOpacity
              style={[s.saveBtn, saving && { opacity: 0.6 }]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.8}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <CheckIcon size={16} color="#fff" />
                  <Text style={s.saveBtnText}>Save</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={s.center}>
              <ActivityIndicator color="#10B981" size="large" />
            </View>
          ) : (
            <Animated.ScrollView
              style={{ opacity: fadeAnim }}
              contentContainerStyle={s.scroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Presets */}
              <Text style={s.sectionOuter}>Quick Start Presets</Text>
              <View style={s.presetsGrid}>
                {PRESET_PLANS.map((p) => (
                  <TouchableOpacity
                    key={p.label}
                    style={[
                      s.presetCard,
                      {
                        borderColor:
                          selectedPreset === p.label ? p.color : "#e5e5ea",
                      },
                    ]}
                    onPress={() => applyPreset(p)}
                    activeOpacity={0.8}
                  >
                    <View style={[s.presetIcon, { backgroundColor: p.bg }]}>
                      <Text style={{ fontSize: 20 }}>{p.emoji}</Text>
                    </View>
                    <Text style={[s.presetLabel, { color: p.color }]}>
                      {p.label}
                    </Text>
                    <Text style={s.presetDesc}>{p.desc}</Text>
                    {selectedPreset === p.label && (
                      <View
                        style={[s.presetCheck, { backgroundColor: p.color }]}
                      >
                        <CheckIcon size={10} color="#fff" />
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Calorie goal */}
              <SectionCard
                title="Daily Calories"
                icon={<FireIcon size={18} color="#EF4444" />}
              >
                <View style={s.stepperWrapper}>
                  <Stepper
                    value={dailyCalories}
                    onChange={setDailyCalories}
                    min={800}
                    max={5000}
                    step={50}
                    unit=" kcal"
                  />
                </View>
                {/* Macro split */}
                <View style={s.macroSplit}>
                  <Text style={s.macroSplitTitle}>
                    Estimated macros (30/45/25 split)
                  </Text>
                  <View style={s.macroSplitRow}>
                    {[
                      {
                        label: "Protein",
                        val: `${proteinG}g`,
                        color: "#10B981",
                      },
                      { label: "Carbs", val: `${carbG}g`, color: "#F59E0B" },
                      { label: "Fat", val: `${fatG}g`, color: "#EF4444" },
                    ].map((m) => (
                      <View
                        key={m.label}
                        style={[
                          s.macroSplitItem,
                          { borderColor: m.color + "40" },
                        ]}
                      >
                        <Text style={[s.macroSplitVal, { color: m.color }]}>
                          {m.val}
                        </Text>
                        <Text style={s.macroSplitLbl}>{m.label}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </SectionCard>

              {/* Water goal */}
              <SectionCard
                title="Daily Water"
                icon={<BeakerIcon size={18} color="#3B82F6" />}
              >
                <Stepper
                  value={dailyWater}
                  onChange={setDailyWater}
                  min={0.5}
                  max={6}
                  step={0.25}
                  unit="L"
                />
              </SectionCard>

              {/* Sleep */}
              <SectionCard
                title="Sleep Goal"
                icon={<ClockIcon size={18} color="#6366F1" />}
              >
                <Stepper
                  value={sleepHours}
                  onChange={setSleepHours}
                  min={4}
                  max={12}
                  step={0.5}
                  unit="h"
                />
              </SectionCard>

              {/* Workout frequency */}
              <SectionCard
                title="Workout Frequency"
                icon={<ScaleIcon size={18} color="#F59E0B" />}
              >
                <Stepper
                  value={workoutFrequency}
                  onChange={setWorkoutFrequency}
                  min={1}
                  max={7}
                  step={1}
                  unit=" days/week"
                />
              </SectionCard>

              {/* Fitness goals */}
              <SectionCard
                title="Fitness Goals"
                icon={<Text style={{ fontSize: 16 }}>🎯</Text>}
              >
                <View style={s.chipRow}>
                  {FITNESS_GOALS.map((g) => {
                    const active = fitnessGoals.includes(g);
                    return (
                      <TouchableOpacity
                        key={g}
                        style={[s.chip, active && s.chipActive]}
                        onPress={() => toggleFitnessGoal(g)}
                        activeOpacity={0.8}
                      >
                        {active && (
                          <CheckIcon
                            size={12}
                            color="#fff"
                            style={{ marginRight: 4 }}
                          />
                        )}
                        <Text style={[s.chipText, active && { color: "#fff" }]}>
                          {g}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </SectionCard>

              {/* Activity level */}
              <SectionCard
                title="Activity Level"
                icon={<Text style={{ fontSize: 16 }}>⚡</Text>}
              >
                <View style={s.optionList}>
                  {ACTIVITY_LEVELS.map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        s.optionRow,
                        activityLevel === level && s.optionRowActive,
                      ]}
                      onPress={() => setActivityLevel(level)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          s.optionText,
                          activityLevel === level && s.optionTextActive,
                        ]}
                      >
                        {level}
                      </Text>
                      {activityLevel === level && (
                        <CheckIcon size={16} color="#10B981" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </SectionCard>

              {/* Diet type */}
              <SectionCard
                title="Diet Type"
                icon={<Text style={{ fontSize: 16 }}>🥗</Text>}
              >
                <View style={s.chipRow}>
                  {DIET_TYPES.map((d) => {
                    const active = dietType === d;
                    return (
                      <TouchableOpacity
                        key={d}
                        style={[s.chip, active && s.chipActive]}
                        onPress={() => setDietType(d)}
                        activeOpacity={0.8}
                      >
                        <Text style={[s.chipText, active && { color: "#fff" }]}>
                          {d}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </SectionCard>

              {/* Save button */}
              <TouchableOpacity
                style={[s.saveFullBtn, saving && { opacity: 0.6 }]}
                onPress={handleSave}
                disabled={saving}
                activeOpacity={0.85}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={s.saveFullBtnText}>Save Goals</Text>
                )}
              </TouchableOpacity>

              <View style={{ height: 100 }} />
            </Animated.ScrollView>
          )}
        </SafeAreaView>
      </View>
    </KeyboardAvoidingView>
  );
}

// Styles

const s = StyleSheet.create({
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
  title: { fontSize: 20, fontWeight: "600", color: "#1c1c1e" },
  sub: { fontSize: 11, color: "#8e8e93", marginTop: 1 },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#10B981",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  saveBtnText: { fontSize: 13, fontWeight: "700", color: "#fff" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  scroll: { padding: 16 },

  sectionOuter: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },

  presetsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  presetCard: {
    width: "47%",
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    position: "relative",
  },
  presetIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  presetLabel: { fontSize: 13, fontWeight: "700", marginBottom: 3 },
  presetDesc: { fontSize: 10, color: "#8e8e93", lineHeight: 14 },
  presetCheck: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  cardTitle: { fontSize: 14, fontWeight: "700", color: "#1c1c1e" },

  stepperWrapper: { marginBottom: 12 },
  macroSplit: {
    backgroundColor: "#f8fdf9",
    borderRadius: 14,
    padding: 14,
    marginTop: 4,
  },
  macroSplitTitle: { fontSize: 10, color: "#8e8e93", marginBottom: 10 },
  macroSplitRow: { flexDirection: "row", gap: 8 },
  macroSplitItem: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    alignItems: "center",
  },
  macroSplitVal: { fontSize: 16, fontWeight: "700" },
  macroSplitLbl: { fontSize: 10, color: "#8e8e93", marginTop: 2 },

  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e5e5ea",
    backgroundColor: "#fdfaf7",
    flexDirection: "row",
    alignItems: "center",
  },
  chipActive: { backgroundColor: "#10B981", borderColor: "#10B981" },
  chipText: { fontSize: 12, fontWeight: "500", color: "#4A3728" },

  optionList: { gap: 4 },
  optionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#fdfaf7",
  },
  optionRowActive: { backgroundColor: "#E8F5E9" },
  optionText: { fontSize: 13, color: "#4A3728" },
  optionTextActive: { fontWeight: "700", color: "#10B981" },

  saveFullBtn: {
    backgroundColor: "#10B981",
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    shadowColor: "#10B981",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  saveFullBtnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
});

const st = StyleSheet.create({
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: "#e5e5ea",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fdfaf7",
  },
  stepBtnPlus: { backgroundColor: "#10B981", borderColor: "#10B981" },
  stepIcon: { fontSize: 20, color: "#4A3728", lineHeight: 24 },
  stepVal: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1c1c1e",
    minWidth: 120,
    textAlign: "center",
  },
});
