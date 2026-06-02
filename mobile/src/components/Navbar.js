import React, { useRef, useEffect } from "react";
import { View, TouchableOpacity, StyleSheet, Animated } from "react-native";
import { BlurView } from "expo-blur";

import {
  HomeIcon,
  FaceSmileIcon as FaceSmileSolid,
  BoltIcon as BoltSolid,
  CakeIcon as CakeSolid,
  ChartBarIcon as ChartBarSolid,
  MoonIcon as MoonSolid,
} from "react-native-heroicons/solid";

import {
  HomeIcon as HomeOutline,
  FaceSmileIcon,
  BoltIcon,
  CakeIcon,
  ChartBarIcon,
  MoonIcon,
} from "react-native-heroicons/outline";

// Constants

const TAB_WIDTH = 52; // slightly reduced to fit 6 tabs
const TAB_HEIGHT = 45;
const PILL_HEIGHT = 50;
const LEFT_PAD = 14; // slightly reduced for 6 tabs

const tabItems = [
  { label: "Home", screen: "Home", solid: HomeIcon, outline: HomeOutline },
  {
    label: "Mood",
    screen: "MoodTracker",
    solid: FaceSmileSolid,
    outline: FaceSmileIcon,
  },
  { label: "Workout", screen: "Workout", solid: BoltSolid, outline: BoltIcon },
  { label: "Diet", screen: "Diet", solid: CakeSolid, outline: CakeIcon },
  {
    label: "Reports",
    screen: "Reports",
    solid: ChartBarSolid,
    outline: ChartBarIcon,
  },
  { label: "Sleep", screen: "Sleep", solid: MoonSolid, outline: MoonIcon },
];

// Component

export default function Navbar({ active, navigation }) {
  const activeIndex = tabItems.findIndex((t) => t.label === active);

  const translateX = useRef(
    new Animated.Value(activeIndex * TAB_WIDTH),
  ).current;

  const scales = useRef(
    tabItems.map((_, i) => new Animated.Value(i === activeIndex ? 1.25 : 1)),
  ).current;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: activeIndex * TAB_WIDTH,
      useNativeDriver: true,
      friction: 6,
      tension: 120,
    }).start();

    scales.forEach((scale, i) => {
      Animated.spring(scale, {
        toValue: i === activeIndex ? 1.25 : 1,
        useNativeDriver: true,
        friction: 5,
        tension: 200,
      }).start();
    });
  }, [active]);

  return (
    <View style={styles.wrapper}>
      <BlurView intensity={60} tint="light" style={styles.tabBar}>
        <Animated.View
          style={[styles.activePill, { transform: [{ translateX }] }]}
        />

        {tabItems.map((tab, i) => {
          const isActive = tab.label === active;
          const Icon = isActive ? tab.solid : tab.outline;
          return (
            <TouchableOpacity
              key={i}
              style={styles.tabItem}
              activeOpacity={0.7}
              onPress={() => navigation.navigate(tab.screen)}
            >
              <Animated.View style={{ transform: [{ scale: scales[i] }] }}>
                <Icon size={22} color={isActive ? "#1B3E52" : "#8FA3B0"} />
              </Animated.View>
            </TouchableOpacity>
          );
        })}
      </BlurView>
    </View>
  );
}

// Styles

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: 42,
    left: 30,
    right: 30,
  },

  tabBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: LEFT_PAD,
    paddingVertical: 10,
    borderRadius: 40,
    overflow: "hidden",
    backgroundColor: "rgba(215, 207, 207, 0.3)",
    borderWidth: 1,
    borderColor: "rgba(215, 207, 207, 0.3)",
    shadowColor: "#1B3E52",
    shadowOpacity: 0.25,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 10 },
    elevation: 15,
  },

  tabItem: {
    width: TAB_WIDTH,
    height: TAB_HEIGHT,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },

  activePill: {
    position: "absolute",
    left: LEFT_PAD,
    top: "70%",
    marginTop: -(PILL_HEIGHT / 2),
    width: TAB_WIDTH,
    height: PILL_HEIGHT,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.9)",
    shadowColor: "#fff",
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
});
