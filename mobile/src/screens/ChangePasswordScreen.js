import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ChevronRightIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckIcon,
  XMarkIcon,
  LockClosedIcon,
} from "react-native-heroicons/outline";

import { changePassword } from "../services/authService";

const C = {
  offWhite: "#FFF8E7",
  cream: "#f8eddb",
  border: "#e5e5ea",
  navy: "#1c1c1e",
  muted: "#8e8e93",
  accent: "#ff5900",
  danger: "#FF3B30",
  success: "#34C759",
};

// Password Field

function PasswordField({
  label,
  value,
  onChangeText,
  onBlur,
  touched,
  error,
  show,
  onToggleShow,
  placeholder,
}) {
  const showStatus = touched && value.length > 0;
  return (
    <View style={styles.fieldWrapper}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputRow}>
        <View style={styles.iconBox}>
          <LockClosedIcon size={16} color={C.muted} />
        </View>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder={placeholder ?? "••••••••"}
          placeholderTextColor="#ccc"
          secureTextEntry={!show}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {showStatus &&
          (error ? (
            <XMarkIcon size={16} color={C.danger} style={{ marginRight: 8 }} />
          ) : (
            <CheckIcon size={16} color={C.success} style={{ marginRight: 8 }} />
          ))}
        <TouchableOpacity onPress={onToggleShow} style={styles.eyeBtn}>
          {show ? (
            <EyeIcon size={18} color={C.muted} />
          ) : (
            <EyeSlashIcon size={18} color={C.muted} />
          )}
        </TouchableOpacity>
      </View>
      <View
        style={[
          styles.inputLine,
          touched && error && { backgroundColor: C.danger },
          touched &&
            !error &&
            value.length > 0 && { backgroundColor: C.success },
        ]}
      />
      {touched && error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// Strength indicator

function StrengthBar({ password }) {
  const score = (() => {
    if (!password) return 0;
    let s = 0;
    if (password.length >= 8) s++;
    if (password.length >= 12) s++;
    if (/[A-Z]/.test(password)) s++;
    if (/[0-9]/.test(password)) s++;
    if (/[^a-zA-Z0-9]/.test(password)) s++;
    return s;
  })();

  const label =
    ["", "Weak", "Fair", "Good", "Strong", "Very strong"][score] ?? "";
  const color =
    ["#e5e5ea", C.danger, "#FF9500", "#FFCC00", C.success, C.accent][score] ??
    "#e5e5ea";
  const widths = [0, 20, 40, 60, 80, 100];

  if (!password) return null;

  return (
    <View style={styles.strengthWrapper}>
      <View style={styles.strengthTrack}>
        <View
          style={[
            styles.strengthFill,
            { width: `${widths[score]}%`, backgroundColor: color },
          ]}
        />
      </View>
      <Text style={[styles.strengthLabel, { color }]}>{label}</Text>
    </View>
  );
}

// Screen

export default function ChangePasswordScreen({ navigation }) {
  const [current, setCurrent] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [touched, setTouched] = useState({
    current: false,
    newPass: false,
    confirm: false,
  });
  const [saving, setSaving] = useState(false);

  function touch(field) {
    setTouched((p) => ({ ...p, [field]: true }));
  }

  const errors = {
    current: !current ? "Current password is required" : null,
    newPass:
      newPass.length < 8 ? "Password must be at least 8 characters" : null,
    confirm: confirm !== newPass ? "Passwords do not match" : null,
  };

  const isValid = !errors.current && !errors.newPass && !errors.confirm;

  async function handleSave() {
    setTouched({ current: true, newPass: true, confirm: true });
    if (!isValid) return;

    try {
      setSaving(true);
      await changePassword(current, newPass, confirm);
      Alert.alert(
        "Password updated",
        "Your password has been changed successfully.",
        [{ text: "OK", onPress: () => navigation.goBack() }],
      );
    } catch (err) {
      const message =
        err.response?.data?.message ??
        "Could not change password. Please try again.";
      Alert.alert("Error", message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.offWhite }}>
      <SafeAreaView style={styles.container}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            <ChevronRightIcon
              size={22}
              color={C.navy}
              style={{ transform: [{ rotate: "180deg" }] }}
            />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Change Password</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Info banner */}
          <View style={styles.banner}>
            <Text style={styles.bannerTitle}>Create a strong password</Text>
            <Text style={styles.bannerSub}>
              Use at least 8 characters, mixing uppercase, numbers, and symbols.
            </Text>
          </View>

          {/* Fields */}
          <View style={styles.card}>
            <PasswordField
              label="Current Password"
              value={current}
              onChangeText={setCurrent}
              onBlur={() => touch("current")}
              touched={touched.current}
              error={errors.current}
              show={showCurrent}
              onToggleShow={() => setShowCurrent((p) => !p)}
            />

            <PasswordField
              label="New Password"
              value={newPass}
              onChangeText={setNewPass}
              onBlur={() => touch("newPass")}
              touched={touched.newPass}
              error={errors.newPass}
              show={showNew}
              onToggleShow={() => setShowNew((p) => !p)}
              placeholder="Min. 8 characters"
            />

            <StrengthBar password={newPass} />

            <PasswordField
              label="Confirm New Password"
              value={confirm}
              onChangeText={setConfirm}
              onBlur={() => touch("confirm")}
              touched={touched.confirm}
              error={errors.confirm}
              show={showConfirm}
              onToggleShow={() => setShowConfirm((p) => !p)}
              placeholder="Re-enter new password"
            />
          </View>

          {/* Requirements */}
          <View style={styles.requirementsCard}>
            <Text style={styles.reqTitle}>Password requirements</Text>
            {[
              { label: "At least 8 characters", pass: newPass.length >= 8 },
              { label: "One uppercase letter", pass: /[A-Z]/.test(newPass) },
              { label: "One number", pass: /[0-9]/.test(newPass) },
              {
                label: "One special character",
                pass: /[^a-zA-Z0-9]/.test(newPass),
              },
            ].map(({ label, pass }) => (
              <View key={label} style={styles.reqRow}>
                <View
                  style={[
                    styles.reqDot,
                    pass && { backgroundColor: C.success },
                  ]}
                />
                <Text style={[styles.reqText, pass && { color: C.success }]}>
                  {label}
                </Text>
              </View>
            ))}
          </View>

          {/* Save button */}
          <TouchableOpacity
            style={[
              styles.saveBtn,
              (!isValid || saving) && styles.saveBtnDisabled,
            ]}
            activeOpacity={0.85}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>UPDATE PASSWORD</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// Styles

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF8E7" },
  scroll: { paddingBottom: 40 },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#fff",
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

  banner: {
    margin: 16,
    backgroundColor: "#f8eddb",
    borderRadius: 16,
    padding: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
  },
  bannerTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1c1c1e",
    marginBottom: 4,
  },
  bannerSub: { fontSize: 12, color: "#8e8e93", lineHeight: 18 },

  card: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    padding: 20,
    marginBottom: 16,
  },

  fieldWrapper: { marginBottom: 20 },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1c1c1e",
    marginBottom: 8,
  },
  inputRow: { flexDirection: "row", alignItems: "center" },
  iconBox: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, color: "#1c1c1e", paddingVertical: 4 },
  inputLine: { height: 0.5, backgroundColor: "#e5e5ea", marginTop: 6 },
  errorText: { fontSize: 11, color: "#FF3B30", marginTop: 5 },
  eyeBtn: { padding: 4 },

  strengthWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
    marginTop: -10,
  },
  strengthTrack: {
    flex: 1,
    height: 4,
    backgroundColor: "#e5e5ea",
    borderRadius: 2,
    overflow: "hidden",
  },
  strengthFill: { height: "100%", borderRadius: 2 },
  strengthLabel: {
    fontSize: 11,
    fontWeight: "600",
    width: 70,
    textAlign: "right",
  },

  requirementsCard: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    padding: 16,
    marginBottom: 24,
  },
  reqTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#8e8e93",
    marginBottom: 10,
  },
  reqRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 10,
  },
  reqDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#e5e5ea" },
  reqText: { fontSize: 12, color: "#8e8e93" },

  saveBtn: {
    marginHorizontal: 16,
    backgroundColor: "#ff5900",
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#ff5900",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  saveBtnDisabled: {
    backgroundColor: "#f8eddb",
    elevation: 0,
    shadowOpacity: 0,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 1.5,
  },

  cancelBtn: { alignItems: "center", paddingVertical: 12 },
  cancelText: { fontSize: 13, color: "#8e8e93" },
});
