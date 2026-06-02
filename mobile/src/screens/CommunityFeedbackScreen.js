import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import {
  ChevronRightIcon,
  StarIcon,
  ChatBubbleLeftEllipsisIcon,
  FunnelIcon,
  PencilSquareIcon,
  TrashIcon,
} from "react-native-heroicons/outline";
import { StarIcon as StarSolid } from "react-native-heroicons/solid";

import {
  getPublicFeedback,
  deleteMyFeedback,
} from "../services/feedbackService";
import { FeedbackModal } from "../components/FeedbackModal";
import { getStoredUser } from "../services/authService";

const C = {
  bg: "#0f0d08",
  card: "#1a1208",
  card2: "#211608",
  accent: "#ff5900",
  gold: "#eacd4c",
  cream: "#FFF8E7",
  muted: "#8e6a3a",
  border: "rgba(255,248,231,0.08)",
  green: "#34C759",
};

const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "general", label: "General" },
  { key: "design", label: "Design" },
  { key: "performance", label: "Performance" },
  { key: "features", label: "Features" },
  { key: "bugs", label: "Bug Report" },
];

const CATEGORY_COLORS = {
  general: { bg: "rgba(255,89,0,0.15)", text: "#ff5900" },
  design: { bg: "rgba(234,205,76,0.15)", text: "#eacd4c" },
  performance: { bg: "rgba(52,199,89,0.15)", text: "#34C759" },
  features: { bg: "rgba(10,132,255,0.15)", text: "#0A84FF" },
  bugs: { bg: "rgba(255,59,48,0.15)", text: "#FF3B30" },
};

function Stars({ rating, size = 14 }) {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((s) =>
        s <= rating ? (
          <StarSolid key={s} size={size} color={C.gold} />
        ) : (
          <StarIcon key={s} size={size} color="rgba(255,248,231,0.15)" />
        ),
      )}
    </View>
  );
}

function RatingBar({ star, count, total }) {
  const pct = total > 0 ? count / total : 0;
  return (
    <View style={rb.row}>
      <Text style={rb.label}>{star}</Text>
      <StarSolid size={11} color={C.gold} />
      <View style={rb.track}>
        <View style={[rb.fill, { width: `${pct * 100}%` }]} />
      </View>
      <Text style={rb.count}>{count}</Text>
    </View>
  );
}

const rb = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  label: { fontSize: 12, color: C.muted, width: 10, textAlign: "right" },
  track: {
    flex: 1,
    height: 6,
    backgroundColor: "rgba(255,248,231,0.08)",
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: C.gold, borderRadius: 3 },
  count: { fontSize: 11, color: C.muted, width: 22, textAlign: "right" },
});

