import React, {
  useEffect,
  useState,
  useCallback,
  useLayoutEffect,
} from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DashboardHeader from "../components/DashboardHeader";
import SummaryCard from "../components/SummaryCard";
import { getDashboardSummary } from "../services/reportService";
import { getStoredUser } from "../services/authService";

const COLORS = {
  background: "#F9FAFB",
  white: "#FFFFFF",
  textPrimary: "#111827",
  textSecondary: "#6B7280",
  border: "#E5E7EB",
  primary: "#10B981",
  mood: { light: "#FDF4FF", icon: "#A855F7", text: "#7C3AED" },
  workout: { light: "#FFF7ED", icon: "#F97316", text: "#EA580C" },
  diet: { light: "#F0FDF4", icon: "#22C55E", text: "#16A34A" },
};

export default function DashboardScreen({ navigation }) {
  const [summary, setSummary] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // ── Back button in the native header ──────────────────────────────────────
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      headerStyle: { backgroundColor: COLORS.background },
      headerShadowVisible: false,
      title: "Reports",
      headerTitleStyle: { color: COLORS.textPrimary, fontWeight: "600" },
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [data, storedUser] = await Promise.all([
        getDashboardSummary(),
        getStoredUser(),
      ]);
      setSummary(data);
      setUser(storedUser);
    } catch (e) {
      setError("Failed to load dashboard. Pull down to retry.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load();
            }}
            tintColor={COLORS.primary}
          />
        }
      >
        <DashboardHeader username={user?.firstName ?? "there"} streak={0} />

        {error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <View style={styles.content}>
            <Text style={styles.sectionTitle}>This Week</Text>

            <View style={styles.grid}>
              <SummaryCard
                title="Mood Logs"
                value={summary?.mood?.logs ?? 0}
                subtitle={`Feeling ${summary?.mood?.dominantMood ?? "—"}`}
                type="mood"
                iconName="happy-outline"
              />
              <SummaryCard
                title="Workouts"
                value={summary?.workout?.totalWorkouts ?? 0}
                subtitle={`${summary?.workout?.totalDuration ?? 0} min total`}
                type="workout"
                iconName="flash-outline"
              />
              <SummaryCard
                title="Calories In"
                value={summary?.diet?.totalCalories ?? 0}
                subtitle={`${summary?.diet?.totalMeals ?? 0} meals logged`}
                type="diet"
                iconName="fast-food-outline"
              />
              <SummaryCard
                title="Cal Burned"
                value={summary?.workout?.totalCalories ?? 0}
                subtitle="from workouts"
                type="workout"
                iconName="flame-outline"
              />
            </View>

            {/* Macros */}
            <View style={styles.macroRow}>
              {[
                {
                  label: "Protein",
                  value: summary?.diet?.totalProtein ?? 0,
                  unit: "g",
                },
                {
                  label: "Carbs",
                  value: summary?.diet?.totalCarbs ?? 0,
                  unit: "g",
                },
                {
                  label: "Fat",
                  value: summary?.diet?.totalFat ?? 0,
                  unit: "g",
                },
              ].map((m) => (
                <View key={m.label} style={styles.macroCard}>
                  <Text style={styles.macroValue}>
                    {m.value}
                    {m.unit}
                  </Text>
                  <Text style={styles.macroLabel}>{m.label}</Text>
                </View>
              ))}
            </View>

            {/* Full report links */}
            <Text style={styles.sectionTitle}>Full Reports</Text>
            {[
              {
                label: "Mood Report",
                screen: "MoodReport",
                color: COLORS.mood.text,
              },
              {
                label: "Workout Report",
                screen: "WorkoutReport",
                color: COLORS.workout.text,
              },
              {
                label: "Diet Report",
                screen: "DietReport",
                color: COLORS.diet.text,
              },
            ].map((item) => (
              <TouchableOpacity
                key={item.screen}
                style={[styles.navCard, { borderLeftColor: item.color }]}
                onPress={() => navigation.navigate(item.screen)}
                activeOpacity={0.7}
              >
                <Text style={[styles.navLabel, { color: item.color }]}>
                  {item.label} →
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  content: { paddingHorizontal: 16, paddingBottom: 40 },
  error: { margin: 24, color: "#EF4444", textAlign: "center" },
  backBtn: { marginLeft: 4, padding: 4 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 12,
    marginTop: 8,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  macroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  macroCard: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  macroValue: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary },
  macroLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  navCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  navLabel: { fontSize: 15, fontWeight: "600" },
});
