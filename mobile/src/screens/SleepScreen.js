import React, { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ChevronRightIcon,
  MoonIcon,
  BellIcon,
} from "react-native-heroicons/outline";
import Navbar from "../components/Navbar";
import { getSleepSchedule, deleteSleepSchedule } from "../services/authService";

const C = {
  bg: "#F2F2F7",
  card: "#FFFFFF",
  text: "#1C1C1E",
  muted: "#8E8E93",
  accent: "#0A84FF",
  orange: "#FF9F0A",
  green: "#34C759",
  border: "#E5E5EA",
  danger: "#FF3B30",
};

function formatTime(hour) {
  const h = Math.floor(hour);
  const min = hour % 1 === 0.5 ? "30" : "00";
  return `${String(h).padStart(2, "0")}:${min}`;
}

function formatDuration(hours) {
  const h = Math.floor(hours);
  const half = hours % 1 === 0.5;
  if (h === 0) return "30 min";
  return `${h} hr${half ? " 30 min" : ""}`;
}

function ScheduleCard({ schedule, onEdit, onDelete }) {
  const { bedHour, wakeHour, alarm, sleepGoal, activeDays } = schedule;
  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const activeDayNames = activeDays.map((i) => dayLabels[i]).join(", ");
  const sleepDuration =
    wakeHour >= bedHour ? wakeHour - bedHour : 24 - bedHour + wakeHour;

  return (
    <View style={styles.scheduleCard}>
      <Text style={styles.everyDay}>
        {activeDays.length === 7 ? "Every Day" : activeDayNames}
      </Text>

      <View style={styles.timeRow}>
        <View>
          <View style={styles.timeLabel}>
            <MoonIcon size={14} color={C.accent} />
            <Text style={styles.timeLabelText}>BEDTIME</Text>
          </View>
          <Text style={styles.timeValue}>{formatTime(bedHour)}</Text>
        </View>
        <View style={styles.timeDivider} />
        <View>
          <View style={styles.timeLabel}>
            <BellIcon size={14} color={alarm ? C.accent : C.muted} />
            <Text
              style={[
                styles.timeLabelText,
                { color: alarm ? C.accent : C.muted },
              ]}
            >
              WAKE UP – {alarm ? "ALARM ON" : "NO ALARM"}
            </Text>
          </View>
          <Text style={[styles.timeValue, { color: C.muted }]}>
            {formatTime(wakeHour)}
          </Text>
        </View>
      </View>

      <View style={styles.durationRow}>
        <Text style={styles.durationLabel}>Sleep duration</Text>
        <Text style={styles.durationValue}>
          {formatDuration(sleepDuration)}
        </Text>
      </View>

      {sleepDuration < sleepGoal && (
        <Text style={styles.warningText}>
          ⚠️ Does not meet your {formatDuration(sleepGoal)} sleep goal
        </Text>
      )}

      <View style={styles.cardDivider} />

      <View style={styles.cardActions}>
        <TouchableOpacity onPress={onEdit}>
          <Text style={styles.editLink}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete}>
          <Text style={styles.deleteLink}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function SleepScreen({ navigation }) {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadSchedules();
    }, []),
  );

  async function loadSchedules() {
    try {
      setLoading(true);
      const data = await getSleepSchedule();
      setSchedules(data.sleepSchedules ?? []);
    } catch (e) {
      console.log("Error loading sleep schedules:", e);
    } finally {
      setLoading(false);
    }
  }

  function handleDelete(id) {
    Alert.alert(
      "Delete Schedule",
      "Are you sure you want to delete this schedule?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteSleepSchedule(id);
              setSchedules((prev) => prev.filter((s) => s._id !== id));
            } catch (e) {
              Alert.alert(
                "Error",
                "Could not delete schedule. Please try again.",
              );
            }
          },
        },
      ],
    );
  }

  // Use the first schedule's details for "Additional Details"
  const primary = schedules[0];
  const windDown = primary?.windDown ?? 60;
  const sleepGoal = primary?.sleepGoal ?? 7;
  const reminders = primary?.reminders ?? false;

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: C.bg,
        }}
      >
        <ActivityIndicator size="large" color={C.accent} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView style={styles.container}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.topBtn}
          >
            <ChevronRightIcon
              size={22}
              color={C.text}
              style={{ transform: [{ rotate: "180deg" }] }}
            />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Full Schedule</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          <Text style={styles.pageTitle}>Full Schedule</Text>

          {schedules.length === 0 && (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                No schedules yet. Add one below!
              </Text>
            </View>
          )}

          {schedules.map((schedule) => (
            <ScheduleCard
              key={schedule._id}
              schedule={schedule}
              onEdit={() => navigation.navigate("SleepEdit", { schedule })}
              onDelete={() => handleDelete(schedule._id)}
            />
          ))}

          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate("SleepEdit", { schedule: {} })}
          >
            <Text style={styles.addBtnText}>+ Add Schedule</Text>
          </TouchableOpacity>

          {primary && (
            <>
              <Text style={styles.sectionTitle}>Additional Details</Text>
              <View style={styles.detailCard}>
                <View style={[styles.detailRow, styles.detailRowBorder]}>
                  <Text style={styles.detailLabel}>Wind Down</Text>
                  <Text style={styles.detailValue}>{windDown} min</Text>
                </View>
                <View style={[styles.detailRow, styles.detailRowBorder]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.detailLabel}>Sleep Goal</Text>
                    <Text style={styles.detailSub}>
                      Used to suggest bedtime and wake-up alarm.
                    </Text>
                  </View>
                  <Text style={styles.detailValue}>
                    {formatDuration(sleepGoal)}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.detailLabel}>Sleep Reminders</Text>
                    <Text style={styles.detailSub}>
                      {reminders
                        ? `You'll be reminded ${windDown} min before bedtime`
                        : "Reminders are off"}
                    </Text>
                  </View>
                  <Switch
                    value={reminders}
                    disabled
                    trackColor={{ false: C.border, true: C.green }}
                    thumbColor="#fff"
                    ios_backgroundColor={C.border}
                  />
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      <Navbar active="Sleep" navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F2F7" },
  scroll: { paddingBottom: 120 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 0.5,
    borderColor: "#E5E5EA",
  },
  topBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontSize: 16, fontWeight: "600", color: "#1C1C1E" },
  pageTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1C1C1E",
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
  },
  emptyCard: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: "#E5E5EA",
  },
  emptyText: { fontSize: 14, color: "#8E8E93" },
  scheduleCard: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: "#E5E5EA",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  everyDay: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0A84FF",
    marginBottom: 12,
  },
  timeRow: { flexDirection: "row", alignItems: "flex-start", gap: 32 },
  timeLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  timeLabelText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#0A84FF",
    letterSpacing: 0.3,
  },
  timeValue: { fontSize: 32, fontWeight: "300", color: "#1C1C1E" },
  timeDivider: {
    width: 0.5,
    height: 50,
    backgroundColor: "#E5E5EA",
    marginTop: 8,
  },
  durationRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
  },
  durationLabel: { fontSize: 13, color: "#8E8E93" },
  durationValue: { fontSize: 13, fontWeight: "600", color: "#1C1C1E" },
  warningText: { fontSize: 11, color: "#FF9F0A", marginTop: 6 },
  cardDivider: { height: 0.5, backgroundColor: "#E5E5EA", marginVertical: 14 },
  cardActions: { flexDirection: "row", justifyContent: "space-between" },
  editLink: { fontSize: 15, color: "#0A84FF" },
  deleteLink: { fontSize: 15, color: "#FF3B30" },
  addBtn: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginBottom: 28,
    borderWidth: 0.5,
    borderColor: "#E5E5EA",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  addBtnText: { fontSize: 15, color: "#0A84FF" },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1C1C1E",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  detailCard: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 24,
    borderWidth: 0.5,
    borderColor: "#E5E5EA",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  detailRowBorder: { borderBottomWidth: 0.5, borderColor: "#E5E5EA" },
  detailLabel: { fontSize: 15, color: "#1C1C1E", marginBottom: 2 },
  detailSub: {
    fontSize: 11,
    color: "#8E8E93",
    lineHeight: 15,
    marginTop: 3,
    flex: 1,
  },
  detailValue: { fontSize: 15, color: "#0A84FF", flexShrink: 0 },
});
