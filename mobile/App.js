import React, { useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";
import { getStoredToken } from "./src/services/authService";
import { ReminderProvider } from "./src/context/ReminderContext";

import HomeScreen from "./src/screens/HomeScreen";
import LoginScreen from "./src/screens/auth/LoginScreen";
import RegisterScreen from "./src/screens/auth/RegisterScreen";
import WelcomeScreen from "./src/screens/WelcomeScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import MoodTrackerScreen from "./src/screens/MoodTrackerScreen";
import EditProfileScreen from "./src/screens/EditProfileScreen";
import GoalSettingScreen from "./src/screens/GoalSettingScreen";
import PrivacyScreen from "./src/screens/PrivacyScreen";
import SleepScreen from "./src/screens/SleepScreen";
import SleepEditScreen from "./src/screens/SleepEditScreen";
import ChangePasswordScreen from "./src/screens/ChangePasswordScreen";
import WorkoutScreen from "./src/screens/WorkoutScreen";
import TodayScreen from "./src/screens/TodayScreen";
import FoodLogScreen from "./src/screens/FoodLogScreen";
import InsightsScreen from "./src/screens/InsightsScreen";
import GoalsScreen from "./src/screens/GoalsScreen";
import CommunityFeedbackScreen from "./src/screens/CommunityFeedbackScreen";
import AppNavigator from "./src/navigation/AppNavigator";

const Stack = createNativeStackNavigator();

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    checkToken();
  }, []);

  async function checkToken() {
    try {
      const token = await getStoredToken();
      setInitialRoute(token ? "Home" : "Login");
    } catch {
      setInitialRoute("Login");
    }
  }

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#ff5900" />
      </View>
    );
  }

  return (
    <ReminderProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName={initialRoute}
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
          <Stack.Screen name="MoodTracker" component={MoodTrackerScreen} />
          <Stack.Screen name="Workout" component={WorkoutScreen} />
          <Stack.Screen name="Diet" component={TodayScreen} />
          <Stack.Screen name="FoodLog" component={FoodLogScreen} />
          <Stack.Screen name="Insights" component={InsightsScreen} />
          <Stack.Screen name="DietGoals" component={GoalsScreen} />
          <Stack.Screen name="GoalSetting" component={GoalSettingScreen} />
          <Stack.Screen name="Privacy" component={PrivacyScreen} />
          <Stack.Screen
            name="CommunityFeedback"
            component={CommunityFeedbackScreen}
          />
          <Stack.Screen
            name="ChangePassword"
            component={ChangePasswordScreen}
          />
          <Stack.Screen
            name="Reports"
            component={AppNavigator}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Sleep" component={SleepScreen} />
          <Stack.Screen name="SleepEdit" component={SleepEditScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </ReminderProvider>
  );
}
