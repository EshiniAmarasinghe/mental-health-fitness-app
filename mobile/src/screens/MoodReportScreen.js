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
import { getMoodReport } from "../services/reportService";

const MOOD_COLORS = {
  Happy: "#F59E0B",
  Excited: "#8B5CF6",
  Calm: "#10B981",
  Tired: "#6B7280",
  Sad: "#3B82F6",
  Stress: "#EF4444",
  Angry: "#DC2626",
};

export default function MoodReportScreen() {
  const [period, setPeriod] = useState("weekly");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setReport(await getMoodReport(period));
    } catch {
      setError("Could not load mood report.");
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    load();
  }, [load]);

  const chartData = report?.chartData
    ? {
        labels: report.chartData.labels,
        datasets: [{ data: report.chartData.data }],
      }
    : null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Period toggle */}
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
            color="#A855F7"
            style={{ marginTop: 40 }}
          />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <>
            {/* Dominant mood badge */}
            <View style={styles.dominantRow}>
              <Text style={styles.dominantLabel}>Dominant mood</Text>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor:
                      MOOD_COLORS[report.dominantMood] ?? "#6B7280",
                  },
                ]}
              >
                <Text style={styles.badgeText}>
                  {report.dominantMood ?? "—"}
                </Text>
              </View>
            </View>

            {/* Stats row */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{report.averageMoodScore}</Text>
                <Text style={styles.statLabel}>Avg score (0-5)</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{report.totalLogs}</Text>
                <Text style={styles.statLabel}>Check-ins</Text>
              </View>
            </View>

            {/* Chart */}
            {chartData && (
              <ChartCard
                title="Mood score by day"
                data={chartData}
                type="line"
                chartColor="rgba(168, 85, 247, 1)"
              />
            )}

            {/* Breakdown bars */}
            <Text style={styles.sectionTitle}>Breakdown</Text>
            {Object.entries(report.moodBreakdown ?? {})
              .sort((a, b) => b[1] - a[1])
              .map(([mood, count]) => (
                <View key={mood} style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel}>{mood}</Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width:
                            report.totalLogs > 0
                              ? `${(count / report.totalLogs) * 100}%`
                              : "0%",
                          backgroundColor: MOOD_COLORS[mood] ?? "#6B7280",
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.breakdownCount}>{count}</Text>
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
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleText: { color: "#6B7280", fontWeight: "500" },
  toggleTextActive: { color: "#111827", fontWeight: "700" },
  error: { color: "#EF4444", textAlign: "center", marginTop: 40 },
  dominantRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  dominantLabel: { fontSize: 15, color: "#374151", fontWeight: "500" },
  badge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  badgeText: { color: "#FFF", fontWeight: "700", fontSize: 13 },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  statCard: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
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
    marginBottom: 12,
    marginTop: 8,
  },
  breakdownRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  breakdownLabel: { width: 60, fontSize: 13, color: "#374151" },
  barTrack: {
    flex: 1,
    height: 10,
    backgroundColor: "#E5E7EB",
    borderRadius: 5,
    overflow: "hidden",
    marginHorizontal: 8,
  },
  barFill: { height: "100%", borderRadius: 5 },
  breakdownCount: {
    width: 24,
    fontSize: 13,
    color: "#6B7280",
    textAlign: "right",
  },
});
