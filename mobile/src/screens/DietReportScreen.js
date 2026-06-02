import React, { useState, useEffect, useCallback } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from "react-native";
import ChartCard from "../components/ChartCard";
import ProgressIndicator from "../components/ProgressIndicator";
import { getDietReport } from "../services/reportService";

const MEAL_COLORS = {
  breakfast: "#F59E0B",
  lunch: "#10B981",
  dinner: "#3B82F6",
  snack: "#8B5CF6",
};

export default function DietReportScreen() {
  const [period, setPeriod] = useState("weekly");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setReport(await getDietReport(period));
    } catch {
      setError("Could not load diet report.");
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    load();
  }, [load]);

  const chartData =
    report?.dailyBreakdown?.length > 0
      ? {
          labels: report.dailyBreakdown.map((d) => d._id.slice(5)),
          datasets: [{ data: report.dailyBreakdown.map((d) => d.calories) }],
        }
      : null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.toggle}>
          {["weekly", "monthly"].map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.toggleBtn, period === p && styles.toggleActive]}
              onPress={() => setPeriod(p)}
            >
              <Text
                style={[
                  styles.toggleText,
                  period === p && styles.toggleTextActive,
                ]}
              >
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#10B981"
            style={{ marginTop: 40 }}
          />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <>
            {/* Totals */}
            <View style={styles.totalCard}>
              <Text style={styles.totalCalories}>{report.totals.calories}</Text>
              <Text style={styles.totalLabel}>total kcal</Text>
              <Text style={styles.totalMeals}>
                {report.totals.meals} meals logged
              </Text>
            </View>

            {/* Macros */}
            <Text style={styles.sectionTitle}>Macros</Text>
            <ProgressIndicator
              label="Protein"
              current={report.totals.protein}
              total={Math.max(
                report.totals.protein,
                report.totals.carbs,
                report.totals.fat,
              )}
              color="#10B981"
            />
            <ProgressIndicator
              label="Carbs"
              current={report.totals.carbs}
              total={Math.max(
                report.totals.protein,
                report.totals.carbs,
                report.totals.fat,
              )}
              color="#F59E0B"
            />
            <ProgressIndicator
              label="Fat"
              current={report.totals.fat}
              total={Math.max(
                report.totals.protein,
                report.totals.carbs,
                report.totals.fat,
              )}
              color="#EF4444"
            />

            {/* Daily calorie chart */}
            {chartData && (
              <ChartCard
                title="Calories by day"
                data={chartData}
                type="bar"
                chartColor="rgba(16, 185, 129, 1)"
              />
            )}

            {/* Meal type breakdown */}
            <Text style={styles.sectionTitle}>By meal type</Text>
            {report.mealTypeBreakdown.map((row) => (
              <View key={row._id} style={styles.mealRow}>
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: MEAL_COLORS[row._id] ?? "#6B7280" },
                  ]}
                />
                <Text style={styles.mealType}>{row._id}</Text>
                <Text style={styles.mealCal}>{row.totalCalories} kcal</Text>
                <Text style={styles.mealCount}>{row.count} meals</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F9FAFB" },
  content: { padding: 16, paddingBottom: 40 },
  toggle: {
    flexDirection: "row",
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
    padding: 4,
    marginBottom: 20,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 8,
  },
  toggleActive: {
    backgroundColor: "#FFF",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleText: { color: "#6B7280", fontWeight: "500" },
  toggleTextActive: { color: "#111827", fontWeight: "700" },
  error: { color: "#EF4444", textAlign: "center", marginTop: 40 },
  totalCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  totalCalories: { fontSize: 48, fontWeight: "800", color: "#111827" },
  totalLabel: { fontSize: 14, color: "#6B7280", marginTop: 2 },
  totalMeals: {
    fontSize: 13,
    color: "#10B981",
    fontWeight: "600",
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
    marginTop: 8,
  },
  mealRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  mealType: {
    flex: 1,
    fontSize: 14,
    color: "#374151",
    textTransform: "capitalize",
  },
  mealCal: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111827",
    marginRight: 8,
  },
  mealCount: { fontSize: 12, color: "#6B7280" },
});
