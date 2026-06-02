import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { XMarkIcon, CheckIcon } from "react-native-heroicons/outline";
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg";
import {
  updateSleepSchedule,
  deleteSleepSchedule,
} from "../services/authService";

// Colors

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

// Clock helpers

const SIZE = Dimensions.get("window").width - 64;
const RADIUS = SIZE / 2;
const TRACK_R = RADIUS - 30;
const CENTER = RADIUS;

function hourToAngle(hour) {
  return ((hour / 24) * 360 - 90) * (Math.PI / 180);
}

function angleToPoint(angle, r) {
  return {
    x: CENTER + r * Math.cos(angle),
    y: CENTER + r * Math.sin(angle),
  };
}

function buildArc(bedHour, wakeHour) {
  const startAngle = hourToAngle(bedHour);
  const endAngle = hourToAngle(wakeHour);
  const s = angleToPoint(startAngle, TRACK_R);
  const e = angleToPoint(endAngle, TRACK_R);
  let delta = wakeHour - bedHour;
  if (delta < 0) delta += 24;
  const large = delta > 12 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${TRACK_R} ${TRACK_R} 0 ${large} 1 ${e.x} ${e.y}`;
}

// Format helpers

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

function getReminderTime(bedHour, windDown) {
  const r = bedHour - windDown / 60;
  return r < 0 ? r + 24 : r;
}

// Constants

const HOUR_LABELS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

// Screen

export default function SleepEditScreen({ navigation, route }) {
  const existing = route?.params?.schedule ?? {};

  const [activeDays, setActiveDays] = useState(
    existing.activeDays ?? [0, 1, 2, 3, 4, 5, 6],
  );
  const [bedHour, setBedHour] = useState(existing.bedHour ?? 23);
  const [wakeHour, setWakeHour] = useState(existing.wakeHour ?? 6);
  const [alarm, setAlarm] = useState(existing.alarm ?? false);
  const [windDown, setWindDown] = useState(existing.windDown ?? 60);
  const [sleepGoal, setSleepGoal] = useState(existing.sleepGoal ?? 7);
  const [reminders, setReminders] = useState(existing.reminders ?? true);
  const [saving, setSaving] = useState(false);

  function toggleDay(i) {
    setActiveDays((prev) =>
      prev.includes(i) ? prev.filter((d) => d !== i) : [...prev, i],
    );
  }

  function stepBed(dir) {
    setBedHour((h) => (Math.round((h + dir * 0.5 + 24) * 2) / 2) % 24);
  }

  function stepWake(dir) {
    setWakeHour((h) => (Math.round((h + dir * 0.5 + 24) * 2) / 2) % 24);
  }

  const sleepDuration =
    wakeHour >= bedHour ? wakeHour - bedHour : 24 - bedHour + wakeHour;

  const arcPath = buildArc(bedHour, wakeHour);
  const bedPoint = angleToPoint(hourToAngle(bedHour), TRACK_R);
  const wakePoint = angleToPoint(hourToAngle(wakeHour), TRACK_R);
  const moonPoint = angleToPoint(hourToAngle(0), TRACK_R * 0.52);
  const sunPoint = angleToPoint(hourToAngle(12), TRACK_R * 0.52);

  function handleRemindersToggle(val) {
    setReminders(val);
    if (val) {
      const reminderTime = getReminderTime(bedHour, windDown);
      Alert.alert(
        "🌙 Sleep Reminder Set",
        `You'll be reminded to wind down at ${formatTime(reminderTime)}.\n\nThat's ${windDown} minutes before your ${formatTime(bedHour)} bedtime.`,
        [{ text: "Got it" }],
      );
    }
  }

  // Save

  async function handleSave() {
    try {
      setSaving(true);
      await updateSleepSchedule({
        _id: existing._id, // ← undefined for new schedules = creates new
        bedHour,
        wakeHour,
        activeDays,
        alarm,
        windDown,
        sleepGoal,
        reminders,
      });
      Alert.alert(
        "Schedule saved!",
        `Bedtime ${formatTime(bedHour)} → Wake ${formatTime(wakeHour)}`,
        [{ text: "Done", onPress: () => navigation.goBack() }],
      );
    } catch (err) {
      Alert.alert(
        "Error",
        err.response?.data?.message ??
          "Could not save schedule. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  }
  
  function handleDelete() {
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
              if (existing._id) {
                await deleteSleepSchedule(existing._id);
              }
              navigation.goBack();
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

  // Render

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView style={styles.container}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.topBtnCircle}
            onPress={() => navigation.goBack()}
          >
            <XMarkIcon size={18} color={C.text} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Edit Your Schedule</Text>
          <TouchableOpacity
            style={[styles.topBtnCircleBlue, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <CheckIcon size={18} color="#fff" />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Days active */}
          <Text style={styles.sectionTitle}>Days Active</Text>
          <View style={styles.daysCard}>
            <View style={styles.daysRow}>
              {DAYS.map((d, i) => {
                const active = activeDays.includes(i);
                return (
                  <TouchableOpacity
                    key={i}
                    style={[styles.dayBtn, active && styles.dayBtnActive]}
                    onPress={() => toggleDay(i)}
                  >
                    <Text
                      style={[styles.dayText, active && styles.dayTextActive]}
                    >
                      {d}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Bedtime & Wake Up */}
          <Text style={styles.sectionTitle}>Bedtime and Wake Up</Text>
          <View style={styles.clockCard}>
            <View style={styles.clockHeader}>
              <View>
                <View style={styles.timeLabel}>
                  <Text style={[styles.timeLabelText, { color: C.accent }]}>
                    BEDTIME
                  </Text>
                </View>
                <Text style={styles.clockTime}>{formatTime(bedHour)}</Text>
              </View>
              <View style={styles.clockHeaderDivider} />
              <View>
                <View style={styles.timeLabel}>
                  <Text style={[styles.timeLabelText, { color: C.muted }]}>
                    WAKE UP – {alarm ? "ALARM ON" : "NO ALARM"}
                  </Text>
                </View>
                <Text style={[styles.clockTime, { color: C.muted }]}>
                  {formatTime(wakeHour)}
                </Text>
              </View>
            </View>

            <View style={styles.clockWrapper}>
              <Svg width={SIZE} height={SIZE}>
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  r={TRACK_R + 22}
                  fill="#F2F2F7"
                />
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  r={TRACK_R}
                  fill="none"
                  stroke="#E5E5EA"
                  strokeWidth={30}
                />
                <Circle cx={CENTER} cy={CENTER} r={TRACK_R - 18} fill="#fff" />
                <Path
                  d={arcPath}
                  fill="none"
                  stroke={C.orange}
                  strokeWidth={30}
                  strokeLinecap="round"
                />
                {HOUR_LABELS.map((h) => {
                  const angle = hourToAngle(h);
                  const lp = angleToPoint(angle, TRACK_R + 46);
                  return (
                    <SvgText
                      key={h}
                      x={lp.x}
                      y={lp.y + 4}
                      fontSize="12"
                      fill={C.muted}
                      textAnchor="middle"
                    >
                      {h}
                    </SvgText>
                  );
                })}
                <SvgText
                  x={moonPoint.x}
                  y={moonPoint.y + 6}
                  fontSize="22"
                  textAnchor="middle"
                >
                  🌙
                </SvgText>
                <SvgText
                  x={sunPoint.x}
                  y={sunPoint.y + 6}
                  fontSize="22"
                  textAnchor="middle"
                >
                  ☀️
                </SvgText>
                <Circle
                  cx={bedPoint.x}
                  cy={bedPoint.y}
                  r={22}
                  fill={C.orange}
                />
                <SvgText
                  x={bedPoint.x}
                  y={bedPoint.y + 7}
                  fontSize="18"
                  textAnchor="middle"
                >
                  🛏
                </SvgText>
                <Circle
                  cx={wakePoint.x}
                  cy={wakePoint.y}
                  r={22}
                  fill="#FFD580"
                />
                <SvgText
                  x={wakePoint.x}
                  y={wakePoint.y + 7}
                  fontSize="18"
                  textAnchor="middle"
                >
                  ⏰
                </SvgText>
              </Svg>
            </View>

            <Text style={styles.durationText}>
              {formatDuration(sleepDuration)}
            </Text>
            {sleepDuration < sleepGoal && (
              <Text style={styles.warningText}>
                Attention: This schedule does not meet your{" "}
                {formatDuration(sleepGoal)} sleep goal.
              </Text>
            )}

            <View style={styles.stepperRow}>
              <Text style={styles.stepperLabel}>Bedtime</Text>
              <View style={styles.stepper}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => stepBed(-1)}
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.stepValue}>{formatTime(bedHour)}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => stepBed(1)}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.stepperDivider} />

            <View style={styles.stepperRow}>
              <Text style={styles.stepperLabel}>Wake up</Text>
              <View style={styles.stepper}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => stepWake(-1)}
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.stepValue}>{formatTime(wakeHour)}</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => stepWake(1)}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Sleep Goal */}
          <Text style={styles.sectionTitle}>Sleep Goal</Text>
          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Target hours</Text>
              <View style={styles.stepper}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() =>
                    setSleepGoal((g) => Math.max(1, +(g - 0.5).toFixed(1)))
                  }
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.stepValue}>
                  {formatDuration(sleepGoal)}
                </Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() =>
                    setSleepGoal((g) => Math.min(12, +(g + 0.5).toFixed(1)))
                  }
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Wind Down */}
          <Text style={styles.sectionTitle}>Wind Down</Text>
          <View style={styles.detailCard}>
            <View style={styles.detailRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailLabel}>Duration before bed</Text>
                <Text style={styles.detailSub}>
                  Wind down starts at{" "}
                  {formatTime(getReminderTime(bedHour, windDown))}
                </Text>
              </View>
              <View style={styles.stepper}>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setWindDown((w) => Math.max(0, w - 15))}
                >
                  <Text style={styles.stepBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.stepValue}>{windDown} min</Text>
                <TouchableOpacity
                  style={styles.stepBtn}
                  onPress={() => setWindDown((w) => Math.min(120, w + 15))}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Alarm Options */}
          <Text style={styles.sectionTitle}>Alarm Options</Text>
          <View style={styles.detailCard}>
            <View style={[styles.detailRow, styles.detailRowBorder]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailLabel}>Alarm</Text>
                {alarm && (
                  <Text style={styles.detailSub}>
                    Wake up alarm at {formatTime(wakeHour)}
                  </Text>
                )}
              </View>
              <Switch
                value={alarm}
                onValueChange={setAlarm}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor="#fff"
                ios_backgroundColor={C.border}
              />
            </View>
            <View style={styles.detailRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.detailLabel}>Sleep Reminders</Text>
                {reminders && (
                  <Text style={styles.reminderSub}>
                    Reminder at {formatTime(getReminderTime(bedHour, windDown))}{" "}
                    — {windDown} min before bed
                  </Text>
                )}
              </View>
              <Switch
                value={reminders}
                onValueChange={handleRemindersToggle}
                trackColor={{ false: C.border, true: "#FFA500" }}
                thumbColor="#fff"
                ios_backgroundColor={C.border}
              />
            </View>
          </View>

          {/* Save button */}
          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
            onPress={handleSave}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>SAVE SCHEDULE</Text>
            )}
          </TouchableOpacity>

          {/* Delete */}
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteBtnText}>Delete Schedule</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2F2F7" },
  scroll: { paddingBottom: 40 },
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
  topBtnCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E5E5EA",
    alignItems: "center",
    justifyContent: "center",
  },
  topBtnCircleBlue: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#0A84FF",
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontSize: 16, fontWeight: "600", color: "#1C1C1E" },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1C1C1E",
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  daysCard: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 0.5,
    borderColor: "#E5E5EA",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  daysRow: { flexDirection: "row", justifyContent: "space-between" },
  dayBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E5E5EA",
    alignItems: "center",
    justifyContent: "center",
  },
  dayBtnActive: { backgroundColor: "#0A84FF" },
  dayText: { fontSize: 14, fontWeight: "600", color: "#8E8E93" },
  dayTextActive: { color: "#fff" },
  clockCard: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#E5E5EA",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  clockHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    width: "100%",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  clockHeaderDivider: {
    width: 0.5,
    height: 54,
    backgroundColor: "#E5E5EA",
    marginTop: 4,
  },
  timeLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  timeLabelText: { fontSize: 11, fontWeight: "600", letterSpacing: 0.3 },
  iconEmoji: { fontSize: 12 },
  clockTime: { fontSize: 32, fontWeight: "300", color: "#1C1C1E" },
  clockWrapper: { marginVertical: 8 },
  durationText: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1C1C1E",
    marginTop: 12,
  },
  warningText: {
    fontSize: 12,
    color: "#FF9F0A",
    marginTop: 6,
    textAlign: "center",
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 4,
    marginTop: 16,
  },
  stepperDivider: {
    height: 0.5,
    backgroundColor: "#E5E5EA",
    width: "100%",
    marginTop: 16,
  },
  stepperLabel: { fontSize: 14, color: "#1C1C1E" },
  stepper: { flexDirection: "row", alignItems: "center", gap: 16 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#E5E5EA",
    alignItems: "center",
    justifyContent: "center",
  },
  stepBtnText: { fontSize: 20, color: "#1C1C1E", lineHeight: 24 },
  stepValue: {
    fontSize: 15,
    fontWeight: "500",
    color: "#1C1C1E",
    minWidth: 64,
    textAlign: "center",
  },
  detailCard: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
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
  detailSub: { fontSize: 11, color: "#8E8E93", marginTop: 2 },
  reminderSub: { fontSize: 11, color: "#FFA500", marginTop: 2, lineHeight: 16 },
  saveBtn: {
    marginHorizontal: 16,
    marginTop: 24,
    backgroundColor: "#0A84FF",
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#0A84FF",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 1.5,
  },
  deleteBtn: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#E5E5EA",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginBottom: 8,
  },
  deleteBtnText: { fontSize: 15, color: "#FF3B30" },
});
