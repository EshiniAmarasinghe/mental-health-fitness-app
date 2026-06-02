import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import {
  CameraIcon,
  CheckIcon,
  XMarkIcon,
  PhotoIcon,
  TrashIcon,
} from "react-native-heroicons/outline";

import { updateProfile } from "../services/authService";
import {
  uploadProfilePhoto,
  deleteProfilePhoto,
} from "../services/authService";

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

const onlyLetters = (text) => text.replace(/[^a-zA-Z\s]/g, "");
const onlyDigits = (text) => text.replace(/[^0-9]/g, "");
const isValidEmail = (text) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);

function Field({ label, error, touched, children }) {
  return (
    <View style={styles.fieldWrapper}>
      <Text style={styles.inputLabel}>{label}</Text>
      {children}
      <View
        style={[
          styles.inputLine,
          touched && error && { backgroundColor: C.danger },
          touched && !error && { backgroundColor: C.success },
        ]}
      />
      {touched && error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

// Screen

export default function EditProfileScreen({ navigation, route }) {
  const existing = route.params?.user ?? {};

  const [firstName, setFirstName] = useState(existing.firstName ?? "");
  const [lastName, setLastName] = useState(existing.lastName ?? "");
  const [email, setEmail] = useState(existing.email ?? "");
  const [countryCode, setCountryCode] = useState(existing.countryCode ?? "94");
  const [phone, setPhone] = useState(existing.phone ?? "");
  const [bio, setBio] = useState(existing.bio ?? "");
  const [weight, setWeight] = useState(
    existing.weight != null ? String(existing.weight) : "",
  );
  const [height, setHeight] = useState(
    existing.height != null ? String(existing.height) : "",
  );
  const [age, setAge] = useState(
    existing.age != null ? String(existing.age) : "",
  );
  const [photo, setPhoto] = useState(existing.profilePhoto ?? null);

  const [saving, setSaving] = useState(false);

  const [touched, setTouched] = useState({
    firstName: false,
    lastName: false,
    email: false,
    phone: false,
    weight: false,
    height: false,
    age: false,
  });

  function touch(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function touchAll() {
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      weight: true,
      height: true,
      age: true,
    });
  }

  const errors = {
    firstName:
      firstName.trim().length < 2
        ? "First name must be at least 2 letters"
        : null,
    lastName:
      lastName.trim().length < 2
        ? "Last name must be at least 2 letters"
        : null,
    email: !isValidEmail(email) ? "Enter a valid email address" : null,
    phone:
      phone.length < 7 || phone.length > 12
        ? "Enter a valid phone number"
        : null,
    weight:
      weight && (isNaN(weight) || +weight < 20 || +weight > 300)
        ? "Enter a valid weight (20–300 kg)"
        : null,
    height:
      height && (isNaN(height) || +height < 50 || +height > 250)
        ? "Enter a valid height (50–250 cm)"
        : null,
    age:
      age && (isNaN(age) || +age < 5 || +age > 120)
        ? "Enter a valid age (5–120)"
        : null,
  };

  const requiredValid =
    !errors.firstName && !errors.lastName && !errors.email && !errors.phone;

  // Image picker
  async function requestPermission(type) {
    if (type === "camera") {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      return status === "granted";
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === "granted";
  }

  async function openCamera() {
    if (!(await requestPermission("camera"))) {
      Alert.alert(
        "Permission needed",
        "Please allow camera access in your settings.",
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setPhoto(result.assets[0].uri);
  }

  async function openGallery() {
    if (!(await requestPermission("library"))) {
      Alert.alert(
        "Permission needed",
        "Please allow photo library access in your settings.",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) setPhoto(result.assets[0].uri);
  }

  function showPhotoOptions() {
    Alert.alert(
      "Update profile photo",
      "Choose a source",
      [
        { text: "Take photo", onPress: openCamera },
        { text: "Choose from library", onPress: openGallery },
        photo
          ? {
              text: "Remove photo",
              style: "destructive",
              onPress: () => setPhoto(null),
            }
          : null,
        { text: "Cancel", style: "cancel" },
      ].filter(Boolean),
    );
  }

  // Save

  async function handleSave() {
    touchAll();
    if (!requiredValid) return;

    try {
      setSaving(true);

      let photoUrl = existing.profilePhoto ?? null;
      if (photo && photo !== existing.profilePhoto) {
        const res = await uploadProfilePhoto(photo);
        photoUrl = res.profilePhoto;
      } else if (!photo && existing.profilePhoto) {
        await deleteProfilePhoto();
        photoUrl = null;
      }

      const payload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        countryCode: countryCode.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
        ...(weight && { weight: Number(weight) }),
        ...(height && { height: Number(height) }),
        ...(age && { age: Number(age) }),
      };

      await updateProfile(payload);

      Alert.alert("Saved", "Your profile has been updated.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      const message =
        err.response?.data?.message ??
        "Could not save changes. Please try again.";
      Alert.alert("Error", message);
    } finally {
      setSaving(false);
    }
  }

  const initials =
    `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "?";

  return (
    <View style={{ flex: 1, backgroundColor: C.offWhite }}>
      <SafeAreaView style={styles.container}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.topBtn}
          >
            <XMarkIcon size={22} color={C.navy} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Edit Profile</Text>
          <TouchableOpacity
            style={styles.topBtn}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color={C.accent} />
            ) : (
              <CheckIcon size={22} color={C.accent} />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar */}
          <View style={styles.avatarSection}>
            <TouchableOpacity
              style={styles.avatarWrapper}
              onPress={showPhotoOptions}
              activeOpacity={0.85}
            >
              {photo ? (
                <Image source={{ uri: photo }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarInitials}>{initials}</Text>
                </View>
              )}
              <View style={styles.cameraBadge}>
                <CameraIcon size={14} color="#fff" />
              </View>
            </TouchableOpacity>

            <View style={styles.photoActions}>
              <TouchableOpacity
                style={styles.photoActionBtn}
                onPress={openCamera}
              >
                <CameraIcon size={16} color={C.accent} />
                <Text style={styles.photoActionText}>Camera</Text>
              </TouchableOpacity>

              <View style={styles.photoActionDivider} />

              <TouchableOpacity
                style={styles.photoActionBtn}
                onPress={openGallery}
              >
                <PhotoIcon size={16} color={C.accent} />
                <Text style={styles.photoActionText}>Gallery</Text>
              </TouchableOpacity>

              {photo && (
                <>
                  <View style={styles.photoActionDivider} />
                  <TouchableOpacity
                    style={styles.photoActionBtn}
                    onPress={() => setPhoto(null)}
                  >
                    <TrashIcon size={16} color={C.danger} />
                    <Text style={[styles.photoActionText, { color: C.danger }]}>
                      Remove
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

            <Text style={styles.avatarHint}>
              {photo
                ? "Looking good! Tap to change."
                : "Tap avatar or use buttons below"}
            </Text>
          </View>

          {/* Personal info */}
          <Text style={styles.sectionLabel}>Personal Information</Text>
          <View style={styles.card}>
            <Field
              label="First Name"
              error={errors.firstName}
              touched={touched.firstName}
            >
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={firstName}
                  onChangeText={(t) => setFirstName(onlyLetters(t))}
                  onBlur={() => touch("firstName")}
                  placeholder="First name"
                  placeholderTextColor="#ccc"
                  autoCapitalize="words"
                  maxLength={30}
                />
                {touched.firstName &&
                  (errors.firstName ? (
                    <XMarkIcon size={16} color={C.danger} />
                  ) : (
                    <CheckIcon size={16} color={C.success} />
                  ))}
              </View>
            </Field>

            <Field
              label="Last Name"
              error={errors.lastName}
              touched={touched.lastName}
            >
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={lastName}
                  onChangeText={(t) => setLastName(onlyLetters(t))}
                  onBlur={() => touch("lastName")}
                  placeholder="Last name"
                  placeholderTextColor="#ccc"
                  autoCapitalize="words"
                  maxLength={30}
                />
                {touched.lastName &&
                  (errors.lastName ? (
                    <XMarkIcon size={16} color={C.danger} />
                  ) : (
                    <CheckIcon size={16} color={C.success} />
                  ))}
              </View>
            </Field>

            <Field
              label="Gmail"
              error={errors.email}
              disabled={!!existing.email}
            >
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  value={email}
                  editable={!existing.email}
                  color={existing.email ? C.muted : C.navy}
                />
              </View>
            </Field>

            {/* Phone */}
            <Text style={styles.inputLabel}>Phone Number</Text>
            <View style={styles.phoneRow}>
              <View style={styles.countryCodeBox}>
                <Text style={styles.plusSign}>+</Text>
                <TextInput
                  style={styles.countryCodeInput}
                  value={countryCode}
                  onChangeText={(t) => setCountryCode(onlyDigits(t))}
                  keyboardType="number-pad"
                  maxLength={4}
                  placeholderTextColor="#ccc"
                />
              </View>
              <View style={{ width: 10 }} />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={phone}
                onChangeText={(t) => setPhone(onlyDigits(t))}
                onBlur={() => touch("phone")}
                placeholder="771234567"
                placeholderTextColor="#ccc"
                keyboardType="number-pad"
                maxLength={12}
              />
              {touched.phone &&
                (errors.phone ? (
                  <XMarkIcon
                    size={16}
                    color={C.danger}
                    style={{ marginLeft: 8 }}
                  />
                ) : (
                  <CheckIcon
                    size={16}
                    color={C.success}
                    style={{ marginLeft: 8 }}
                  />
                ))}
            </View>
            <View
              style={[
                styles.inputLine,
                touched.phone && errors.phone && { backgroundColor: C.danger },
                touched.phone &&
                  !errors.phone && { backgroundColor: C.success },
              ]}
            />
            {touched.phone && errors.phone && (
              <Text style={styles.errorText}>{errors.phone}</Text>
            )}

            <View style={{ height: 4 }} />

            {/* Bio */}
            <View style={styles.fieldWrapper}>
              <Text style={styles.inputLabel}>Bio</Text>
              <TextInput
                style={[styles.input, styles.bioInput]}
                value={bio}
                onChangeText={setBio}
                placeholder="Tell us a little about yourself..."
                placeholderTextColor="#ccc"
                multiline
                maxLength={150}
              />
              <View style={styles.inputLine} />
              <Text style={styles.charCount}>{bio.length} / 150</Text>
            </View>
          </View>

          {/* Health info */}
          <Text style={styles.sectionLabel}>Health Information</Text>
          <View style={styles.card}>
            <View style={styles.healthRow}>
              <View style={{ flex: 1 }}>
                <Field label="Age" error={errors.age} touched={touched.age}>
                  <View style={styles.inputRow}>
                    <TextInput
                      style={styles.input}
                      value={age}
                      onChangeText={(t) => setAge(onlyDigits(t))}
                      onBlur={() => touch("age")}
                      placeholder="25"
                      placeholderTextColor="#ccc"
                      keyboardType="number-pad"
                      maxLength={3}
                    />
                    <Text style={styles.unitLabel}>yrs</Text>
                  </View>
                </Field>
              </View>

              <View style={{ width: 14 }} />

              <View style={{ flex: 1 }}>
                <Field
                  label="Weight"
                  error={errors.weight}
                  touched={touched.weight}
                >
                  <View style={styles.inputRow}>
                    <TextInput
                      style={styles.input}
                      value={weight}
                      onChangeText={(t) => setWeight(onlyDigits(t))}
                      onBlur={() => touch("weight")}
                      placeholder="70"
                      placeholderTextColor="#ccc"
                      keyboardType="number-pad"
                      maxLength={3}
                    />
                    <Text style={styles.unitLabel}>kg</Text>
                  </View>
                </Field>
              </View>

              <View style={{ width: 14 }} />

              <View style={{ flex: 1 }}>
                <Field
                  label="Height"
                  error={errors.height}
                  touched={touched.height}
                >
                  <View style={styles.inputRow}>
                    <TextInput
                      style={styles.input}
                      value={height}
                      onChangeText={(t) => setHeight(onlyDigits(t))}
                      onBlur={() => touch("height")}
                      placeholder="170"
                      placeholderTextColor="#ccc"
                      keyboardType="number-pad"
                      maxLength={3}
                    />
                    <Text style={styles.unitLabel}>cm</Text>
                  </View>
                </Field>
              </View>
            </View>
          </View>

          {/* Save button */}
          <TouchableOpacity
            style={[
              styles.saveBtn,
              (!requiredValid || saving) && styles.saveBtnDisabled,
            ]}
            activeOpacity={0.85}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>SAVE CHANGES</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.discardBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.discardText}>Discard changes</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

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
  topBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontSize: 16, fontWeight: "500", color: "#1c1c1e" },

  avatarSection: { alignItems: "center", paddingVertical: 28 },
  avatarWrapper: { position: "relative", marginBottom: 14 },
  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: "#eacd4c",
  },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: "#d5d891",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#eacd4c",
  },
  avatarInitials: { fontSize: 30, fontWeight: "600", color: "#fff" },
  cameraBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#ff5900",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },

  photoActions: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    overflow: "hidden",
    marginBottom: 10,
  },
  photoActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  photoActionText: { fontSize: 12, fontWeight: "500", color: "#ff5900" },
  photoActionDivider: { width: 0.5, height: 20, backgroundColor: "#e5e5ea" },
  avatarHint: { fontSize: 12, color: "#8e8e93" },

  sectionLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: "#8e8e93",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginHorizontal: 16,
    marginBottom: 10,
  },

  card: {
    marginHorizontal: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    padding: 20,
    marginBottom: 24,
  },

  fieldWrapper: { marginBottom: 18 },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1c1c1e",
    marginBottom: 6,
  },
  inputRow: { flexDirection: "row", alignItems: "center" },
  input: { flex: 1, fontSize: 14, color: "#1c1c1e", paddingVertical: 4 },
  inputLine: { height: 0.5, backgroundColor: "#e5e5ea", marginTop: 6 },
  errorText: { fontSize: 11, color: "#FF3B30", marginTop: 5 },

  bioInput: { minHeight: 60, textAlignVertical: "top", paddingTop: 4 },
  charCount: {
    fontSize: 10,
    color: "#8e8e93",
    textAlign: "right",
    marginTop: 4,
  },

  phoneRow: { flexDirection: "row", alignItems: "center" },
  countryCodeBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#e5e5ea",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 60,
  },
  plusSign: { fontSize: 14, color: "#1c1c1e", marginRight: 2 },
  countryCodeInput: { fontSize: 14, color: "#1c1c1e", minWidth: 30 },

  healthRow: { flexDirection: "row", alignItems: "flex-start" },
  unitLabel: {
    fontSize: 12,
    color: "#8e8e93",
    marginLeft: 4,
    paddingBottom: 4,
  },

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

  discardBtn: { alignItems: "center", paddingVertical: 12 },
  discardText: { fontSize: 13, color: "#8e8e93" },
});