function FeedbackCard({ item, isOwner, onDelete }) {
  const displayName = item.name?.trim()
    ? item.name
    : item.user
      ? `${item.user.firstName ?? ""} ${item.user.lastName ?? ""}`.trim() ||
        "Anonymous"
      : "Anonymous";

  const initials =
    displayName === "Anonymous"
      ? "?"
      : displayName
          .split(" ")
          .map((w) => w[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);

  const catStyle = CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.general;
  const dateStr = new Date(item.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <View style={fc.card}>
      <View style={fc.header}>
        <View style={fc.avatar}>
          <Text style={fc.avatarText}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={fc.name}>{displayName}</Text>
          <Text style={fc.date}>{dateStr}</Text>
        </View>
        <Stars rating={item.rating} />
      </View>
      <Text style={fc.message}>{item.message}</Text>
      <View style={fc.footer}>
        <View style={[fc.catPill, { backgroundColor: catStyle.bg }]}>
          <Text style={[fc.catText, { color: catStyle.text }]}>
            {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
          </Text>
        </View>
        {isOwner && (
          <TouchableOpacity style={fc.deleteBtn} onPress={onDelete} hitSlop={8}>
            <TrashIcon size={15} color="#FF3B30" />
            <Text style={fc.deleteText}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const fc = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,89,0,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,89,0,0.3)",
  },
  avatarText: { fontSize: 13, fontWeight: "700", color: C.accent },
  name: { fontSize: 13, fontWeight: "600", color: C.cream },
  date: { fontSize: 11, color: C.muted, marginTop: 1 },
  message: {
    fontSize: 13,
    color: "rgba(255,248,231,0.75)",
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  catPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  catText: { fontSize: 11, fontWeight: "600" },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: "rgba(255,59,48,0.1)",
  },
  deleteText: { fontSize: 11, fontWeight: "600", color: "#FF3B30" },
});

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function CommunityFeedbackScreen({ navigation }) {
  const [data, setData] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [distribution, setDistribution] = useState({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  });
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortBy, setSortBy] = useState("-createdAt");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null); // ← owner detection

  useFocusEffect(
    useCallback(() => {
      // Load the stored user once so we know which card belongs to them
      getStoredUser().then((u) => setCurrentUserId(u?._id ?? null));
      fetchFeedback();
    }, [activeFilter, sortBy]),
  );

  async function fetchFeedback(isRefresh = false) {
    try {
      isRefresh ? setRefreshing(true) : setLoading(true);

      // Use the service instead of raw api.get
      const body = await getPublicFeedback({
        category: activeFilter,
        sort: sortBy,
      });

      setData(body.feedback ?? []);
      setAvgRating(body.avgRating ?? 0);
      setDistribution(body.distribution ?? { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
      setTotal(body.count ?? 0);
    } catch {
      Alert.alert("Error", "Could not load feedback.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  // Called by FeedbackModal after a successful POST — refresh the list silently
  function handleFeedbackSuccess() {
    fetchFeedback(true);
  }

  // Called from the trash icon on the user's own card
  function handleDelete() {
    Alert.alert(
      "Delete Review",
      "Are you sure you want to delete your review? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteMyFeedback();
              fetchFeedback(true); // refresh list
            } catch (err) {
              const msg =
                err?.response?.data?.message ??
                "Could not delete review. Please try again.";
              Alert.alert("Error", msg);
            }
          },
        },
      ],
    );
  }

  const SORTS = [
    { key: "-createdAt", label: "Newest first" },
    { key: "createdAt", label: "Oldest first" },
    { key: "-rating", label: "Highest rating" },
    { key: "rating", label: "Lowest rating" },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView style={styles.container}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <ChevronRightIcon
              size={22}
              color={C.cream}
              style={{ transform: [{ rotate: "180deg" }] }}
            />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Community Reviews</Text>

          {/* Write review button */}
          <TouchableOpacity
            style={styles.writeBtn}
            onPress={() => setShowModal(true)}
          >
            <PencilSquareIcon size={20} color={C.accent} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchFeedback(true)}
              tintColor={C.accent}
            />
          }
        >
          {/* Summary card */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryLeft}>
              <Text style={styles.avgNumber}>{avgRating.toFixed(1)}</Text>
              <Stars rating={Math.round(avgRating)} size={20} />
              <Text style={styles.totalText}>
                {total} review{total !== 1 ? "s" : ""}
              </Text>
            </View>
            <View style={styles.summaryRight}>
              {[5, 4, 3, 2, 1].map((star) => (
                <RatingBar
                  key={star}
                  star={star}
                  count={distribution[star] ?? 0}
                  total={total}
                />
              ))}
            </View>
          </View>

          {/* Filter + sort row */}
          <View style={styles.toolRow}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
            >
              {CATEGORIES.map((c) => (
                <TouchableOpacity
                  key={c.key}
                  style={[
                    styles.filterPill,
                    activeFilter === c.key && styles.filterPillActive,
                  ]}
                  onPress={() => setActiveFilter(c.key)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      activeFilter === c.key && styles.filterTextActive,
                    ]}
                  >
                    {c.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.sortBtn}
              onPress={() => setShowSortMenu((v) => !v)}
            >
              <FunnelIcon size={14} color={showSortMenu ? C.accent : C.muted} />
            </TouchableOpacity>
          </View>

          {/* Sort dropdown */}
          {showSortMenu && (
            <View style={styles.sortMenu}>
              {SORTS.map((s) => (
                <TouchableOpacity
                  key={s.key}
                  style={[
                    styles.sortMenuItem,
                    sortBy === s.key && styles.sortMenuItemActive,
                  ]}
                  onPress={() => {
                    setSortBy(s.key);
                    setShowSortMenu(false);
                  }}
                >
                  <Text
                    style={[
                      styles.sortMenuText,
                      sortBy === s.key && { color: C.accent },
                    ]}
                  >
                    {s.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* List */}
          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={C.accent} />
            </View>
          ) : data.length === 0 ? (
            <View style={styles.emptyBox}>
              <ChatBubbleLeftEllipsisIcon size={48} color={C.muted} />
              <Text style={styles.emptyTitle}>No reviews yet</Text>
              <Text style={styles.emptySub}>
                Be the first to share your experience!
              </Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => setShowModal(true)}
              >
                <Text style={styles.emptyBtnText}>Write a Review</Text>
              </TouchableOpacity>
            </View>
          ) : (
            data.map((item) => (
              <FeedbackCard
                key={item._id}
                item={item}
                isOwner={
                  currentUserId &&
                  (item.user?._id ?? item.user) === currentUserId
                }
                onDelete={handleDelete}
              />
            ))
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Feedback modal — mounted outside ScrollView so it overlays correctly */}
      <FeedbackModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={handleFeedbackSuccess}
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingBottom: 40 },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderColor: C.border,
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { fontSize: 16, fontWeight: "600", color: C.cream },
  writeBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryCard: {
    margin: 16,
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  summaryLeft: { alignItems: "center", gap: 6 },
  avgNumber: {
    fontSize: 52,
    fontWeight: "800",
    color: C.cream,
    lineHeight: 56,
  },
  totalText: { fontSize: 11, color: C.muted, marginTop: 2 },
  summaryRight: { flex: 1 },

  toolRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 16,
    marginBottom: 4,
  },
  filterScroll: { paddingLeft: 16, paddingVertical: 8 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(255,248,231,0.06)",
    borderWidth: 0.5,
    borderColor: C.border,
    marginRight: 8,
  },
  filterPillActive: {
    backgroundColor: "rgba(255,89,0,0.2)",
    borderColor: C.accent,
  },
  filterText: { fontSize: 12, color: C.muted, fontWeight: "500" },
  filterTextActive: { color: C.accent },

  sortBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,248,231,0.06)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: C.border,
    marginLeft: 8,
  },

  sortMenu: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: C.card2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    overflow: "hidden",
  },
  sortMenuItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderColor: C.border,
  },
  sortMenuItemActive: { backgroundColor: "rgba(255,89,0,0.08)" },
  sortMenuText: { fontSize: 13, color: C.muted },

  loadingBox: { height: 200, alignItems: "center", justifyContent: "center" },
  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
    gap: 10,
  },
  emptyTitle: { fontSize: 18, fontWeight: "600", color: C.cream },
  emptySub: { fontSize: 13, color: C.muted },
  emptyBtn: {
    marginTop: 8,
    backgroundColor: C.accent,
    borderRadius: 30,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  emptyBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});
