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
import { getWorkoutReport } from "../services/reportService";

export default function WorkoutReportScreen() {
  const [period, setPeriod] = useState("weekly");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setReport(await getWorkoutReport(period));
    } catch {
      setError("Could not load workout report.");
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    load();
  }, [load]);

  // Build chart data from daily breakdown
  const chartData =
    report?.dailyBreakdown?.length > 0
      ? {
          labels: report.dailyBreakdown.map((d) => d._id.slice(5)), // "MM-DD"
          datasets: [{ data: report.dailyBreakdown.map((d) => d.duration) }],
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
            color="#F97316"
            style={{ marginTop: 40 }}
          />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <>
            <View style={styles.statsGrid}>
              {[
                { label: "Workouts", value: report.totalWorkouts },
                { label: "Total min", value: report.totalDuration },
                { label: "Cal burned", value: report.totalCalories },
                {
                  label: "Exercises",
                  value: report.uniqueExercises?.length ?? 0,
                },
              ].map((s) => (
                <View key={s.label} style={styles.statCard}>
                  <Text style={styles.statValue}>{s.value}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>

            {chartData && (
              <ChartCard
                title="Duration by day (min)"
                data={chartData}
                type="bar"
                chartColor="rgba(249, 115, 22, 1)"
              />
            )}

            {report.uniqueExercises?.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Exercises this period</Text>
                {report.uniqueExercises.map((ex) => (
                  <View key={ex} style={styles.exerciseRow}>
                    <Text style={styles.exerciseName}>• {ex}</Text>
                  </View>
                ))}
              </>
            )}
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
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  statCard: {
    width: "48%",
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  statValue: { fontSize: 28, fontWeight: "700", color: "#111827" },
  statLabel: { fontSize: 12, color: "#6B7280", marginTop: 4 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 10,
    marginTop: 8,
  },
  exerciseRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  exerciseName: { fontSize: 14, color: "#374151" },
});
