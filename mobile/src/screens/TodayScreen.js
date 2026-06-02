import React, { useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeftIcon,
  PlusIcon,
  FireIcon,
  ClockIcon,
  CheckCircleIcon,
} from "react-native-heroicons/outline";
import { useFocusEffect } from "@react-navigation/native";
import api from "../services/api";

const { width } = Dimensions.get("window");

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

const MEAL_ORDER = ["breakfast", "lunch", "dinner", "snack"];

function MacroRing({ percentage, color, size = 80, strokeWidth = 8 }) {
  const r = (size - strokeWidth) / 2;
  const pct = Math.min(percentage, 1);
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Background ring */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: color + "20",
        }}
      />
      {/* Progress - use clip trick */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: "hidden",
        }}
      >
        {pct > 0 && (
          <View
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: `${pct * 100}%`,
              backgroundColor: color + "30",
            }}
          />
        )}
      </View>
      {/* Outer ring overlay for clean look */}
      <View
        style={{
          position: "absolute",
          width: size - strokeWidth * 2,
          height: size - strokeWidth * 2,
          borderRadius: (size - strokeWidth * 2) / 2,
          backgroundColor: "#fffefc",
        }}
      />
    </View>
  );
}

// Circular progress component using border trick
function CircularProgress({
  percentage,
  color,
  size = 100,
  strokeWidth = 10,
  children,
}) {
  const pct = Math.min(Math.max(percentage, 0), 1);
  const deg = pct * 360;

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Background circle */}
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: color + "25",
        }}
      />
      {/* Left half clip */}
      {deg > 0 && (
        <View
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute",
              left: size / 2,
              top: 0,
              width: size / 2,
              height: size,
              backgroundColor: color + "25",
            }}
          />
          <View
            style={{
              position: "absolute",
              left: size / 2,
              top: 0,
              width: size / 2,
              height: size,
              backgroundColor: deg >= 180 ? color : "transparent",
              transform: [
                { rotate: `${Math.min(deg, 180) - 180}deg` },
                { translateX: -size / 4 },
              ],
              transformOrigin: "left center",
            }}
          />
        </View>
      )}
      {/* Inner white circle */}
      <View
        style={{
          width: size - strokeWidth * 2,
          height: size - strokeWidth * 2,
          borderRadius: (size - strokeWidth * 2) / 2,
          backgroundColor: "#fffefc",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </View>
    </View>
  );
}

