import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  EyeIcon,
  EyeSlashIcon,
  CheckIcon,
} from "react-native-heroicons/outline";

import { loginUser, saveAuthData } from "../../services/authService";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [emailValid, setEmailValid] = useState(false);
  const [loading, setLoading] = useState(false);

  function validateEmail(text) {
    setEmail(text);
    setEmailValid(/\S+@\S+\.\S+/.test(text));
  }

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert("Error", "Please enter your email and password");
      return;
    }
    try {
      setLoading(true);
      const data = await loginUser(email, password);
      await saveAuthData(data.token, data.user);
      navigation.reset({
        index: 0,
        routes: [{ name: "Home" }],
      });
    } catch (error) {
      const message =
        error.response?.data?.message || "Login failed. Please try again.";
      Alert.alert("Login failed", message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.root}>
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />
      <View style={styles.circleTopRight} />
      <View style={styles.circleBottomLeft} />

      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.topSection}>
              <Text style={styles.helloText}>Hello</Text>
              <Text style={styles.signInHead}>Sign in!</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.inputLabel}>Gmail</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  placeholder="example@gmail.com"
                  placeholderTextColor="#C8B89A"
                  value={email}
                  onChangeText={validateEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {emailValid && <CheckIcon size={18} color="#C8B89A" />}
              </View>
              <View style={styles.inputLine} />

              <View style={{ height: 20 }} />

              <Text style={styles.inputLabel}>Password</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#C8B89A"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                />
                <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                  {showPass ? (
                    <EyeIcon size={18} color="#C8B89A" />
                  ) : (
                    <EyeSlashIcon size={18} color="#C8B89A" />
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.inputLine} />

              <TouchableOpacity style={styles.forgotWrapper}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.primaryBtn, loading && { opacity: 0.8 }]}
                activeOpacity={0.85}
                disabled={loading}
                onPress={handleLogin}
              >
                {loading ? (
                  <ActivityIndicator color="#F5EFE6" />
                ) : (
                  <Text style={styles.primaryBtnText}>SIGN IN</Text>
                )}
              </TouchableOpacity>

              <View style={styles.footerRow}>
                <Text style={styles.footerText}>Don't have an account? </Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate("Register")}
                >
                  <Text style={styles.footerLink}>Sign up</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },

  bgTop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#C8B89A",
    bottom: "50%",
  },
  bgBottom: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#E8DCC8",
    top: "50%",
  },
  circleTopRight: {
    position: "absolute",
    top: -60,
    right: -60,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(200,184,154,0.25)",
  },
  circleBottomLeft: {
    position: "absolute",
    bottom: -80,
    left: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(160,136,100,0.2)",
  },

  safe: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 40 },

  topSection: { paddingHorizontal: 28, paddingTop: 32, paddingBottom: 36 },
  helloText: {
    fontSize: 38,
    fontWeight: "300",
    color: "#F5EFE6",
    lineHeight: 46,
  },
  signInHead: {
    fontSize: 38,
    fontWeight: "700",
    color: "#4A3728",
    lineHeight: 46,
  },

  card: {
    marginHorizontal: 20,
    bottom: -20,
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 28,
    paddingBottom: 50,
    shadowColor: "#4A3728",
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },

  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4A3728",
    marginBottom: 6,
  },
  inputRow: { flexDirection: "row", alignItems: "center" },
  input: { flex: 1, fontSize: 14, color: "#4A3728", paddingVertical: 4 },
  inputLine: { height: 0.5, backgroundColor: "#C8B89A", marginTop: 6 },

  forgotWrapper: { alignItems: "flex-end", marginTop: 12, marginBottom: 28 },
  forgotText: { fontSize: 12, color: "#C8B89A" },

  primaryBtn: {
    backgroundColor: "#4A3728",
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 28,
    shadowColor: "#4A3728",
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#F5EFE6",
    letterSpacing: 1.5,
  },

  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: { fontSize: 12, color: "#C8B89A" },
  footerLink: { fontSize: 12, fontWeight: "700", color: "#4A3728" },
});
