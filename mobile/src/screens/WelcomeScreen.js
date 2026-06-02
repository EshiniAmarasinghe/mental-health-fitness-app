import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

const C = {
  bg: "#1a1208",
  accent: "#ff5900",
  gold: "#eacd4c",
  cream: "#FFF8E7",
  muted: "#8e6a3a",
};


function Ring({ delay, size, duration }) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 1,
            duration,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.timing(opacity, {
              toValue: 0.35,
              duration: duration * 0.2,
              useNativeDriver: true,
            }),
            Animated.timing(opacity, {
              toValue: 0,
              duration: duration * 0.8,
              useNativeDriver: true,
            }),
          ]),
        ]),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ).start();
  }, []);

  return (
    <Animated.View
      style={{
        position: "absolute",
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.5,
        borderColor: C.accent,
        opacity,
        transform: [{ scale }],
      }}
    />
  );
}

function FloatingOrb({ x, y, size, delay, color }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: -12,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <Animated.View
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity,
        transform: [{ translateY }],
      }}
    />
  );
}

export default function WelcomeScreen({ navigation, route }) {
  const userName = route?.params?.firstName ?? "there";

  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineY = useRef(new Animated.Value(20)).current;
  const nameOpacity = useRef(new Animated.Value(0)).current;
  const nameY = useRef(new Animated.Value(30)).current;
  const subOpacity = useRef(new Animated.Value(0)).current;
  const subY = useRef(new Animated.Value(20)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const progressOpacity = useRef(new Animated.Value(0)).current;
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 60,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(200),
      // "Welcome to" tagline
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(taglineY, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(150),
      Animated.parallel([
        Animated.timing(nameOpacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(nameY, {
          toValue: 0,
          duration: 700,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(subOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(subY, {
          toValue: 0,
          duration: 600,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(300),
      Animated.timing(progressOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(progressWidth, {
      toValue: width - 80,
      duration: 9000,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    const timer = setTimeout(() => {
      navigation.reset({ index: 0, routes: [{ name: "Home" }] });
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const shimmerOpacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1],
  });

  return (
    <View style={styles.root}>
      {/* Background orbs */}
      <FloatingOrb
        x={-40}
        y={height * 0.05}
        size={180}
        delay={0}
        color="rgba(255,89,0,0.08)"
      />
      <FloatingOrb
        x={width - 100}
        y={height * 0.15}
        size={140}
        delay={400}
        color="rgba(234,205,76,0.07)"
      />
      <FloatingOrb
        x={width * 0.2}
        y={height * 0.7}
        size={200}
        delay={800}
        color="rgba(255,89,0,0.06)"
      />
      <FloatingOrb
        x={-60}
        y={height * 0.55}
        size={160}
        delay={600}
        color="rgba(234,205,76,0.05)"
      />

      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          {/* Logo mark */}
          <Animated.View
            style={[
              styles.logoWrapper,
              { opacity: logoOpacity, transform: [{ scale: logoScale }] },
            ]}
          >
            {/* Ripple rings */}
            <Ring delay={0} size={180} duration={2800} />
            <Ring delay={900} size={180} duration={2800} />
            <Ring delay={1800} size={180} duration={2800} />

            <View style={styles.logoBg}>
              <Animated.Text
                style={[styles.logoEmoji, { opacity: shimmerOpacity }]}
              >
                🌿
              </Animated.Text>
            </View>
          </Animated.View>

          {/* Text block */}
          <View style={styles.textBlock}>
            <Animated.Text
              style={[
                styles.tagline,
                {
                  opacity: taglineOpacity,
                  transform: [{ translateY: taglineY }],
                },
              ]}
            >
              Welcome to
            </Animated.Text>

            <Animated.Text
              style={[
                styles.appName,
                { opacity: nameOpacity, transform: [{ translateY: nameY }] },
              ]}
            >
              MindFit
            </Animated.Text>

            <Animated.View
              style={[
                styles.accentLine,
                { opacity: nameOpacity, transform: [{ scaleX: nameOpacity }] },
              ]}
            />

            <Animated.Text
              style={[
                styles.greeting,
                { opacity: subOpacity, transform: [{ translateY: subY }] },
              ]}
            >
              Hey {userName} Your journey to a{"\n"}
              healthier mind and body starts now.
            </Animated.Text>
          </View>

          {/* Feature pills */}
          <Animated.View style={[styles.pillRow, { opacity: subOpacity }]}>
            {["🏋️ Fitness", "😴 Sleep", "🧠 Mood"].map((item) => (
              <View key={item} style={styles.pill}>
                <Text style={styles.pillText}>{item}</Text>
              </View>
            ))}
          </Animated.View>
        </View>

        {/* Bottom progress */}
        <Animated.View
          style={[styles.progressSection, { opacity: progressOpacity }]}
        >
          <Text style={styles.progressLabel}>Setting things up…</Text>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[styles.progressFill, { width: progressWidth }]}
            />
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg,
  },
  safe: {
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },

  // Logo
  logoWrapper: {
    width: 180,
    height: 180,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 48,
  },
  logoBg: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: "rgba(255,89,0,0.15)",
    borderWidth: 1.5,
    borderColor: "rgba(255,89,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  logoEmoji: {
    fontSize: 48,
  },

  // Text
  textBlock: {
    alignItems: "center",
    marginBottom: 36,
  },
  tagline: {
    fontSize: 16,
    fontWeight: "300",
    color: C.muted,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  appName: {
    fontSize: 52,
    fontWeight: "800",
    color: C.cream,
    letterSpacing: -1,
    lineHeight: 58,
  },
  accentLine: {
    width: 48,
    height: 3,
    borderRadius: 2,
    backgroundColor: C.accent,
    marginTop: 10,
    marginBottom: 20,
  },
  greeting: {
    fontSize: 15,
    color: "rgba(255,248,231,0.6)",
    textAlign: "center",
    lineHeight: 24,
    fontWeight: "300",
  },

  // Pills
  pillRow: {
    flexDirection: "row",
    gap: 10,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255,248,231,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,248,231,0.12)",
  },
  pillText: {
    fontSize: 12,
    color: "rgba(255,248,231,0.65)",
    fontWeight: "500",
  },

  // Progress
  progressSection: {
    paddingHorizontal: 40,
    alignItems: "center",
    gap: 10,
  },
  progressLabel: {
    fontSize: 12,
    color: C.muted,
    letterSpacing: 1,
  },
  progressTrack: {
    width: width - 80,
    height: 3,
    backgroundColor: "rgba(255,248,231,0.08)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: C.accent,
    borderRadius: 2,
  },
});
