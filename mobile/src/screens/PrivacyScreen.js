import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ChevronRightIcon,
  LockClosedIcon,
  EyeSlashIcon,
  BellSlashIcon,
  DevicePhoneMobileIcon,
  TrashIcon,
  ShieldCheckIcon,
  KeyIcon,
  FingerPrintIcon,
} from "react-native-heroicons/outline";

const C = {
  offWhite: "#FFF8E7",
  cream: "#f9f9f9",
  border: "#e5e5ea",
  navy: "#1c1c1e",
  muted: "#8e8e93",
  card1: "#eee4da",
  card2: "#f1e7de",
  card3: "#ede2d7",
  danger: "#FF3B30",
  accent: "#ff5900",
};

// ─── Toggle Row Component ─────────────────────────────────────────────────────

function ToggleRow({ icon, label, sub, value, onToggle, isLast }) {
  return (
    <View style={[styles.menuRow, !isLast && styles.menuRowBorder]}>
      <View style={styles.menuLeft}>
        <View style={styles.menuIconBox}>{icon}</View>
        <View style={{ flex: 1 }}>
          <Text style={styles.menuLabel}>{label}</Text>
          {sub && <Text style={styles.menuSub}>{sub}</Text>}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: "#e5e5ea", true: "#ff5900" }}
        thumbColor="#fff"
        ios_backgroundColor="#e5e5ea"
      />
    </View>
  );
}

// ─── Nav Row Component ────────────────────────────────────────────────────────

function NavRow({ icon, label, sub, onPress, isLast, danger }) {
  return (
    <TouchableOpacity
      style={[styles.menuRow, !isLast && styles.menuRowBorder]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.menuLeft}>
        <View
          style={[styles.menuIconBox, danger && { backgroundColor: "#FFF0F0" }]}
        >
          {icon}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.menuLabel, danger && { color: C.danger }]}>
            {label}
          </Text>
          {sub && <Text style={styles.menuSub}>{sub}</Text>}
        </View>
      </View>
      <ChevronRightIcon size={16} color="#ccc" />
    </TouchableOpacity>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function PrivacyScreen({ navigation }) {
  const [twoFactor, setTwoFactor] = useState(false);
  const [activityVisible, setActivityVisible] = useState(true);
  const [dataSharing, setDataSharing] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [locationAccess, setLocationAccess] = useState(false);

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
          <Text style={styles.topTitle}>Privacy & Security</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Banner */}
          <View style={styles.banner}>
            <View style={styles.bannerIconBox}>
              <ShieldCheckIcon size={28} color={C.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Your data is protected</Text>
              <Text style={styles.bannerSub}>
                Manage how your information is stored and used.
              </Text>
            </View>
          </View>

          {/* Security */}
          <Text style={styles.sectionLabel}>Security</Text>
          <View style={styles.menuCard}>
            <NavRow
              icon={<KeyIcon size={20} color={C.navy} />}
              label="Change password"
              sub="Update your login password"
              onPress={() => navigation.navigate("ChangePassword")} // ← was () => {}
            />
            <ToggleRow
              icon={<ShieldCheckIcon size={20} color={C.navy} />}
              label="Two-factor authentication"
              sub="Extra layer of account security"
              value={twoFactor}
              onToggle={setTwoFactor}
              isLast
            />
          </View>

          {/* Privacy */}
          <Text style={styles.sectionLabel}>Privacy</Text>
          <View style={styles.menuCard}>
            <ToggleRow
              icon={<EyeSlashIcon size={20} color={C.navy} />}
              label="Activity visibility"
              sub="Let others see your progress"
              value={activityVisible}
              onToggle={setActivityVisible}
            />
            <ToggleRow
              icon={<DevicePhoneMobileIcon size={20} color={C.navy} />}
              label="Location access"
              sub="Used for nearby gym suggestions"
              value={locationAccess}
              onToggle={setLocationAccess}
            />
            <ToggleRow
              icon={<BellSlashIcon size={20} color={C.navy} />}
              label="Push notifications"
              sub="Reminders and weekly reports"
              value={notifications}
              onToggle={setNotifications}
            />
            <ToggleRow
              icon={<LockClosedIcon size={20} color={C.navy} />}
              label="Data sharing"
              sub="Share anonymised data to improve the app"
              value={dataSharing}
              onToggle={setDataSharing}
              isLast
            />
          </View>

          {/* Data */}
          <Text style={styles.sectionLabel}>Your Data</Text>
          <View style={styles.menuCard}>
            <NavRow
              icon={<LockClosedIcon size={20} color={C.navy} />}
              label="Download my data"
              sub="Export a copy of your information"
              onPress={() => {}}
            />
            <NavRow
              icon={<TrashIcon size={20} color={C.danger} />}
              label="Delete account"
              sub="Permanently remove all your data"
              onPress={() => {}}
              isLast
              danger
            />
          </View>

          {/* Info note */}
          <View style={styles.infoNote}>
            <Text style={styles.infoText}>
              Your data is encrypted and never sold to third parties. You can
              request a full export or deletion at any time.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#ffffff" },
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
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    margin: 16,
    backgroundColor: "#f8eddb",
    borderRadius: 16,
    padding: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
  },
  bannerIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
  },
  bannerTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1c1c1e",
    marginBottom: 3,
  },
  bannerSub: { fontSize: 11, color: "#8e8e93", lineHeight: 16 },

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
    paddingVertical: 13,
  },
  menuRowBorder: { borderBottomWidth: 0.5, borderColor: "#e5e5ea" },
  menuLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#f8eddb",
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: { fontSize: 14, color: "#1c1c1e" },
  menuSub: { fontSize: 11, color: "#8e8e93", marginTop: 2 },

  infoNote: {
    marginHorizontal: 16,
    backgroundColor: "#f8eddb",
    borderRadius: 16,
    padding: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
  },
  infoText: {
    fontSize: 12,
    color: "#8e8e93",
    lineHeight: 18,
    textAlign: "center",
  },
});
