import React, { useState, useEffect, useCallback } from "react";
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
  KeyboardAvoidingView,
  Platform,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  PlusIcon,
  XMarkIcon,
  TrashIcon,
  PencilIcon,
  ArrowLeftIcon,
  CheckIcon,
  FireIcon,
} from "react-native-heroicons/outline";
import { useFocusEffect } from "@react-navigation/native";
import api from "../services/api";

// ─── Constants ────────────────────────────────────────────────────────────────

const MEAL_TYPES = ["breakfast", "lunch", "dinner", "snack"];

const MEAL_META = {
  breakfast: {
    label: "Breakfast",
    color: "#F59E0B",
    bg: "#FFF8E1",
    emoji: "🌅",
  },
  lunch: { label: "Lunch", color: "#10B981", bg: "#E8F5E9", emoji: "☀️" },
  dinner: { label: "Dinner", color: "#6366F1", bg: "#EDE9FE", emoji: "🌙" },
  snack: { label: "Snack", color: "#EF4444", bg: "#FEE2E2", emoji: "🍎" },
};

// Common foods for quick-add
const QUICK_FOODS = [
  {
    foodName: "Oats",
    calories: 150,
    protein: 5,
    carbs: 27,
    fat: 3,
    mealType: "breakfast",
  },
  {
    foodName: "Eggs (2)",
    calories: 140,
    protein: 12,
    carbs: 1,
    fat: 10,
    mealType: "breakfast",
  },
  {
    foodName: "Banana",
    calories: 89,
    protein: 1,
    carbs: 23,
    fat: 0,
    mealType: "snack",
  },
  {
    foodName: "Chicken Breast",
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 4,
    mealType: "lunch",
  },
  {
    foodName: "Brown Rice",
    calories: 215,
    protein: 5,
    carbs: 45,
    fat: 2,
    mealType: "lunch",
  },
  {
    foodName: "Salad",
    calories: 80,
    protein: 2,
    carbs: 10,
    fat: 3,
    mealType: "lunch",
  },
  {
    foodName: "Protein Shake",
    calories: 130,
    protein: 25,
    carbs: 5,
    fat: 2,
    mealType: "snack",
  },
  {
    foodName: "Greek Yogurt",
    calories: 100,
    protein: 17,
    carbs: 6,
    fat: 1,
    mealType: "snack",
  },
];

