import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  FaceSmileIcon,
  BoltIcon,
  MoonIcon,
  FireIcon,
  TrophyIcon,
  ChartBarIcon,
  SparklesIcon,
  CakeIcon,
} from "react-native-heroicons/outline";
import { Image } from "react-native";
import Navbar from "../components/Navbar";
import { useFocusEffect } from "@react-navigation/native";
import {
  getStoredUser,
  getSleepSchedule,
  getGoals,
} from "../services/authService";
import { FeedbackModal, useFeedbackTimer } from "../components/FeedbackModal";
import api from "../services/api";
import { moodApi } from "../services/moodApi";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning,";
  if (h < 17) return "Good afternoon,";
  return "Good evening,";
}

function getInitials(firstName = "", lastName = "") {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

function calcSleepDuration(bedHour, wakeHour) {
  if (bedHour == null || wakeHour == null) return null;
  return wakeHour >= bedHour ? wakeHour - bedHour : 24 - bedHour + wakeHour;
}

function fmtSleep(hours) {
  if (hours == null) return "—";
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return m ? `${h}h ${m}m` : `${h} hrs`;
}

function countThisWeek(items = [], dateField = "date") {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = (day + 6) % 7;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - diffToMon);

  return items.filter((item) => {
    const raw = item[dateField];
    const d = raw?.includes("T") ? new Date(raw) : new Date(raw + "T00:00:00");
    return d >= monday && d <= now;
  }).length;
}

const quickCards = [
  {
    icon: <FaceSmileIcon size={22} color="#7C3AED" />,
    bg: "#EDE7F6",
    title: "Log mood",
    sub: "How are you feeling?",
    screen: "MoodTracker",
  },
  {
    icon: <TrophyIcon size={22} color="#16A34A" />,
    bg: "#E8F5E9",
    title: "Log workout",
    sub: "Add exercise",
    screen: "Workout",
  },
  {
    icon: <CakeIcon size={22} color="#2563EB" />,
    bg: "#E3F2FD",
    title: "Log meal",
    sub: "Track nutrition",
    screen: "Diet",
  },
  {
    icon: <ChartBarIcon size={22} color="#D97706" />,
    bg: "#FFF8E1",
    title: "View report",
    sub: "Weekly summary",
    screen: "Reports",
  },
];

// Screen

