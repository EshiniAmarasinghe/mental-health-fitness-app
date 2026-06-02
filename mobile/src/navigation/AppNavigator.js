import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import DashboardScreen from "../screens/DashboardScreen";
import MoodReportScreen from "../screens/MoodReportScreen";
import WorkoutReportScreen from "../screens/WorkoutReportScreen";
import DietReportScreen from "../screens/DietReportScreen";

const Stack = createNativeStackNavigator();

const BackButton = ({ navigation }) => (
  <TouchableOpacity
    onPress={() => navigation.goBack()}
    style={{ marginLeft: 4 }}
  >
    <Ionicons name="arrow-back" size={24} color="#111827" />
  </TouchableOpacity>
);

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} />

      <Stack.Screen
        name="MoodReport"
        component={MoodReportScreen}
        options={({ navigation }) => ({
          headerShown: true,
          title: "Mood Report",
          headerLeft: () => <BackButton navigation={navigation} />,
          headerStyle: { backgroundColor: "#F9FAFB" },
          headerShadowVisible: false,
          headerTitleStyle: { color: "#111827", fontWeight: "600" },
        })}
      />

      <Stack.Screen
        name="WorkoutReport"
        component={WorkoutReportScreen}
        options={({ navigation }) => ({
          headerShown: true,
          title: "Workout Report",
          headerLeft: () => <BackButton navigation={navigation} />,
          headerStyle: { backgroundColor: "#F9FAFB" },
          headerShadowVisible: false,
          headerTitleStyle: { color: "#111827", fontWeight: "600" },
        })}
      />

      <Stack.Screen
        name="DietReport"
        component={DietReportScreen}
        options={({ navigation }) => ({
          headerShown: true,
          title: "Diet Report",
          headerLeft: () => <BackButton navigation={navigation} />,
          headerStyle: { backgroundColor: "#F9FAFB" },
          headerShadowVisible: false,
          headerTitleStyle: { color: "#111827", fontWeight: "600" },
        })}
      />
    </Stack.Navigator>
  );
}
