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
  FireIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from "react-native-heroicons/outline";
import { useFocusEffect } from "@react-navigation/native";
import api from "../services/api";

const { width } = Dimensions.get("window");
const CHART_WIDTH = width - 64;

const MEAL_META = {
  breakfast: { label: "Breakfast", color: "#F59E0B", emoji: "🌅" },
  lunch: { label: "Lunch", color: "#10B981", emoji: "☀️" },
  dinner: { label: "Dinner", color: "#6366F1", emoji: "🌙" },
  snack: { label: "Snack", color: "#EF4444", emoji: "🍎" },
};

// Simple bar chart component
function BarChart({ data, color = "#10B981", height = 120 }) {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data.map((d) => d.value), 1);
  const barWidth = Math.floor(
    (CHART_WIDTH - (data.length - 1) * 4) / data.length,
  );

  return (
    <View style={{ height: height + 28 }}>
      <View
        style={{ flexDirection: "row", alignItems: "flex-end", height, gap: 4 }}
      >
        {data.map((d, i) => {
          const barH = Math.max((d.value / max) * height, d.value > 0 ? 4 : 0);
          return (
            <View key={i} style={{ flex: 1, alignItems: "center" }}>
              {d.value > 0 && (
                <Text
                  style={{ fontSize: 7, color: "#8e8e93", marginBottom: 2 }}
                >
                  {d.value > 999
                    ? `${Math.round(d.value / 100) / 10}k`
                    : d.value}
                </Text>
              )}
              <View
                style={{
                  width: "100%",
                  height: barH,
                  backgroundColor: color,
                  borderRadius: 4,
                  opacity: d.isToday ? 1 : 0.55,
                }}
              />
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: "row", gap: 4, marginTop: 4 }}>
        {data.map((d, i) => (
          <Text
            key={i}
            style={{
              flex: 1,
              textAlign: "center",
              fontSize: 8,
              color: d.isToday ? "#1c1c1e" : "#8e8e93",
              fontWeight: d.isToday ? "700" : "400",
            }}
          >
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

// Donut-style chart using stacked views
function DonutLegend({ items }) {
  const total = items.reduce((s, i) => s + i.value, 0);
  return (
    <View>
      {items.map((item) => {
        const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
        return (
          <View key={item.label} style={ins.legendRow}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                flex: 1,
                gap: 10,
              }}
            >
              <View style={[ins.legendDot, { backgroundColor: item.color }]} />
              <Text style={ins.legendLabel}>{item.label}</Text>
            </View>
            <View style={ins.legendBar}>
              <View
                style={[
                  ins.legendBarFill,
                  { width: `${pct}%`, backgroundColor: item.color },
                ]}
              />
            </View>
            <Text style={ins.legendPct}>{pct}%</Text>
          </View>
        );
      })}
    </View>
  );
}

// Helper — get last N days as {label, date}
function getLastNDays(n) {
  const days = [];
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    days.push({
      date: d,
      label: i === 0 ? "Today" : labels[d.getDay()],
      isToday: i === 0,
    });
  }
  return days;
}

export default function InsightsScreen({ navigation }) {
  const [meals, setMeals] = useState([]);
  const [goals, setGoals] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("week"); // 'week' | 'month'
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
      setMeals(mealsRes.data?.meals ?? []);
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

  const nDays = period === "week" ? 7 : 30;
  const days = getLastNDays(nDays);

  // Build daily calorie data
  const calData = days.map((day) => {
    const dayMeals = meals.filter((m) => {
      const d = new Date(m.date);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === day.date.getTime();
    });
    return {
      label:
        period === "week" ? day.label.slice(0, 3) : String(day.date.getDate()),
      value: dayMeals.reduce((s, m) => s + (m.calories ?? 0), 0),
      isToday: day.isToday,
    };
  });

  // Meal type distribution
  const typeCounts = { breakfast: 0, lunch: 0, dinner: 0, snack: 0 };
  const typeCals = { breakfast: 0, lunch: 0, dinner: 0, snack: 0 };
  meals.forEach((m) => {
    const t = m.mealType;
    if (typeCounts[t] !== undefined) {
      typeCounts[t]++;
      typeCals[t] += m.calories ?? 0;
    }
  });

  // Stats
  const calGoal = goals?.dailyCalories ?? 2000;
  const avgCals =
    calData.filter((d) => d.value > 0).length > 0
      ? Math.round(
          calData.filter((d) => d.value > 0).reduce((s, d) => s + d.value, 0) /
            calData.filter((d) => d.value > 0).length,
        )
      : 0;
  const daysOnGoal = calData.filter(
    (d) => d.value > 0 && d.value <= calGoal * 1.1 && d.value >= calGoal * 0.7,
  ).length;
  const totalCals = calData.reduce((s, d) => s + d.value, 0);

  const todayCals = calData[calData.length - 1]?.value ?? 0;
  const yesterdayCals = calData[calData.length - 2]?.value ?? 0;
  const calTrend = todayCals - yesterdayCals;

  // Protein data
  const protData = days.map((day) => {
    const dayMeals = meals.filter((m) => {
      const d = new Date(m.date);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === day.date.getTime();
    });
    return {
      label:
        period === "week" ? day.label.slice(0, 3) : String(day.date.getDate()),
      value: Math.round(dayMeals.reduce((s, m) => s + (m.protein ?? 0), 0)),
      isToday: day.isToday,
    };
  });

  const mealTypeItems = Object.entries(MEAL_META)
    .map(([key, meta]) => ({
      label: meta.label,
      color: meta.color,
      value: typeCals[key],
    }))
    .filter((i) => i.value > 0);

  return (
    <View style={{ flex: 1, backgroundColor: "#fffefc" }}>
      <SafeAreaView style={s.container}>
        <View style={s.header}>
          <TouchableOpacity
            style={s.backBtn}
            onPress={() => navigation?.goBack?.()}
          >
            <ArrowLeftIcon size={20} color="#4A3728" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>Insights</Text>
            <Text style={s.sub}>Nutrition analytics</Text>
          </View>
          <View style={s.periodToggle}>
            {["week", "month"].map((p) => (
              <TouchableOpacity
                key={p}
                style={[s.periodBtn, period === p && s.periodBtnActive]}
                onPress={() => setPeriod(p)}
              >
                <Text
                  style={[s.periodText, period === p && s.periodTextActive]}
                >
                  {p === "week" ? "7D" : "30D"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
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
            {/* Stat cards */}
            <View style={s.statsRow}>
              {[
                {
                  label: "Avg daily",
                  value: `${avgCals}`,
                  unit: "kcal",
                  color: "#10B981",
                  bg: "#E8F5E9",
                },
                {
                  label: "Days on goal",
                  value: `${daysOnGoal}/${nDays}`,
                  unit: "days",
                  color: "#6366F1",
                  bg: "#EDE9FE",
                },
                {
                  label: "Total logged",
                  value: `${meals.length}`,
                  unit: "meals",
                  color: "#F59E0B",
                  bg: "#FFF8E1",
                },
              ].map((st) => (
                <View
                  key={st.label}
                  style={[s.statCard, { backgroundColor: st.bg }]}
                >
                  <Text style={[s.statVal, { color: st.color }]}>
                    {st.value}
                  </Text>
                  <Text style={s.statUnit}>{st.unit}</Text>
                  <Text style={s.statLbl}>{st.label}</Text>
                </View>
              ))}
            </View>

            {/* Trend pill */}
            {todayCals > 0 && (
              <View
                style={[
                  s.trendPill,
                  { backgroundColor: calTrend <= 0 ? "#E8F5E9" : "#FEECEC" },
                ]}
              >
                {calTrend <= 0 ? (
                  <ArrowTrendingDownIcon size={16} color="#10B981" />
                ) : (
                  <ArrowTrendingUpIcon size={16} color="#EF4444" />
                )}
                <Text
                  style={[
                    s.trendText,
                    { color: calTrend <= 0 ? "#10B981" : "#EF4444" },
                  ]}
                >
                  {calTrend === 0
                    ? "Same as yesterday"
                    : `${Math.abs(calTrend)} kcal ${calTrend > 0 ? "more" : "less"} than yesterday`}
                </Text>
              </View>
            )}

            {/* Calorie chart */}
            <View style={s.chartCard}>
              <View style={s.chartHeader}>
                <Text style={s.chartTitle}>Daily Calories</Text>
                <View style={s.goalLine}>
                  <View style={[s.goalDash, { backgroundColor: "#10B981" }]} />
                  <Text style={s.goalLineText}>Goal: {calGoal}</Text>
                </View>
              </View>
              <BarChart data={calData} color="#10B981" height={120} />
            </View>

            {/* Protein chart */}
            <View style={s.chartCard}>
              <Text style={s.chartTitle}>Daily Protein (g)</Text>
              <BarChart data={protData} color="#6366F1" height={90} />
            </View>

            {/* Meal type breakdown */}
            {mealTypeItems.length > 0 && (
              <View style={s.chartCard}>
                <Text style={s.chartTitle}>Calories by Meal Type</Text>
                <DonutLegend items={mealTypeItems} />
              </View>
            )}

            {/* Frequency table */}
            <View style={s.chartCard}>
              <Text style={s.chartTitle}>Meal Frequency</Text>
              {Object.entries(MEAL_META).map(([key, meta]) => (
                <View key={key} style={ins.freqRow}>
                  <Text style={{ fontSize: 18, marginRight: 10 }}>
                    {meta.emoji}
                  </Text>
                  <Text style={[ins.freqLabel, { color: meta.color }]}>
                    {meta.label}
                  </Text>
                  <View style={ins.freqBarBg}>
                    <View
                      style={[
                        ins.freqBarFill,
                        {
                          backgroundColor: meta.color,
                          width:
                            meals.length > 0
                              ? `${(typeCounts[key] / meals.length) * 100}%`
                              : "0%",
                        },
                      ]}
                    />
                  </View>
                  <Text style={ins.freqCount}>{typeCounts[key]}</Text>
                </View>
              ))}
            </View>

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
  title: { fontSize: 20, fontWeight: "600", color: "#1c1c1e" },
  sub: { fontSize: 11, color: "#8e8e93", marginTop: 1 },
  periodToggle: {
    flexDirection: "row",
    backgroundColor: "#f2f2f7",
    borderRadius: 10,
    padding: 3,
  },
  periodBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  periodBtnActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  periodText: { fontSize: 12, fontWeight: "600", color: "#8e8e93" },
  periodTextActive: { color: "#1c1c1e" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  scroll: { padding: 16 },

  statsRow: { flexDirection: "row", gap: 10, marginBottom: 12 },
  statCard: { flex: 1, borderRadius: 16, padding: 14, alignItems: "center" },
  statVal: { fontSize: 18, fontWeight: "700" },
  statUnit: { fontSize: 9, color: "#8e8e93", marginTop: 1 },
  statLbl: {
    fontSize: 10,
    color: "#8e8e93",
    marginTop: 2,
    textAlign: "center",
  },

  trendPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 12,
  },
  trendText: { fontSize: 12, fontWeight: "500" },

  chartCard: {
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
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  chartTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1c1c1e",
    marginBottom: 14,
  },
  goalLine: { flexDirection: "row", alignItems: "center", gap: 4 },
  goalDash: { width: 12, height: 2, borderRadius: 1 },
  goalLineText: { fontSize: 10, color: "#8e8e93" },
});

const ins = StyleSheet.create({
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { fontSize: 12, color: "#3c3c43", fontWeight: "500" },
  legendBar: {
    flex: 1,
    height: 6,
    backgroundColor: "#f2f2f7",
    borderRadius: 3,
    overflow: "hidden",
  },
  legendBarFill: { height: "100%", borderRadius: 3 },
  legendPct: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1c1c1e",
    width: 32,
    textAlign: "right",
  },

  freqRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 6,
  },
  freqLabel: { fontSize: 12, fontWeight: "600", width: 70 },
  freqBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: "#f2f2f7",
    borderRadius: 3,
    overflow: "hidden",
  },
  freqBarFill: { height: "100%", borderRadius: 3 },
  freqCount: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1c1c1e",
    width: 24,
    textAlign: "right",
  },
});