export default function HomeScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [sleepSchedule, setSleepSchedule] = useState(null);
  const [goals, setGoals] = useState(null);
  const [latestMood, setLatestMood] = useState(null);
  const [allMoods, setAllMoods] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [todayCalories, setTodayCalories] = useState(0);
  const [loading, setLoading] = useState(true);

  const {
    show: showFeedback,
    setShow: setShowFeedback,
    markSubmitted,
  } = useFeedbackTimer(true);

  const lastScrollY = useRef(0);
  const navbarY = useRef(new Animated.Value(120)).current;
  const isNavbarShown = useRef(false);

  useFocusEffect(
    useCallback(() => {
      fetchAll();
    }, []),
  );

  async function fetchAll() {
    try {
      setLoading(true);
      const [storedUser, sleepRes, goalsRes, moodRes, workoutRes, mealsRes] =
        await Promise.all([
          getStoredUser(),
          getSleepSchedule().catch(() => ({ sleepSchedules: [] })),
          getGoals().catch(() => ({ goals: null })),
          moodApi.getMoods().catch(() => []),
          api.get("/workouts").catch(() => ({ data: [] })),
          api.get("/meals").catch(() => ({ data: { meals: [] } })),
        ]);

      if (storedUser) setUser(storedUser);
      setSleepSchedule(sleepRes?.sleepSchedules?.[0] ?? null);
      setGoals(goalsRes?.goals ?? null);

      const moods = Array.isArray(moodRes) ? moodRes : [];
      setAllMoods(moods);
      setLatestMood(moods[0] ?? null);

      setWorkouts(Array.isArray(workoutRes.data) ? workoutRes.data : []);

      const todayStr = new Date().toDateString();
      const todayMeals = (mealsRes.data?.meals ?? []).filter(
        (m) => new Date(m.date).toDateString() === todayStr,
      );
      setTodayCalories(
        todayMeals.reduce((sum, m) => sum + (m.calories ?? 0), 0),
      );
    } finally {
      setLoading(false);
    }
  }

  // Navbar scroll logic

  function showNavbar() {
    if (!isNavbarShown.current) {
      isNavbarShown.current = true;
      Animated.spring(navbarY, {
        toValue: 0,
        useNativeDriver: true,
        friction: 8,
        tension: 100,
      }).start();
    }
  }

  function hideNavbar() {
    if (isNavbarShown.current) {
      isNavbarShown.current = false;
      Animated.spring(navbarY, {
        toValue: 120,
        useNativeDriver: true,
        friction: 8,
        tension: 100,
      }).start();
    }
  }

  function handleScroll(event) {
    const currentY = event.nativeEvent.contentOffset.y;
    const diff = currentY - lastScrollY.current;
    if (currentY <= 10) hideNavbar();
    else if (diff > 6) showNavbar();
    else if (diff < -6) hideNavbar();
    lastScrollY.current = currentY;
  }

  // Derived values

  const firstName = user?.firstName ?? "there";
  const initials = user ? getInitials(user.firstName, user.lastName) : "?";
  const greeting = getGreeting();

  const sleepDuration = calcSleepDuration(
    sleepSchedule?.bedHour,
    sleepSchedule?.wakeHour,
  );
  const sleepGoal = sleepSchedule?.sleepGoal ?? 7;
  const sleepMet = sleepDuration != null && sleepDuration >= sleepGoal;
  const sleepDelta =
    sleepDuration != null
      ? sleepMet
        ? "↑ Goal met"
        : `Goal: ${sleepGoal} hrs`
      : "No schedule set";
  const sleepDeltaColor = sleepMet ? "#16A34A" : "#FF9500";

  const calorieGoal = goals?.dailyCalories ?? null;
  const calorieTarget = calorieGoal
    ? `Goal: ${calorieGoal.toLocaleString()} kcal`
    : "No goal set";

  // Weekly Goals — real data
  const workoutGoalRaw = goals?.workoutFrequency ?? "";
  const workoutGoalNum = parseInt(workoutGoalRaw) || 5;
  const workoutsThisWeek = countThisWeek(workouts, "date");
  const workoutPct = Math.min(workoutsThisWeek / workoutGoalNum, 1);

  const moodCheckIn = goals?.moodCheckIn ?? "Daily";
  const moodGoalMap = { Daily: 7, "Every 2 days": 3, Weekly: 1 };
  const moodGoalNum = moodGoalMap[moodCheckIn] ?? 7;
  const moodsThisWeek = countThisWeek(allMoods, "date");
  const moodPct = Math.min(moodsThisWeek / moodGoalNum, 1);

  const [calorieDaysThisWeek, setCalorieDaysThisWeek] = useState(0);
  const caloriePct = Math.min(calorieDaysThisWeek / 7, 1);

  useFocusEffect(
    useCallback(() => {
      api
        .get("/reports/diet", { params: { period: "weekly" } })
        .then((res) => {
          const days = res.data?.report?.dailyBreakdown?.length ?? 0;
          setCalorieDaysThisWeek(days);
        })
        .catch(() => setCalorieDaysThisWeek(0));
    }, []),
  );

  const overallPct = Math.round(
    ((workoutPct + moodPct + caloriePct) / 3) * 100,
  );

  const progressData = [
    {
      label: "Workouts",
      value: `${workoutsThisWeek} / ${workoutGoalNum}`,
      pct: workoutPct,
      color: "#34C759",
    },
    {
      label: "Mood logs",
      value: `${moodsThisWeek} / ${moodGoalNum}`,
      pct: moodPct,
      color: "#007AFF",
    },
    {
      label: "Calorie goal",
      value: `${calorieDaysThisWeek} / 7 days`,
      pct: caloriePct,
      color: "#FF9500",
    },
  ];

  // Stat cards
  const latestWorkout = workouts[0] ?? null;
  const workoutStatValue = latestWorkout
    ? `${latestWorkout.duration} min`
    : "—";
  const workoutStatDelta = latestWorkout
    ? `${latestWorkout.exerciseName}`
    : "No session yet";

  const statCards = [
    {
      icon: <FaceSmileIcon size={22} color="#7C3AED" />,
      bg: "#EDE7F6",
      value: latestMood?.moodType ?? "—",
      label: "Mood today",
      delta: latestMood
        ? new Date(latestMood.date).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          })
        : "No entry yet",
      deltaColor: "#7C3AED",
    },
    {
      icon: <BoltIcon size={22} color="#16A34A" />,
      bg: "#E8F5E9",
      value: workoutStatValue,
      label: "Last workout",
      delta: workoutStatDelta,
      deltaColor: "#16A34A",
    },
    {
      icon: <CakeIcon size={22} color="#2563EB" />,
      bg: "#E3F2FD",
      value: todayCalories > 0 ? todayCalories.toLocaleString() : "—",
      label: "Calories today",
      delta: calorieTarget,
      deltaColor:
        calorieGoal && todayCalories > calorieGoal ? "#EF4444" : "#FF9500",
    },
    {
      icon: <MoonIcon size={22} color="#D97706" />,
      bg: "#FFF3E0",
      value: sleepDuration != null ? fmtSleep(sleepDuration) : "—",
      label: "Sleep",
      delta: sleepDelta,
      deltaColor: sleepDeltaColor,
    },
  ];

  // Render

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.greeting}>{greeting}</Text>
              <Text style={styles.username}>{firstName}</Text>
              <View style={styles.streakPill}>
                <FireIcon size={12} color="#ff5900" />
                <Text style={styles.streakText}>7-day streak</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.profileBtn}
              onPress={() => navigation.navigate("Profile")}
              activeOpacity={0.8}
            >
              {user?.profilePhoto ? (
                <Image
                  source={{ uri: user.profilePhoto }}
                  style={styles.profileAvatarImage}
                />
              ) : (
                <View style={styles.profileAvatar}>
                  <Text style={styles.profileInitials}>{initials}</Text>
                </View>
              )}
              <View style={styles.profileOnline} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {/* Hero banner */}
          <TouchableOpacity
            style={styles.heroBannerWrapper}
            activeOpacity={0.9}
            onPress={() => navigation.navigate("Workout")}
          >
            <Image
              source={{
                uri: "https://res.cloudinary.com/dzztfnded/image/upload/v1777200282/Fitness_Home_Screen_q2j8ma.webp",
              }}
              style={styles.heroBanner}
              resizeMode="cover"
            />
            <View style={styles.heroBannerOverlay}>
              <View style={styles.heroBannerTextWrapper}>
                <Text style={styles.heroBannerTitle}>
                  Start today's workout
                </Text>
                <Text style={styles.heroBannerSub}>
                  Tap to log your session
                </Text>
              </View>
              <View style={styles.heroBannerBtn}>
                <Text style={styles.heroBannerBtnText}>Go</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Stats */}
          <Text style={styles.sectionLabel}>Today's overview</Text>
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#ff5900" />
            </View>
          ) : (
            <View style={styles.statsGrid}>
              {statCards.map((item, i) => (
                <View key={i} style={styles.statCard}>
                  <View style={[styles.iconBox, { backgroundColor: item.bg }]}>
                    {item.icon}
                  </View>
                  <Text style={styles.statValue}>{item.value}</Text>
                  <Text style={styles.statLabel}>{item.label}</Text>
                  <Text style={[styles.statDelta, { color: item.deltaColor }]}>
                    {item.delta}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Sleep summary banner */}
          {sleepSchedule && !loading && (
            <TouchableOpacity
              style={styles.sleepBanner}
              activeOpacity={0.85}
              onPress={() => navigation.navigate("Sleep")}
            >
              <View style={styles.sleepBannerLeft}>
                <MoonIcon size={20} color="#D97706" />
                <View style={{ marginLeft: 12 }}>
                  <Text style={styles.sleepBannerTitle}>
                    Tonight's schedule
                  </Text>
                  <Text style={styles.sleepBannerSub}>
                    Bed{" "}
                    {String(Math.floor(sleepSchedule.bedHour)).padStart(2, "0")}
                    :{sleepSchedule.bedHour % 1 === 0.5 ? "30" : "00"} → Wake{" "}
                    {String(Math.floor(sleepSchedule.wakeHour)).padStart(
                      2,
                      "0",
                    )}
                    :{sleepSchedule.wakeHour % 1 === 0.5 ? "30" : "00"}
                  </Text>
                </View>
              </View>
              <View style={{ alignItems: "flex-end", gap: 4 }}>
                <View
                  style={[
                    styles.sleepBadge,
                    sleepMet && { backgroundColor: "#E8F5E9" },
                  ]}
                >
                  <Text
                    style={[
                      styles.sleepBadgeText,
                      sleepMet && { color: "#16A34A" },
                    ]}
                  >
                    {fmtSleep(sleepDuration)}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 10,
                    color: sleepMet ? "#16A34A" : "#FF9500",
                  }}
                >
                  Goal: {fmtSleep(sleepGoal)} {sleepMet ? "✓" : "↓"}
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Quick log */}
          <Text style={styles.sectionLabel}>Quick log</Text>
          <View style={styles.quickGrid}>
            {quickCards.map((item, i) => (
              <TouchableOpacity
                key={i}
                style={styles.quickCard}
                onPress={() => navigation.navigate(item.screen)}
              >
                <View style={[styles.iconBox, { backgroundColor: item.bg }]}>
                  {item.icon}
                </View>
                <View>
                  <Text style={styles.quickTitle}>{item.title}</Text>
                  <Text style={styles.quickSub}>{item.sub}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Weekly Goals — real data */}
          <Text style={styles.sectionLabel}>Weekly goals</Text>
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color="#ff5900" />
            </View>
          ) : (
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressTitle}>This week</Text>
                <Text style={styles.progressPct}>{overallPct}%</Text>
              </View>
              {progressData.map((item, i) => (
                <View key={i} style={styles.progressRow}>
                  <View style={styles.progressMeta}>
                    <Text style={styles.progressName}>{item.label}</Text>
                    <Text style={styles.progressVal}>{item.value}</Text>
                  </View>
                  <View style={styles.barBg}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.round(item.pct * 100)}%`,
                          backgroundColor: item.color,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Daily tip */}
          <Text style={styles.sectionLabel}>Daily tip</Text>
          <View style={styles.tipCard}>
            <View style={[styles.iconBox, { backgroundColor: "#FFF3E0" }]}>
              <SparklesIcon size={22} color="#D97706" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.tipTitle}>Stay hydrated</Text>
              <Text style={styles.tipBody}>
                Drinking water before meals can reduce calorie intake and
                improve focus throughout the day.
              </Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>

      <Animated.View
        style={[styles.navbarWrapper, { transform: [{ translateY: navbarY }] }]}
      >
        <Navbar active="Home" navigation={navigation} />
      </Animated.View>

      <FeedbackModal
        visible={showFeedback}
        onClose={() => setShowFeedback(false)}
        onSubmit={async (data) => {
          await api.post("/feedback", {
            rating: data.rating,
            category: data.category,
            message: data.message,
            name: data.name,
          });
          await markSubmitted();
        }}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fffefc" },

  header: {
    padding: 20,
    paddingBottom: 16,
    borderBottomWidth: 0.5,
    borderColor: "#efeffa",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  profileBtn: { position: "relative", marginTop: 4 },
  profileAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#d5d891",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#eacd4c",
  },
  profileAvatarImage: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: "#eacd4c",
  },
  profileInitials: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
    letterSpacing: 0.5,
  },
  profileOnline: {
    position: "absolute",
    bottom: 1,
    right: 1,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: "#34C759",
    borderWidth: 2,
    borderColor: "#fff",
  },

  greeting: { fontSize: 12, color: "#8e8e93" },
  username: {
    fontSize: 22,
    fontWeight: "500",
    color: "#1c1c1e",
    marginBottom: 6,
  },

  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: "#f8eddb",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  streakText: { fontSize: 11, fontWeight: "500", color: "#ff5900" },

  scroll: { paddingBottom: 80 },
  loadingRow: { height: 120, alignItems: "center", justifyContent: "center" },

  heroBannerWrapper: {
    marginHorizontal: 16,
    marginTop: 16,
    height: 180,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#f2f2f7",
  },
  heroBanner: { width: "100%", height: "100%", position: "absolute" },
  heroBannerOverlay: {
    flex: 1,
    height: 180,
    backgroundColor: "rgba(0,0,0,0.28)",
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  heroBannerTextWrapper: { flex: 1 },
  heroBannerTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#fff",
    marginBottom: 3,
  },
  heroBannerSub: { fontSize: 11, color: "rgba(255,255,255,0.84)" },
  heroBannerBtn: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    marginLeft: 12,
  },
  heroBannerBtnText: { fontSize: 13, fontWeight: "500", color: "#1c1c1e" },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 10,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 10,
  },
  statCard: {
    width: "47%",
    backgroundColor: "#fdfaf7",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    padding: 14,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statValue: { fontSize: 18, fontWeight: "500", color: "#1c1c1e" },
  statLabel: { fontSize: 11, color: "#8e8e93", marginTop: 2 },
  statDelta: { fontSize: 10, marginTop: 4 },

  sleepBanner: {
    marginHorizontal: 16,
    marginTop: 10,
    backgroundColor: "#FFF8E7",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
  },
  sleepBannerLeft: { flexDirection: "row", alignItems: "center" },
  sleepBannerTitle: { fontSize: 13, fontWeight: "600", color: "#1c1c1e" },
  sleepBannerSub: { fontSize: 11, color: "#8e8e93", marginTop: 2 },
  sleepBadge: {
    backgroundColor: "#FFF3E0",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  sleepBadgeText: { fontSize: 13, fontWeight: "600", color: "#D97706" },

  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    gap: 10,
  },
  quickCard: {
    width: "47%",
    backgroundColor: "#fdfaf7",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  quickTitle: { fontSize: 12, fontWeight: "500", color: "#1c1c1e" },
  quickSub: { fontSize: 10, color: "#8e8e93", marginTop: 2 },

  progressCard: {
    marginHorizontal: 16,
    backgroundColor: "#fdfaf7",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    padding: 16,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  progressTitle: { fontSize: 13, fontWeight: "500", color: "#1c1c1e" },
  progressPct: { fontSize: 13, fontWeight: "500", color: "#007AFF" },
  progressRow: { marginBottom: 12 },
  progressMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressName: { fontSize: 11, color: "#3c3c43" },
  progressVal: { fontSize: 11, color: "#8e8e93" },
  barBg: {
    height: 6,
    backgroundColor: "#f2f2f7",
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: { height: "100%", borderRadius: 3 },

  tipCard: {
    marginHorizontal: 16,
    backgroundColor: "rgb(248,236,236)",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    padding: 14,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  tipTitle: {
    fontSize: 12,
    fontWeight: "500",
    color: "#1c1c1e",
    marginBottom: 4,
  },
  tipBody: { fontSize: 11, color: "#8e8e93", lineHeight: 16 },

  navbarWrapper: { position: "absolute", bottom: 0, left: 0, right: 0 },
});
