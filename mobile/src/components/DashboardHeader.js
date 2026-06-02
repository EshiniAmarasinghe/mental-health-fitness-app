import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, SIZES } from "../utils/theme";

const DashboardHeader = ({ username, streak }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.username}>{username}'s Report</Text>
      <View style={styles.streakContainer}>
        <Ionicons name="flame" size={16} color="#F97316" />
        <Text style={styles.streakText}>{streak}-day streak</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIZES.padding,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: COLORS.background,
  },
  username: {
    fontSize: SIZES.h1,
    fontWeight: "bold",
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  streakContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF7ED",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  streakText: {
    color: "#EA580C",
    fontWeight: "600",
    marginLeft: 4,
    fontSize: SIZES.caption,
  },
});

export default DashboardHeader;
