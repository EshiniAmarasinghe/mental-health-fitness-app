import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import {
  UserIcon,
  PencilIcon,
  BellIcon,
  ShieldCheckIcon,
  ArrowRightOnRectangleIcon,
  ChevronRightIcon,
  CakeIcon,
  TrophyIcon,
  HeartIcon,
  StarIcon,
} from "react-native-heroicons/outline";

import { getProfile, logoutUser } from "../services/authService";
import api from "../services/api";
import { moodApi } from "../services/moodApi";

// Helpers

function getInitials(firstName = "", lastName = "") {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

// Static menu config

const menuItems = [
  {
    icon: <TrophyIcon size={20} color="#1c1c1e" />,
    label: "My goals",
    screen: "GoalSetting",
  },
  {
    icon: <BellIcon size={20} color="#1c1c1e" />,
    label: "Notifications",
    screen: "Notifications",
  },
  {
    icon: <StarIcon size={20} color="#1c1c1e" />,
    label: "Feedback",
    screen: "CommunityFeedback",
  },
  {
    icon: <ShieldCheckIcon size={20} color="#1c1c1e" />,
    label: "Privacy & security",
    screen: "Privacy",
  },
];

// Screen

export default function ProfileScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [totalCalories, setTotalCalories] = useState(0);
  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [avgMood, setAvgMood] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, []),
  );

  async function loadAll() {
    try {
      setLoading(true);
      const [profileRes, mealsRes, workoutsRes, moodsRes] = await Promise.all([
        getProfile(),
        api.get("/meals").catch(() => ({ data: { meals: [] } })),
        api.get("/workouts").catch(() => ({ data: [] })),
        moodApi.getMoods().catch(() => []),
      ]);

      setUser(profileRes.user);

      // Total calories — sum of ALL meal calories ever logged
      const meals = mealsRes.data?.meals ?? [];
      const cals = meals.reduce((sum, m) => sum + (m.calories ?? 0), 0);
      setTotalCalories(cals);

      // Total workouts ever logged
      const workouts = Array.isArray(workoutsRes.data) ? workoutsRes.data : [];
      setTotalWorkouts(workouts.length);

      // Avg mood
      const moodScores = {
        Happy: 5,
        Excited: 5,
        Calm: 4,
        Tired: 3,
        Sad: 2,
        Stress: 2,
        Angry: 1,
      };
      const moods = Array.isArray(moodsRes) ? moodsRes : [];
      if (moods.length > 0) {
        const avg =
          moods.reduce((sum, m) => sum + (moodScores[m.moodType] ?? 3), 0) /
          moods.length;
        const label =
          avg >= 4.5
            ? "Great"
            : avg >= 3.5
              ? "Good"
              : avg >= 2.5
                ? "Okay"
                : avg >= 1.5
                  ? "Low"
                  : "Poor";
        setAvgMood(label);
      }
    } catch (err) {
      Alert.alert("Error", "Could not load profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          try {
            await logoutUser();
          } catch (_) {}
          navigation.reset({ index: 0, routes: [{ name: "Login" }] });
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.loadingWrapper}>
        <ActivityIndicator size="large" color="#ff5900" />
      </View>
    );
  }

  const initials = user ? getInitials(user.firstName, user.lastName) : "?";
  const fullName = user ? `${user.firstName} ${user.lastName}` : "";
  const email = user?.email ?? "";

  const stats = [
    {
      icon: <CakeIcon size={18} color="#E65100" />,
      bg: "#FFF3E0",
      value:
        totalCalories >= 10000
          ? `${(totalCalories / 1000).toFixed(1)}k`
          : totalCalories.toLocaleString(),
      label: "Total kcal",
    },
    {
      icon: <TrophyIcon size={18} color="#16A34A" />,
      bg: "#E8F5E9",
      value: String(totalWorkouts),
      label: "Workouts",
    },
    {
      icon: <HeartIcon size={18} color="#B81226" />,
      bg: "#FFF0F0",
      value: avgMood ?? "—",
      label: "Avg mood",
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <SafeAreaView style={styles.container}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <ChevronRightIcon
              size={22}
              color="#1c1c1e"
              style={{ transform: [{ rotate: "180deg" }] }}
            />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Profile</Text>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate("EditProfile", { user })}
          >
            <PencilIcon size={18} color="#B81226" />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Avatar + name */}
          <View style={styles.avatarSection}>
            {user?.profilePhoto ? (
              <Image
                source={{ uri: user.profilePhoto }}
                style={styles.avatarImage}
              />
            ) : (
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            )}
            <Text style={styles.profileName}>{fullName}</Text>
            <Text style={styles.profileEmail}>{email}</Text>
            {user?.bio ? (
              <Text style={styles.profileBio}>{user.bio}</Text>
            ) : null}
          </View>

          {/* Health chips */}
          {(user?.age || user?.weight || user?.height) && (
            <View style={styles.healthChips}>
              {user.age && (
                <View style={styles.chip}>
                  <Text style={styles.chipText}>{user.age} yrs</Text>
                </View>
              )}
              {user.weight && (
                <View style={styles.chip}>
                  <Text style={styles.chipText}>{user.weight} kg</Text>
                </View>
              )}
              {user.height && (
                <View style={styles.chip}>
                  <Text style={styles.chipText}>{user.height} cm</Text>
                </View>
              )}
            </View>
          )}

          {/* Stats row */}
          <View style={styles.statsRow}>
            {stats.map((item, i) => (
              <View key={i} style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: item.bg }]}>
                  {item.icon}
                </View>
                <Text style={styles.statValue}>{item.value}</Text>
                <Text style={styles.statLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          {/* Menu */}
          <Text style={styles.sectionLabel}>Account</Text>
          <View style={styles.menuCard}>
            {menuItems.map((item, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.menuRow,
                  i < menuItems.length - 1 && styles.menuRowBorder,
                ]}
                onPress={() => navigation.navigate(item.screen)}
                activeOpacity={0.7}
              >
                <View style={styles.menuLeft}>
                  <View style={styles.menuIconBox}>{item.icon}</View>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                </View>
                <ChevronRightIcon size={16} color="#ccc" />
              </TouchableOpacity>
            ))}
          </View>

          {/* Logout */}
          <Text style={styles.sectionLabel}>Session</Text>
          <View style={styles.menuCard}>
            <TouchableOpacity
              style={styles.menuRow}
              activeOpacity={0.7}
              onPress={handleLogout}
            >
              <View style={styles.menuLeft}>
                <View
                  style={[styles.menuIconBox, { backgroundColor: "#FFF0F0" }]}
                >
                  <ArrowRightOnRectangleIcon size={20} color="#B81226" />
                </View>
                <Text style={[styles.menuLabel, { color: "#B81226" }]}>
                  Log out
                </Text>
              </View>
              <ChevronRightIcon size={16} color="#ccc" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// Styles

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scroll: { paddingBottom: 40 },
  loadingWrapper: { flex: 1, justifyContent: "center", alignItems: "center" },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderColor: "#e5e5ea",
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontSize: 16, fontWeight: "500", color: "#1c1c1e" },
  editBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarSection: {
    alignItems: "center",
    paddingTop: 32,
    paddingBottom: 16,
  },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#d5d891",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#eacd4c",
  },
  avatarInitials: { fontSize: 30, fontWeight: "600", color: "#fff" },
  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: "#eacd4c",
  },
  profileName: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1c1c1e",
    marginTop: 12,
  },
  profileEmail: { fontSize: 13, color: "#8e8e93", marginTop: 4 },
  profileBio: {
    fontSize: 12,
    color: "#8e8e93",
    marginTop: 8,
    textAlign: "center",
    paddingHorizontal: 32,
    lineHeight: 18,
  },

  healthChips: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
    marginBottom: 4,
  },
  chip: {
    backgroundColor: "#f8eddb",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  chipText: { fontSize: 11, fontWeight: "500", color: "#ff5900" },

  statsRow: {
    flexDirection: "row",
    marginHorizontal: 16,
    gap: 10,
    marginTop: 20,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    padding: 14,
    alignItems: "center",
    gap: 6,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 17, fontWeight: "600", color: "#1c1c1e" },
  statLabel: { fontSize: 10, color: "#8e8e93", textAlign: "center" },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginHorizontal: 16,
    marginBottom: 10,
  },

  menuCard: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    marginBottom: 24,
    overflow: "hidden",
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuRowBorder: { borderBottomWidth: 0.5, borderColor: "#e5e5ea" },
  menuLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#f2f2f7",
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: { fontSize: 14, color: "#1c1c1e" },
});