function formatDate(dateStr) {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// ─── Meal Form Modal ──────────────────────────────────────────────────────────

function MealFormModal({ visible, onClose, onSave, editItem }) {
  const [mealType, setMealType] = useState("breakfast");
  const [foodName, setFoodName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("manual"); // 'manual' | 'quick'

  useEffect(() => {
    if (editItem) {
      setMealType(editItem.mealType);
      setFoodName(editItem.foodName);
      setCalories(String(editItem.calories));
      setProtein(String(editItem.protein ?? ""));
      setCarbs(String(editItem.carbs ?? ""));
      setFat(String(editItem.fat ?? ""));
      setActiveTab("manual");
    } else {
      setMealType("breakfast");
      setFoodName("");
      setCalories("");
      setProtein("");
      setCarbs("");
      setFat("");
    }
  }, [editItem, visible]);

  function fillQuick(food) {
    setMealType(food.mealType);
    setFoodName(food.foodName);
    setCalories(String(food.calories));
    setProtein(String(food.protein));
    setCarbs(String(food.carbs));
    setFat(String(food.fat));
    setActiveTab("manual");
  }

  async function handleSave() {
    if (!foodName.trim())
      return Alert.alert("Missing field", "Please enter a food name.");
    if (!calories || isNaN(Number(calories)) || Number(calories) < 0)
      return Alert.alert("Missing field", "Enter a valid calorie count.");
    try {
      setSaving(true);
      await onSave({
        mealType,
        foodName: foodName.trim(),
        calories: Number(calories),
        protein: Number(protein) || 0,
        carbs: Number(carbs) || 0,
        fat: Number(fat) || 0,
      });
      onClose();
    } catch (err) {
      Alert.alert(
        "Error",
        err.response?.data?.message || "Could not save meal.",
      );
    } finally {
      setSaving(false);
    }
  }

  const meta = MEAL_META[mealType];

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
        <SafeAreaView style={ms.safe}>
          {/* Header */}
          <View style={ms.header}>
            <TouchableOpacity onPress={onClose} style={ms.closeBtn}>
              <XMarkIcon size={20} color="#4A3728" />
            </TouchableOpacity>
            <Text style={ms.title}>{editItem ? "Edit Meal" : "Log Meal"}</Text>
            <TouchableOpacity
              style={[ms.saveBtn, saving && { opacity: 0.6 }]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={ms.saveBtnText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          {!editItem && (
            <View style={ms.tabRow}>
              {["manual", "quick"].map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[ms.tab, activeTab === t && ms.tabActive]}
                  onPress={() => setActiveTab(t)}
                >
                  <Text
                    style={[ms.tabText, activeTab === t && ms.tabTextActive]}
                  >
                    {t === "manual" ? "Manual Entry" : "Quick Add"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <ScrollView
            contentContainerStyle={ms.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {activeTab === "quick" && !editItem ? (
              <>
                <Text style={ms.sectionLabel}>Common Foods</Text>
                {QUICK_FOODS.map((f) => (
                  <TouchableOpacity
                    key={f.foodName}
                    style={ms.quickRow}
                    onPress={() => fillQuick(f)}
                    activeOpacity={0.75}
                  >
                    <View
                      style={[
                        ms.quickDot,
                        { backgroundColor: MEAL_META[f.mealType].bg },
                      ]}
                    >
                      <Text style={{ fontSize: 16 }}>
                        {MEAL_META[f.mealType].emoji}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={ms.quickName}>{f.foodName}</Text>
                      <Text style={ms.quickMacros}>
                        {f.calories} kcal · P {f.protein}g · C {f.carbs}g · F{" "}
                        {f.fat}g
                      </Text>
                    </View>
                    <PlusIcon size={16} color="#C8B89A" />
                  </TouchableOpacity>
                ))}
              </>
            ) : (
              <>
                {/* Meal type selector */}
                <Text style={ms.sectionLabel}>Meal Type</Text>
                <View style={ms.typeRow}>
                  {MEAL_TYPES.map((t) => {
                    const m = MEAL_META[t];
                    const active = mealType === t;
                    return (
                      <TouchableOpacity
                        key={t}
                        style={[
                          ms.typeChip,
                          active && {
                            backgroundColor: m.color,
                            borderColor: m.color,
                          },
                        ]}
                        onPress={() => setMealType(t)}
                        activeOpacity={0.8}
                      >
                        <Text style={ms.typeEmoji}>{m.emoji}</Text>
                        <Text
                          style={[ms.typeLabel, active && { color: "#fff" }]}
                        >
                          {m.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Food name */}
                <Text style={[ms.sectionLabel, { marginTop: 20 }]}>
                  Food Name
                </Text>
                <View style={ms.inputBox}>
                  <TextInput
                    style={ms.inputText}
                    placeholder="e.g. Grilled Chicken Breast"
                    placeholderTextColor="#C8B89A"
                    value={foodName}
                    onChangeText={setFoodName}
                  />
                </View>
                <View style={ms.inputLine} />

                {/* Calories */}
                <Text style={[ms.sectionLabel, { marginTop: 20 }]}>
                  Calories (kcal) *
                </Text>
                <View style={ms.inputBox}>
                  <FireIcon size={16} color="#C8B89A" />
                  <TextInput
                    style={[ms.inputText, { marginLeft: 8 }]}
                    placeholder="0"
                    placeholderTextColor="#C8B89A"
                    keyboardType="numeric"
                    value={calories}
                    onChangeText={setCalories}
                  />
                </View>
                <View style={ms.inputLine} />

                {/* Macros */}
                <Text style={[ms.sectionLabel, { marginTop: 20 }]}>
                  Macros (g) — optional
                </Text>
                <View style={ms.macroRow}>
                  {[
                    {
                      label: "Protein",
                      key: "protein",
                      val: protein,
                      set: setProtein,
                      color: "#10B981",
                    },
                    {
                      label: "Carbs",
                      key: "carbs",
                      val: carbs,
                      set: setCarbs,
                      color: "#F59E0B",
                    },
                    {
                      label: "Fat",
                      key: "fat",
                      val: fat,
                      set: setFat,
                      color: "#EF4444",
                    },
                  ].map((m) => (
                    <View key={m.key} style={ms.macroField}>
                      <Text style={[ms.macroLabel, { color: m.color }]}>
                        {m.label}
                      </Text>
                      <TextInput
                        style={ms.macroInput}
                        placeholder="0"
                        placeholderTextColor="#C8B89A"
                        keyboardType="numeric"
                        value={m.val}
                        onChangeText={m.set}
                      />
                      <View
                        style={[ms.inputLine, { borderColor: m.color + "66" }]}
                      />
                    </View>
                  ))}
                </View>
              </>
            )}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function FoodLogScreen({ navigation }) {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      fetchMeals();
    }, []),
  );

  async function fetchMeals() {
    try {
      setLoading(true);
      const res = await api.get("/meals");
      const data = res.data?.meals ?? [];
      setMeals(data);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start();
    } catch {
      Alert.alert("Error", "Could not load meals.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(payload) {
    if (editItem) {
      const res = await api.put(`/meals/${editItem._id}`, payload);
      setMeals((prev) =>
        prev.map((m) => (m._id === editItem._id ? res.data.meal : m)),
      );
    } else {
      const res = await api.post("/meals", payload);
      setMeals((prev) => [res.data.meal, ...prev]);
    }
    setEditItem(null);
  }

  async function handleDelete(id) {
    Alert.alert("Delete meal?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setDeleting(id);
            await api.delete(`/meals/${id}`);
            setMeals((prev) => prev.filter((m) => m._id !== id));
          } catch {
            Alert.alert("Error", "Could not delete meal.");
          } finally {
            setDeleting(null);
          }
        },
      },
    ]);
  }

  // Filter & group
  const filtered =
    filterType === "all"
      ? meals
      : meals.filter((m) => m.mealType === filterType);
  const grouped = filtered.reduce((acc, m) => {
    const key = formatDate(m.date);
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  // Today's totals
  const today = new Date().toDateString();
  const todayMeals = meals.filter(
    (m) => new Date(m.date).toDateString() === today,
  );
  const todayCals = todayMeals.reduce((s, m) => s + (m.calories ?? 0), 0);
  const todayProtein = todayMeals.reduce((s, m) => s + (m.protein ?? 0), 0);
  const todayCarbs = todayMeals.reduce((s, m) => s + (m.carbs ?? 0), 0);
  const todayFat = todayMeals.reduce((s, m) => s + (m.fat ?? 0), 0);

  return (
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
            <Text style={s.title}>Food Log</Text>
            <Text style={s.sub}>{todayMeals.length} meals logged today</Text>
          </View>
          <TouchableOpacity
            style={s.addBtn}
            onPress={() => {
              setEditItem(null);
              setModalVisible(true);
            }}
            activeOpacity={0.8}
          >
            <PlusIcon size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Today summary */}
        <View style={s.summaryCard}>
          <View style={s.summaryTop}>
            <Text style={s.summaryTitle}>Today's Intake</Text>
            <Text style={s.summaryCalValue}>{todayCals.toLocaleString()}</Text>
            <Text style={s.summaryCalLabel}>kcal</Text>
          </View>
          <View style={s.macroBar}>
            {[
              {
                label: "Protein",
                val: todayProtein,
                color: "#10B981",
                unit: "g",
              },
              { label: "Carbs", val: todayCarbs, color: "#F59E0B", unit: "g" },
              { label: "Fat", val: todayFat, color: "#EF4444", unit: "g" },
            ].map((m) => (
              <View key={m.label} style={s.macroItem}>
                <Text style={[s.macroVal, { color: m.color }]}>
                  {m.val}
                  {m.unit}
                </Text>
                <Text style={s.macroLbl}>{m.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Filter tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={s.filterScroll}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        >
          {["all", ...MEAL_TYPES].map((t) => {
            const active = filterType === t;
            const meta = t !== "all" ? MEAL_META[t] : null;
            return (
              <TouchableOpacity
                key={t}
                style={[
                  s.filterChip,
                  active && {
                    backgroundColor: meta?.color ?? "#4A3728",
                    borderColor: meta?.color ?? "#4A3728",
                  },
                ]}
                onPress={() => setFilterType(t)}
                activeOpacity={0.8}
              >
                {meta && <Text style={{ marginRight: 4 }}>{meta.emoji}</Text>}
                <Text style={[s.filterText, active && { color: "#fff" }]}>
                  {t === "all" ? "All" : meta.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* List */}
        {loading ? (
          <View style={s.center}>
            <ActivityIndicator color="#ff5900" size="large" />
          </View>
        ) : Object.keys(grouped).length === 0 ? (
          <View style={s.center}>
            <Text style={{ fontSize: 40 }}>🥗</Text>
            <Text style={s.emptyTitle}>No meals logged yet</Text>
            <Text style={s.emptySub}>Tap + to log your first meal</Text>
          </View>
        ) : (
          <Animated.ScrollView
            style={{ opacity: fadeAnim }}
            contentContainerStyle={s.scroll}
            showsVerticalScrollIndicator={false}
          >
            {Object.entries(grouped).map(([dateLabel, items]) => (
              <View key={dateLabel}>
                <Text style={s.dateLabel}>{dateLabel}</Text>
                {items.map((meal) => {
                  const meta = MEAL_META[meal.mealType] ?? MEAL_META.snack;
                  return (
                    <View key={meal._id} style={s.mealCard}>
                      <View
                        style={[s.mealAccent, { backgroundColor: meta.color }]}
                      />
                      <View style={[s.mealEmoji, { backgroundColor: meta.bg }]}>
                        <Text style={{ fontSize: 18 }}>{meta.emoji}</Text>
                      </View>
                      <View style={s.mealBody}>
                        <Text style={s.foodName}>{meal.foodName}</Text>
                        <Text style={[s.mealTypeTag, { color: meta.color }]}>
                          {meta.label}
                        </Text>
                        <View style={s.mealMacros}>
                          <Text style={s.calText}>{meal.calories} kcal</Text>
                          {meal.protein > 0 && (
                            <Text style={[s.macroText, { color: "#10B981" }]}>
                              P {meal.protein}g
                            </Text>
                          )}
                          {meal.carbs > 0 && (
                            <Text style={[s.macroText, { color: "#F59E0B" }]}>
                              C {meal.carbs}g
                            </Text>
                          )}
                          {meal.fat > 0 && (
                            <Text style={[s.macroText, { color: "#EF4444" }]}>
                              F {meal.fat}g
                            </Text>
                          )}
                        </View>
                      </View>
                      <View style={s.mealActions}>
                        <TouchableOpacity
                          style={s.actionBtn}
                          onPress={() => {
                            setEditItem(meal);
                            setModalVisible(true);
                          }}
                        >
                          <PencilIcon size={15} color="#4A3728" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[s.actionBtn, s.deleteBtn]}
                          onPress={() => handleDelete(meal._id)}
                          disabled={deleting === meal._id}
                        >
                          {deleting === meal._id ? (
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
        style={s.fab}
        onPress={() => {
          setEditItem(null);
          setModalVisible(true);
        }}
        activeOpacity={0.85}
      >
        <PlusIcon size={26} color="#fff" />
      </TouchableOpacity>

      <MealFormModal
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
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#10B981",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },

  summaryCard: {
    margin: 16,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryTop: { alignItems: "center", marginBottom: 14 },
  summaryTitle: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  summaryCalValue: {
    fontSize: 42,
    fontWeight: "700",
    color: "#1c1c1e",
    lineHeight: 48,
  },
  summaryCalLabel: { fontSize: 12, color: "#8e8e93" },
  macroBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 14,
    borderTopWidth: 0.5,
    borderColor: "#f2f2f7",
  },
  macroItem: { alignItems: "center" },
  macroVal: { fontSize: 18, fontWeight: "700" },
  macroLbl: { fontSize: 10, color: "#8e8e93", marginTop: 2 },

  filterScroll: { maxHeight: 48, marginBottom: 4 },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e5e5ea",
    backgroundColor: "#fdfaf7",
  },
  filterText: { fontSize: 12, fontWeight: "500", color: "#4A3728" },

  center: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: "600", color: "#4A3728" },
  emptySub: { fontSize: 12, color: "#8e8e93" },

  scroll: { paddingHorizontal: 16, paddingTop: 4 },
  dateLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 16,
    marginBottom: 8,
  },

  mealCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 1,
  },
  mealAccent: { width: 4, alignSelf: "stretch" },
  mealEmoji: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  mealBody: { flex: 1, paddingVertical: 12, paddingHorizontal: 12 },
  foodName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1c1c1e",
    marginBottom: 2,
  },
  mealTypeTag: { fontSize: 10, fontWeight: "500", marginBottom: 6 },
  mealMacros: { flexDirection: "row", gap: 10, flexWrap: "wrap" },
  calText: { fontSize: 12, fontWeight: "600", color: "#1c1c1e" },
  macroText: { fontSize: 11, fontWeight: "500" },
  mealActions: { flexDirection: "column", gap: 6, paddingRight: 12 },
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
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#10B981",
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});

const ms = StyleSheet.create({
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
    backgroundColor: "#10B981",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    minWidth: 60,
    alignItems: "center",
  },
  saveBtnText: { fontSize: 13, fontWeight: "700", color: "#fff" },
  tabRow: {
    flexDirection: "row",
    margin: 16,
    backgroundColor: "#f2f2f7",
    borderRadius: 12,
    padding: 4,
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: 10 },
  tabActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: { fontSize: 13, fontWeight: "500", color: "#8e8e93" },
  tabTextActive: { color: "#1c1c1e", fontWeight: "700" },
  scroll: { padding: 16, paddingBottom: 60 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  typeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  typeChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#e5e5ea",
    backgroundColor: "#fdfaf7",
    gap: 6,
  },
  typeEmoji: { fontSize: 14 },
  typeLabel: { fontSize: 12, fontWeight: "600", color: "#4A3728" },
  inputBox: { flexDirection: "row", alignItems: "center" },
  inputText: { flex: 1, fontSize: 15, color: "#1c1c1e", paddingVertical: 6 },
  inputLine: { height: 0.5, backgroundColor: "#C8B89A", marginTop: 4 },
  macroRow: { flexDirection: "row", gap: 16 },
  macroField: { flex: 1 },
  macroLabel: { fontSize: 11, fontWeight: "600", marginBottom: 6 },
  macroInput: { fontSize: 16, color: "#1c1c1e", paddingVertical: 4 },
  quickRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderColor: "#f2f2f7",
    gap: 12,
  },
  quickDot: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  quickName: { fontSize: 14, fontWeight: "600", color: "#1c1c1e" },
  quickMacros: { fontSize: 11, color: "#8e8e93", marginTop: 2 },
});