// Linear progress bar (more reliable than SVG arcs)
function MacroProgress({ label, current, goal, color, unit = "g" }) {
  const pct = goal > 0 ? Math.min(current / goal, 1) : 0;
  return (
    <View style={ps.macroRow}>
      <View style={ps.macroMeta}>
        <Text style={ps.macroName}>{label}</Text>
        <Text style={[ps.macroVal, { color }]}>
          {current}
          {unit}{" "}
          <Text style={ps.macroGoal}>
            / {goal}
            {unit}
          </Text>
        </Text>
      </View>
      <View style={ps.barBg}>
        <Animated.View
          style={[
            ps.barFill,
            { width: `${pct * 100}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

export default function TodayScreen({ navigation }) {
  const [meals, setMeals] = useState([]);
  const [goals, setGoals] = useState(null);
  const [loading, setLoading] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, []),
  );

  async function fetchData() {
    try {
      setLoading(true);
      const [mealsRes, goalsRes] = await Promise.all([
        api.get("/meals"),
        api.get("/users/goals").catch(() => ({ data: { goals: null } })),
      ]);
      const allMeals = mealsRes.data?.meals ?? [];
      const today = new Date().toDateString();
      setMeals(
        allMeals.filter((m) => new Date(m.date).toDateString() === today),
      );
      setGoals(goalsRes.data?.goals ?? null);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  // Totals
  const totalCals = meals.reduce((s, m) => s + (m.calories ?? 0), 0);
  const totalProt = meals.reduce((s, m) => s + (m.protein ?? 0), 0);
  const totalCarbs = meals.reduce((s, m) => s + (m.carbs ?? 0), 0);
  const totalFat = meals.reduce((s, m) => s + (m.fat ?? 0), 0);

  const calGoal = goals?.dailyCalories ?? 2000;
  const protGoal = Math.round((calGoal * 0.3) / 4); // 30% protein
  const carbGoal = Math.round((calGoal * 0.45) / 4); // 45% carbs
  const fatGoal = Math.round((calGoal * 0.25) / 9); // 25% fat

  const calPct = calGoal > 0 ? totalCals / calGoal : 0;
  const remaining = Math.max(calGoal - totalCals, 0);

  // Group meals by type for today
  const mealsByType = MEAL_ORDER.reduce((acc, t) => {
    acc[t] = meals.filter((m) => m.mealType === t);
    return acc;
  }, {});

  const now = new Date();
  const greeting =
    now.getHours() < 12
      ? "Good morning"
      : now.getHours() < 17
        ? "Good afternoon"
        : "Good evening";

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
            <Text style={s.greeting}>{greeting} 👋</Text>
            <Text style={s.title}>Today's Diet</Text>
          </View>
          <TouchableOpacity
            style={s.addBtn}
            onPress={() => navigation.navigate("FoodLog")}
            activeOpacity={0.8}
          >
            <PlusIcon size={20} color="#fff" />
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
          >
            {/* Calorie ring card */}
            <View style={s.calCard}>
              <View style={s.calRingArea}>
                {/* Outer decorative ring */}
                <View style={[s.ringOuter, { borderColor: "#10B98120" }]} />
                <View
                  style={[
                    s.ringOuter,
                    {
                      width: 140,
                      height: 140,
                      borderRadius: 70,
                      borderColor: `rgba(16,185,129,${calPct * 0.6})`,
                      borderWidth: 3,
                    },
                  ]}
                />
                {/* Progress arc via overlapping bordered views */}
                <View style={s.ringInner}>
                  <Text style={s.calNum}>{totalCals.toLocaleString()}</Text>
                  <Text style={s.calUnit}>kcal</Text>
                  <Text style={s.calSub}>of {calGoal.toLocaleString()}</Text>
                </View>
              </View>
              <View style={s.calMeta}>
                <View style={s.calMetaItem}>
                  <FireIcon size={16} color="#EF4444" />
                  <Text style={s.calMetaVal}>{totalCals}</Text>
                  <Text style={s.calMetaLbl}>Eaten</Text>
                </View>
                <View style={s.calDivider} />
                <View style={s.calMetaItem}>
                  <CheckCircleIcon size={16} color="#10B981" />
                  <Text style={s.calMetaVal}>{remaining}</Text>
                  <Text style={s.calMetaLbl}>Remaining</Text>
                </View>
                <View style={s.calDivider} />
                <View style={s.calMetaItem}>
                  <ClockIcon size={16} color="#F59E0B" />
                  <Text style={s.calMetaVal}>{meals.length}</Text>
                  <Text style={s.calMetaLbl}>Meals</Text>
                </View>
              </View>
            </View>

            {/* Macro progress */}
            <View style={s.macroCard}>
              <Text style={s.sectionLabel}>Macros</Text>
              <MacroProgress
                label="Protein"
                current={totalProt}
                goal={protGoal}
                color="#10B981"
              />
              <MacroProgress
                label="Carbs"
                current={totalCarbs}
                goal={carbGoal}
                color="#F59E0B"
              />
              <MacroProgress
                label="Fat"
                current={totalFat}
                goal={fatGoal}
                color="#EF4444"
              />
            </View>

            {/* Meals by type */}
            <Text style={s.sectionLabelOuter}>Meal Breakdown</Text>
            {MEAL_ORDER.map((type) => {
              const meta = MEAL_META[type];
              const typeMeals = mealsByType[type];
              const typeCals = typeMeals.reduce(
                (s, m) => s + (m.calories ?? 0),
                0,
              );
              return (
                <View key={type} style={s.mealTypeBlock}>
                  <View
                    style={[s.mealTypeHeader, { borderLeftColor: meta.color }]}
                  >
                    <View
                      style={[s.mealTypeIcon, { backgroundColor: meta.bg }]}
                    >
                      <Text style={{ fontSize: 16 }}>{meta.emoji}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[s.mealTypeLabel, { color: meta.color }]}>
                        {meta.label}
                      </Text>
                      <Text style={s.mealTypeCals}>
                        {typeMeals.length > 0
                          ? `${typeCals} kcal · ${typeMeals.length} item${typeMeals.length !== 1 ? "s" : ""}`
                          : "Nothing logged yet"}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={[s.mealTypeAdd, { backgroundColor: meta.bg }]}
                      onPress={() => navigation.navigate("FoodLog")}
                    >
                      <PlusIcon size={14} color={meta.color} />
                    </TouchableOpacity>
                  </View>

                  {typeMeals.map((meal) => (
                    <View key={meal._id} style={s.mealItem}>
                      <Text style={s.mealItemName}>{meal.foodName}</Text>
                      <View style={s.mealItemRight}>
                        {meal.protein > 0 && (
                          <Text style={[s.mealItemMacro, { color: "#10B981" }]}>
                            P{meal.protein}g
                          </Text>
                        )}
                        {meal.carbs > 0 && (
                          <Text style={[s.mealItemMacro, { color: "#F59E0B" }]}>
                            C{meal.carbs}g
                          </Text>
                        )}
                        {meal.fat > 0 && (
                          <Text style={[s.mealItemMacro, { color: "#EF4444" }]}>
                            F{meal.fat}g
                          </Text>
                        )}
                        <Text style={s.mealItemCal}>{meal.calories} kcal</Text>
                      </View>
                    </View>
                  ))}
                </View>
              );
            })}

            {/* Log food CTA */}
            <TouchableOpacity
              style={s.ctaBtn}
              onPress={() => navigation.navigate("FoodLog")}
              activeOpacity={0.85}
            >
              <PlusIcon size={18} color="#fff" />
              <Text style={s.ctaBtnText}>Log Another Meal</Text>
            </TouchableOpacity>

            <View style={{ height: 100 }} />
          </Animated.ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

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
  greeting: { fontSize: 11, color: "#8e8e93" },
  title: { fontSize: 20, fontWeight: "600", color: "#1c1c1e" },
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
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  scroll: { paddingTop: 16, paddingHorizontal: 16 },

  calCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 20,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: 12,
  },
  calRingArea: {
    alignItems: "center",
    justifyContent: "center",
    height: 160,
    marginBottom: 16,
  },
  ringOuter: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    borderColor: "#10B98120",
  },
  ringInner: {
    alignItems: "center",
    justifyContent: "center",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#f8fdf9",
    borderWidth: 8,
    borderColor: "#10B981",
  },
  calNum: { fontSize: 26, fontWeight: "700", color: "#1c1c1e" },
  calUnit: { fontSize: 11, color: "#10B981", fontWeight: "600" },
  calSub: { fontSize: 10, color: "#8e8e93" },
  calMeta: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingTop: 12,
    borderTopWidth: 0.5,
    borderColor: "#f2f2f7",
  },
  calMetaItem: { alignItems: "center", gap: 2 },
  calMetaVal: { fontSize: 18, fontWeight: "700", color: "#1c1c1e" },
  calMetaLbl: { fontSize: 10, color: "#8e8e93" },
  calDivider: { width: 0.5, backgroundColor: "#e5e5ea" },

  macroCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1c1c1e",
    marginBottom: 14,
  },
  sectionLabelOuter: {
    fontSize: 11,
    fontWeight: "600",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },

  mealTypeBlock: {
    backgroundColor: "#fff",
    borderRadius: 18,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    marginBottom: 10,
    overflow: "hidden",
  },
  mealTypeHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderLeftWidth: 3,
    gap: 12,
  },
  mealTypeIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  mealTypeLabel: { fontSize: 13, fontWeight: "700" },
  mealTypeCals: { fontSize: 11, color: "#8e8e93", marginTop: 1 },
  mealTypeAdd: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  mealItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 0.5,
    borderColor: "#f2f2f7",
  },
  mealItemName: { fontSize: 13, color: "#1c1c1e", flex: 1 },
  mealItemRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  mealItemMacro: { fontSize: 10, fontWeight: "600" },
  mealItemCal: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1c1c1e",
    marginLeft: 4,
  },

  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#10B981",
    borderRadius: 30,
    paddingVertical: 16,
    marginTop: 8,
    gap: 8,
    shadowColor: "#10B981",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  ctaBtnText: { fontSize: 15, fontWeight: "700", color: "#fff" },
});

const ps = StyleSheet.create({
  macroRow: { marginBottom: 14 },
  macroMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  macroName: { fontSize: 12, color: "#3c3c43", fontWeight: "500" },
  macroVal: { fontSize: 12, fontWeight: "700" },
  macroGoal: { color: "#8e8e93", fontWeight: "400" },
  barBg: {
    height: 7,
    backgroundColor: "#f2f2f7",
    borderRadius: 4,
    overflow: "hidden",
  },
  barFill: { height: "100%", borderRadius: 4 },
});
