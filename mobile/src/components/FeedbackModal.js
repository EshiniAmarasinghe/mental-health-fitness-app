import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import {
  StarIcon,
  XMarkIcon,
  SparklesIcon,
  ChatBubbleLeftEllipsisIcon,
} from "react-native-heroicons/outline";
import { StarIcon as StarSolid } from "react-native-heroicons/solid";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { submitFeedback } from "../services/feedbackService"; // ← real API call

const { width, height } = Dimensions.get("window");

const C = {
  bg: "#1a1208",
  card: "#241a0e",
  accent: "#ff5900",
  gold: "#eacd4c",
  cream: "#FFF8E7",
  muted: "#8e6a3a",
  border: "rgba(255,248,231,0.1)",
  inputBg: "rgba(255,248,231,0.06)",
};

const CATEGORIES = [
  { key: "general", label: "General" },
  { key: "design", label: "Design" },
  { key: "performance", label: "Performance" },
  { key: "features", label: "Features" },
  { key: "bugs", label: "Bug Report" },
];

// ─── Star Rating ──────────────────────────────────────────────────────────────

function StarRating({ value, onChange }) {
  const scales = useRef(
    [1, 2, 3, 4, 5].map(() => new Animated.Value(1)),
  ).current;

  function handlePress(star) {
    onChange(star);
    Animated.sequence([
      Animated.timing(scales[star - 1], {
        toValue: 1.4,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(scales[star - 1], {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  }

  return (
    <View style={sr.row}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity
          key={star}
          onPress={() => handlePress(star)}
          activeOpacity={0.7}
        >
          <Animated.View style={{ transform: [{ scale: scales[star - 1] }] }}>
            {star <= value ? (
              <StarSolid size={36} color={C.gold} />
            ) : (
              <StarIcon size={36} color="rgba(255,248,231,0.2)" />
            )}
          </Animated.View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const sr = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    marginVertical: 8,
  },
});

// ─── Feedback Modal ───────────────────────────────────────────────────────────

/**
 * Props:
 *   visible   boolean  — controls modal visibility
 *   onClose   ()=>void — called when the user dismisses (step 0/1) or closes (step 2)
 *   onSuccess ()=>void — called AFTER a successful submission (e.g. refresh parent list)
 */
export function FeedbackModal({ visible, onClose, onSuccess }) {
  const [step, setStep] = useState(0); // 0 = rating, 1 = form, 2 = done
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const slideY = useRef(new Animated.Value(height)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;
  const doneScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setStep(0);
      setRating(0);
      setCategory("general");
      setMessage("");
      setName("");
      doneScale.setValue(0);

      Animated.parallel([
        Animated.timing(bgOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideY, {
          toValue: 0,
          tension: 60,
          friction: 10,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(bgOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideY, {
          toValue: height,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  function handleRatingNext() {
    if (rating === 0) {
      Alert.alert("Please rate your experience first.");
      return;
    }
    setStep(1);
  }

  // ── The actual API call lives here now ──────────────────────────────────────
  async function handleSubmit() {
    if (!message.trim()) {
      Alert.alert("Please write a message before submitting.");
      return;
    }
    try {
      setLoading(true);
      await submitFeedback({
        rating,
        category,
        message: message.trim(),
        name: name.trim(),
      });

      setStep(2);
      Animated.spring(doneScale, {
        toValue: 1,
        tension: 50,
        friction: 6,
        useNativeDriver: true,
      }).start();

      // Tell the parent to refresh its list
      onSuccess?.();
    } catch (err) {
      const msg =
        err?.response?.data?.message ??
        "Could not submit feedback. Please try again.";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setStep(0);
    onClose();
  }

  const ratingLabels = ["", "Poor", "Fair", "Good", "Great", "Excellent"];

  return (
    <Modal
      transparent
      visible={visible}
      statusBarTranslucent
      animationType="none"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: bgOpacity }]}>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={step < 2 ? handleClose : undefined}
          />
        </Animated.View>

        {/* Sheet */}
        <Animated.View
          style={[styles.sheet, { transform: [{ translateY: slideY }] }]}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 32 }}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <View style={styles.iconBadge}>
                  <ChatBubbleLeftEllipsisIcon size={18} color={C.accent} />
                </View>
                <Text style={styles.headerTitle}>
                  {step === 2 ? "Thank you!" : "Share Feedback"}
                </Text>
              </View>
              {step < 2 && (
                <TouchableOpacity style={styles.closeBtn} onPress={handleClose}>
                  <XMarkIcon size={18} color={C.muted} />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.pill}>
              <SparklesIcon size={12} color={C.gold} />
              <Text style={styles.pillText}>
                Help us improve your experience
              </Text>
            </View>

            {/* ── Step 0: Star rating ── */}
            {step === 0 && (
              <View style={styles.stepContainer}>
                <Text style={styles.question}>
                  How would you rate{"\n"}your experience?
                </Text>
                <StarRating value={rating} onChange={setRating} />
                {rating > 0 && (
                  <Text style={styles.ratingLabel}>{ratingLabels[rating]}</Text>
                )}
                <TouchableOpacity
                  style={[
                    styles.primaryBtn,
                    rating === 0 && styles.primaryBtnDisabled,
                  ]}
                  onPress={handleRatingNext}
                  activeOpacity={0.85}
                >
                  <Text style={styles.primaryBtnText}>Continue →</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* ── Step 1: Form ── */}
            {step === 1 && (
              <View style={styles.stepContainer}>
                <Text style={styles.question}>Tell us more</Text>
                <Text style={styles.subText}>
                  Your feedback helps shape future updates.
                </Text>

                {/* Category pills */}
                <View style={styles.categoryRow}>
                  {CATEGORIES.map((c) => (
                    <TouchableOpacity
                      key={c.key}
                      style={[
                        styles.categoryPill,
                        category === c.key && styles.categoryPillActive,
                      ]}
                      onPress={() => setCategory(c.key)}
                    >
                      <Text
                        style={[
                          styles.categoryPillText,
                          category === c.key && styles.categoryPillTextActive,
                        ]}
                      >
                        {c.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Name (optional) */}
                <View style={styles.inputWrapper}>
                  <Text style={styles.inputLabel}>
                    Your name <Text style={styles.optional}>(optional)</Text>
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g. Alex"
                    placeholderTextColor={C.muted}
                    autoCapitalize="words"
                  />
                </View>

                {/* Message */}
                <View style={styles.inputWrapper}>
                  <Text style={styles.inputLabel}>
                    Your feedback <Text style={styles.required}>*</Text>
                  </Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={message}
                    onChangeText={setMessage}
                    placeholder="What's on your mind? What could be better?"
                    placeholderTextColor={C.muted}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    maxLength={500}
                  />
                  <Text style={styles.charCount}>{message.length} / 500</Text>
                </View>

                {/* Star recap */}
                <View style={styles.ratingRecap}>
                  <Text style={styles.ratingRecapText}>Your rating:</Text>
                  <View style={{ flexDirection: "row", gap: 4 }}>
                    {[1, 2, 3, 4, 5].map((s) =>
                      s <= rating ? (
                        <StarSolid key={s} size={16} color={C.gold} />
                      ) : (
                        <StarIcon
                          key={s}
                          size={16}
                          color="rgba(255,248,231,0.15)"
                        />
                      ),
                    )}
                  </View>
                  <TouchableOpacity onPress={() => setStep(0)}>
                    <Text style={styles.changeText}>Change</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[
                    styles.primaryBtn,
                    (loading || !message.trim()) && styles.primaryBtnDisabled,
                  ]}
                  onPress={handleSubmit}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Submit Feedback</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity style={styles.skipBtn} onPress={handleClose}>
                  <Text style={styles.skipText}>Maybe later</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* ── Step 2: Done ── */}
            {step === 2 && (
              <View style={[styles.stepContainer, { alignItems: "center" }]}>
                <Animated.View
                  style={[
                    styles.doneCircle,
                    { transform: [{ scale: doneScale }] },
                  ]}
                >
                </Animated.View>
                <Text style={styles.doneTitle}>Feedback received!</Text>
                <Text style={styles.doneSub}>
                  Thank you{name ? `, ${name}` : ""}! We read every response and
                  use it to make the app better for you.
                </Text>
                <View style={styles.doneStars}>
                  {[1, 2, 3, 4, 5].map((s) =>
                    s <= rating ? (
                      <StarSolid key={s} size={22} color={C.gold} />
                    ) : (
                      <StarIcon
                        key={s}
                        size={22}
                        color="rgba(255,248,231,0.15)"
                      />
                    ),
                  )}
                </View>
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={handleClose}
                  activeOpacity={0.85}
                >
                  <Text style={styles.primaryBtnText}>Close</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}


export function useFeedbackTimer(enabled = true) {
  const [show, setShow] = useState(false);
  const timerRef = useRef(null);
  const shownRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    async function init() {
      const submitted = await AsyncStorage.getItem("feedback_submitted");
      if (submitted || shownRef.current) return;

      timerRef.current = setTimeout(() => {
        if (!shownRef.current) {
          shownRef.current = true;
          setShow(true);
        }
      }, 15 * 1000);
    }

    init();
    return () => clearTimeout(timerRef.current);
  }, [enabled]);

  async function markSubmitted() {
    await AsyncStorage.setItem("feedback_submitted", "true");
    setShow(false);
  }

  return { show, setShow, markSubmitted };
}

// Styles

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: C.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    borderColor: C.border,
    maxHeight: height * 0.92,
    paddingTop: 8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderColor: C.border,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(255,89,0,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 16, fontWeight: "600", color: C.cream },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.inputBg,
    alignItems: "center",
    justifyContent: "center",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "center",
    backgroundColor: "rgba(234,205,76,0.1)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 14,
    borderWidth: 0.5,
    borderColor: "rgba(234,205,76,0.3)",
  },
  pillText: { fontSize: 11, color: C.gold, fontWeight: "500" },
  stepContainer: { paddingHorizontal: 20, paddingTop: 24 },
  question: {
    fontSize: 24,
    fontWeight: "700",
    color: C.cream,
    textAlign: "center",
    lineHeight: 32,
    marginBottom: 20,
  },
  subText: {
    fontSize: 13,
    color: C.muted,
    textAlign: "center",
    marginTop: -14,
    marginBottom: 20,
    lineHeight: 20,
  },
  ratingLabel: {
    fontSize: 18,
    fontWeight: "600",
    color: C.gold,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: C.inputBg,
    borderWidth: 0.5,
    borderColor: C.border,
  },
  categoryPillActive: {
    backgroundColor: "rgba(255,89,0,0.2)",
    borderColor: C.accent,
  },
  categoryPillText: { fontSize: 12, color: C.muted, fontWeight: "500" },
  categoryPillTextActive: { color: C.accent },
  inputWrapper: { marginBottom: 16 },
  inputLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: C.muted,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  optional: { fontWeight: "400", textTransform: "none" },
  required: { color: C.accent },
  input: {
    backgroundColor: C.inputBg,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: C.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: C.cream,
  },
  textArea: { minHeight: 100, paddingTop: 12 },
  charCount: { fontSize: 10, color: C.muted, textAlign: "right", marginTop: 4 },
  ratingRecap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: C.inputBg,
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    borderWidth: 0.5,
    borderColor: C.border,
  },
  ratingRecapText: { fontSize: 12, color: C.muted, flex: 1 },
  changeText: { fontSize: 12, color: C.accent, fontWeight: "500" },
  primaryBtn: {
    backgroundColor: C.accent,
    borderRadius: 30,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: C.accent,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  primaryBtnDisabled: {
    backgroundColor: "rgba(255,89,0,0.3)",
    elevation: 0,
    shadowOpacity: 0,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: 1,
  },
  skipBtn: { alignItems: "center", paddingVertical: 8 },
  skipText: { fontSize: 13, color: C.muted },
  doneCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,89,0,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(255,89,0,0.3)",
  },
  doneTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: C.cream,
    marginBottom: 12,
  },
  doneSub: {
    fontSize: 14,
    color: C.muted,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  doneStars: { flexDirection: "row", gap: 6, marginBottom: 28 },
});
