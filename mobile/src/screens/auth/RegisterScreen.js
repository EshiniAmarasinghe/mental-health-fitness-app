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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  EyeIcon,
  EyeSlashIcon,
  CheckIcon,
  XMarkIcon,
} from "react-native-heroicons/outline";
import { registerUser, saveAuthData } from "../../services/authService";

const onlyLetters = (text) => text.replace(/[^a-zA-Z\s]/g, "");
const onlyDigits = (text) => text.replace(/[^0-9]/g, "");
const isValidEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
const isValidPhone = (text) => text.length >= 7 && text.length <= 9;
const isValidPassword = (text) => text.length >= 8;
const isValidName = (text) => text.trim().length >= 2;

function Field({ label, error, touched, valid, children }) {
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={styles.inputLabel}>{label}</Text>
      {children}
      <View
        style={[
          styles.inputLine,
          touched && error && { backgroundColor: "#E07070" },
          touched && !error && { backgroundColor: "#8BBF8B" },
        ]}
      />
      {touched && error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

export default function RegisterScreen({ navigation }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("94");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [touched, setTouched] = useState({
    firstName: false,
    lastName: false,
    email: false,
    countryCode: false,
    phone: false,
    password: false,
    confirmPass: false,
  });

  function touch(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  const errors = {
    firstName: !isValidName(firstName)
      ? "First name must be at least 2 letters"
      : null,
    lastName: !isValidName(lastName)
      ? "Last name must be at least 2 letters"
      : null,
    email: !isValidEmail(email) ? "Enter a valid email address" : null,
    countryCode: countryCode.length === 0 ? "Required" : null,
    phone: !isValidPhone(phone)
      ? "Enter a valid phone number (7-9 digits)"
      : null,
    password: !isValidPassword(password)
      ? "Password must be at least 8 characters"
      : null,
    confirmPass: confirmPass !== password ? "Passwords do not match" : null,
  };

  const isFormValid = Object.values(errors).every((e) => e === null);

  function handleFirstName(text) {
    setFirstName(onlyLetters(text));
  }

  function handleLastName(text) {
    setLastName(onlyLetters(text));
  }

  function handleCountryCode(text) {
    setCountryCode(onlyDigits(text));
  }

  function handlePhone(text) {
    setPhone(onlyDigits(text));
  }

  async function handleSubmit() {
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      countryCode: true,
      phone: true,
      password: true,
      confirmPass: true,
    });

    if (!isFormValid) return;

    try {
      setLoading(true);
      const data = await registerUser({
        firstName,
        lastName,
        email,
        countryCode,
        phone,
        password,
      });
      await saveAuthData(data.token, data.user);
      navigation.reset({
        index: 0,
        routes: [
          { name: "Welcome", params: { firstName: data.user.firstName } },
        ],
      });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Registration failed. Please try again.";
      Alert.alert("Registration failed", message);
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
              <Text style={styles.headText}>Create Your</Text>
              <Text style={styles.headBold}>Account</Text>
            </View>

            <View style={styles.card}>
              {/* First Name */}
              <Field
                label="First Name"
                error={errors.firstName}
                touched={touched.firstName}
                valid={!errors.firstName}
              >
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    placeholder="John"
                    placeholderTextColor="#C8B89A"
                    value={firstName}
                    onChangeText={handleFirstName}
                    onBlur={() => touch("firstName")}
                    autoCapitalize="words"
                    maxLength={30}
                  />
                  {touched.firstName &&
                    (errors.firstName ? (
                      <XMarkIcon size={16} color="#E07070" />
                    ) : (
                      <CheckIcon size={16} color="#8BBF8B" />
                    ))}
                </View>
              </Field>

              {/* Last Name */}
              <Field
                label="Last Name"
                error={errors.lastName}
                touched={touched.lastName}
              >
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    placeholder="Smith"
                    placeholderTextColor="#C8B89A"
                    value={lastName}
                    onChangeText={handleLastName}
                    onBlur={() => touch("lastName")}
                    autoCapitalize="words"
                    maxLength={30}
                  />
                  {touched.lastName &&
                    (errors.lastName ? (
                      <XMarkIcon size={16} color="#E07070" />
                    ) : (
                      <CheckIcon size={16} color="#8BBF8B" />
                    ))}
                </View>
              </Field>

              {/* Gmail */}
              <Field label="Gmail" error={errors.email} touched={touched.email}>
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    placeholder="example@gmail.com"
                    placeholderTextColor="#C8B89A"
                    value={email}
                    onChangeText={setEmail}
                    onBlur={() => touch("email")}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  {touched.email &&
                    (errors.email ? (
                      <XMarkIcon size={16} color="#E07070" />
                    ) : (
                      <CheckIcon size={16} color="#8BBF8B" />
                    ))}
                </View>
              </Field>

              {/* Phone Number */}
              <Text style={styles.inputLabel}>Phone Number</Text>
              <View style={styles.phoneRow}>
                <View style={styles.countryCodeBox}>
                  <Text style={styles.plusSign}>+</Text>
                  <TextInput
                    style={styles.countryCodeInput}
                    placeholder="94"
                    placeholderTextColor="#C8B89A"
                    value={countryCode}
                    onChangeText={handleCountryCode}
                    onBlur={() => touch("countryCode")}
                    keyboardType="number-pad"
                    maxLength={4}
                  />
                </View>

                <View style={{ width: 10 }} />

                <View style={{ flex: 1 }}>
                  <TextInput
                    style={styles.input}
                    placeholder="771234567"
                    placeholderTextColor="#C8B89A"
                    value={phone}
                    onChangeText={handlePhone}
                    onBlur={() => touch("phone")}
                    keyboardType="number-pad"
                    maxLength={12}
                  />
                </View>
              </View>
              <View
                style={[
                  styles.inputLine,
                  touched.phone &&
                    errors.phone && { backgroundColor: "#E07070" },
                  touched.phone &&
                    !errors.phone && { backgroundColor: "#8BBF8B" },
                ]}
              />
              {touched.phone && errors.phone && (
                <Text style={styles.errorText}>{errors.phone}</Text>
              )}

              <View style={{ height: 18 }} />

              {/* Password */}
              <Field
                label="Password"
                error={errors.password}
                touched={touched.password}
              >
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    placeholder="Min. 8 characters"
                    placeholderTextColor="#C8B89A"
                    value={password}
                    onChangeText={setPassword}
                    onBlur={() => touch("password")}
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

                {password.length > 0 && (
                  <View style={styles.strengthRow}>
                    {[1, 2, 3, 4].map((i) => (
                      <View
                        key={i}
                        style={[
                          styles.strengthBar,
                          i <= Math.min(Math.floor(password.length / 3), 4) && {
                            backgroundColor:
                              password.length < 6
                                ? "#E07070"
                                : password.length < 9
                                  ? "#E8C87A"
                                  : password.length < 12
                                    ? "#8BBF8B"
                                    : "#4A9E4A",
                          },
                        ]}
                      />
                    ))}
                    <Text style={styles.strengthLabel}>
                      {password.length < 6
                        ? "Weak"
                        : password.length < 9
                          ? "Fair"
                          : password.length < 12
                            ? "Good"
                            : "Strong"}
                    </Text>
                  </View>
                )}
              </Field>

              {/* Confirm Password */}
              <Field
                label="Confirm Password"
                error={errors.confirmPass}
                touched={touched.confirmPass}
              >
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor="#C8B89A"
                    value={confirmPass}
                    onChangeText={setConfirmPass}
                    onBlur={() => touch("confirmPass")}
                    secureTextEntry={!showConfirm}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirm(!showConfirm)}
                  >
                    {showConfirm ? (
                      <EyeIcon size={18} color="#C8B89A" />
                    ) : (
                      <EyeSlashIcon size={18} color="#C8B89A" />
                    )}
                  </TouchableOpacity>
                </View>
              </Field>

              <View style={{ height: 10 }} />

              <TouchableOpacity
                style={[
                  styles.primaryBtn,
                  !isFormValid && styles.primaryBtnDisabled,
                ]}
                activeOpacity={0.85}
                onPress={handleSubmit}
              >
                <Text style={styles.primaryBtnText}>SIGN UP</Text>
              </TouchableOpacity>

              <View style={styles.footerRow}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                  <Text style={styles.footerLink}>Sign In</Text>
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
  headText: {
    fontSize: 34,
    fontWeight: "300",
    color: "#F5EFE6",
    lineHeight: 42,
  },
  headBold: {
    fontSize: 34,
    fontWeight: "700",
    color: "#4A3728",
    lineHeight: 42,
  },

  card: {
    marginHorizontal: 20,
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 28,
    paddingBottom: 36,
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
  errorText: { fontSize: 11, color: "#E07070", marginTop: 5 },

  phoneRow: { flexDirection: "row", alignItems: "center" },
  countryCodeBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#C8B89A",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 60,
  },
  plusSign: { fontSize: 14, color: "#4A3728", marginRight: 2 },
  countryCodeInput: { fontSize: 14, color: "#4A3728", minWidth: 30 },

  strengthRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
  },
  strengthBar: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#E8DCC8",
  },
  strengthLabel: {
    fontSize: 10,
    color: "#C8B89A",
    marginLeft: 4,
    minWidth: 36,
  },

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
  primaryBtnDisabled: {
    backgroundColor: "#D9C9B0",
    elevation: 0,
    shadowOpacity: 0,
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
