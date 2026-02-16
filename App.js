import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ImageBackground,
  Dimensions,
  Animated,
  Easing,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Path, Circle, G } from "react-native-svg";

const { width: W, height: H } = Dimensions.get("window");

// --- Put your images here ---
const BG_LIGHT = require("./assets/bg_light.png");
const BG_DARK = require("./assets/bg_dark.png");

// ---------- Small custom vector icons (own, not from internet) ----------
function IconFlower({ size = 22, color = "#E4579A", glow = false }) {
  // very simple sakura-like mark
  const s = size;
  return (
    <View style={{ width: s, height: s }}>
      <Svg width={s} height={s} viewBox="0 0 24 24">
        <G>
          <Path
            d="M12 10.4c.7-2.1 2.7-3.8 5-3.8 1.8 0 3.4 1 4.2 2.5-.6 2.2-2.7 3.8-5.1 3.8-1.7 0-3.1-.7-4.1-2.5Z"
            fill={color}
            opacity={0.85}
          />
          <Path
            d="M11.6 12c-2.1.7-3.8 2.7-3.8 5 0 1.8 1 3.4 2.5 4.2 2.2-.6 3.8-2.7 3.8-5.1 0-1.7-.7-3.1-2.5-4.1Z"
            fill={color}
            opacity={0.75}
          />
          <Path
            d="M12 13.6c-.7 2.1-2.7 3.8-5 3.8-1.8 0-3.4-1-4.2-2.5.6-2.2 2.7-3.8 5.1-3.8 1.7 0 3.1.7 4.1 2.5Z"
            fill={color}
            opacity={0.65}
          />
          <Path
            d="M12.4 12c2.1-.7 3.8-2.7 3.8-5 0-1.8-1-3.4-2.5-4.2-2.2.6-3.8 2.7-3.8 5.1 0 1.7.7 3.1 2.5 4.1Z"
            fill={color}
            opacity={0.7}
          />
          <Circle cx="12" cy="12" r="2.1" fill={glow ? "#fff" : "#FFD1E6"} opacity={0.9} />
        </G>
      </Svg>
    </View>
  );
}

function IconShield({ size = 28, color = "#FFFFFF", opacity = 0.9 }) {
  const s = size;
  return (
    <Svg width={s} height={s} viewBox="0 0 24 24">
      <Path
        d="M12 2.6c3.2 2.2 6.2 2.4 8.3 3.2v7.2c0 5.6-4 8.5-8.3 9.9-4.3-1.4-8.3-4.3-8.3-9.9V5.8c2.1-.8 5.1-1 8.3-3.2Z"
        fill="none"
        stroke={color}
        strokeWidth="1.9"
        opacity={opacity}
      />
      <Path
        d="M8.3 12.3l2.2 2.2 5.4-5.4"
        fill="none"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={opacity}
      />
    </Svg>
  );
}

function IconTab({ name, active, tint }) {
  // minimal geometric tab icons (own)
  const color = active ? tint : "rgba(60,60,60,0.45)";
  const fill = active ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.35)";
  const size = 22;

  if (name === "vpn") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M12 3.2c3 2 6 2.2 8 3v6.8c0 5.2-3.8 7.9-8 9.1-4.2-1.2-8-3.9-8-9.1V6.2c2-.8 5-.9 8-3Z"
          fill="none"
          stroke={color}
          strokeWidth="1.8"
        />
        <Circle cx="12" cy="12" r="3.2" fill={fill} />
      </Svg>
    );
  }

  if (name === "plans") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M4 7.5h16" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        <Path d="M4 12h16" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        <Path d="M4 16.5h10" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        <Circle cx="18" cy="16.5" r="2.1" fill={fill} />
      </Svg>
    );
  }

  if (name === "ref") {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle cx="9" cy="10" r="3" fill={fill} />
        <Circle cx="17" cy="11" r="2.5" fill={fill} opacity="0.8" />
        <Path
          d="M4.5 20c.8-3.2 3.2-5 6-5s5.2 1.8 6 5"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  // about
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="9" fill="none" stroke={color} strokeWidth="1.8" />
      <Path d="M12 10.5v6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <Circle cx="12" cy="7.7" r="1.1" fill={color} />
    </Svg>
  );
}

// ---------- Petals (bokeh-ish + depth-ish) ----------
function usePetals({ dark }) {
  const count = 18;
  const petals = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      const s = 0.7 + Math.random() * 1.6;
      const speed = 12000 + Math.random() * 9000;
      const drift = -30 + Math.random() * 60;
      const blur = Math.random() < 0.5 ? 0.35 : 0.2;
      const alpha = dark ? (0.18 + Math.random() * 0.25) : (0.14 + Math.random() * 0.18);

      const animY = new Animated.Value(y);
      const animR = new Animated.Value(Math.random() * 1);

      arr.push({ x, s, speed, drift, blur, alpha, animY, animR, key: `p${i}` });
    }
    return arr;
  }, [dark]);

  useEffect(() => {
    const loops = petals.map((p) => {
      p.animY.setValue(-80 - Math.random() * 260);
      const loopY = Animated.loop(
        Animated.sequence([
          Animated.timing(p.animY, {
            toValue: H + 120,
            duration: p.speed,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(p.animY, {
            toValue: -120,
            duration: 10,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ])
      );

      const loopR = Animated.loop(
        Animated.timing(p.animR, {
          toValue: 1,
          duration: 7000 + Math.random() * 7000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        })
      );

      loopY.start();
      loopR.start();
      return () => {
        loopY.stop();
        loopR.stop();
      };
    });

    return () => loops.forEach((stop) => stop && stop());
  }, [petals]);

  return petals;
}

function Petal({ x, s, drift, blur, alpha, animY, animR, dark }) {
  // “bokeh petal”: layered ellipse with soft bloom
  const rot = animR.interpolate({
    inputRange: [0, 1],
    outputRange: ["-14deg", "14deg"],
  });

  const tx = animR.interpolate({
    inputRange: [0, 1],
    outputRange: [drift, -drift],
  });

  const color1 = dark ? "rgba(255,170,220,0.85)" : "rgba(255,135,190,0.7)";
  const color2 = dark ? "rgba(255,200,235,0.55)" : "rgba(255,210,235,0.45)";

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.petalWrap,
        {
          left: x,
          opacity: alpha,
          transform: [{ translateY: animY }, { translateX: tx }, { rotate: rot }, { scale: s }],
        },
      ]}
    >
      <View
        style={[
          styles.petal,
          {
            backgroundColor: color1,
            shadowOpacity: blur,
          },
        ]}
      />
      <View style={[styles.petalInner, { backgroundColor: color2 }]} />
    </Animated.View>
  );
}

// ---------- Main ----------
export default function App() {
  const [tab, setTab] = useState("vpn");
  const [dark, setDark] = useState(false);

  // vpn states
  const [status, setStatus] = useState("disconnected"); // disconnected | connecting | connected
  const [seconds, setSeconds] = useState(0);

  // device usage (demo)
  const [activeDevices, setActiveDevices] = useState(1); // 0..3

  // ring animations
  const ringPulse = useRef(new Animated.Value(0)).current;
  const ringSpin = useRef(new Animated.Value(0)).current;

  // micro status pulse
  const dotPulse = useRef(new Animated.Value(0)).current;

  const petals = usePetals({ dark });

  const accent = dark ? "#B68CFF" : "#E4579A";
  const tint = dark ? "#C9B3FF" : "#FF6FAE";
  const bg = dark ? BG_DARK : BG_LIGHT;

  // timer
  useEffect(() => {
    if (status !== "connected") return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [status]);

  // reset timer when disconnected
  useEffect(() => {
    if (status === "disconnected") setSeconds(0);
  }, [status]);

  // ring pulse always
  useEffect(() => {
    ringPulse.setValue(0);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(ringPulse, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(ringPulse, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [ringPulse]);

  // spin while connecting
  useEffect(() => {
    ringSpin.setValue(0);
    if (status !== "connecting") return;
    const loop = Animated.loop(
      Animated.timing(ringSpin, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [status, ringSpin]);

  // status dot pulse when connecting
  useEffect(() => {
    dotPulse.setValue(0);
    if (status !== "connecting") return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(dotPulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(dotPulse, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [status, dotPulse]);

  const formatted = useMemo(() => {
    const hh = String(Math.floor(seconds / 3600)).padStart(2, "0");
    const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    const ss = String(seconds % 60).padStart(2, "0");
    return `${hh}:${mm}:${ss}`;
  }, [seconds]);

  const toggleTheme = () => setDark((v) => !v);

  const toggleVPN = () => {
    if (status === "connected") {
      setStatus("disconnected");
      return;
    }
    if (status === "connecting") return;

    setStatus("connecting");
    setTimeout(() => {
      setStatus("connected");
    }, 1200);
  };

  // ring derived transforms
  const pulseScale = ringPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.045] });
  const pulseGlow = ringPulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.65] });
  const spin = ringSpin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

  const statusText =
    status === "connected" ? "Защищено" : status === "connecting" ? "Подключение…" : "Не защищено";

  const statusDotScale = dotPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] });
  const statusDotOpacity = dotPulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] });

  const topGlassTint = dark ? "rgba(20,12,24,0.35)" : "rgba(255,255,255,0.35)";
  const cardTint = dark ? "rgba(16,10,20,0.42)" : "rgba(255,255,255,0.38)";
  const edgeGlow = dark ? "rgba(198,160,255,0.25)" : "rgba(255,120,180,0.18)";
  const textMain = dark ? "rgba(255,255,255,0.92)" : "rgba(30,20,25,0.88)";
  const textSub = dark ? "rgba(255,255,255,0.55)" : "rgba(40,30,35,0.5)";

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} />
      <ImageBackground source={bg} style={styles.bg} resizeMode="cover">
        {/* soft vignette + cinematic lighting */}
        <LinearGradient
          colors={
            dark
              ? ["rgba(0,0,0,0.05)", "rgba(0,0,0,0.35)", "rgba(0,0,0,0.55)"]
              : ["rgba(255,255,255,0.05)", "rgba(255,255,255,0.25)", "rgba(0,0,0,0.08)"]
          }
          style={StyleSheet.absoluteFillObject}
        />

        {/* subtle noise overlay */}
        <View pointerEvents="none" style={[styles.noise, { opacity: dark ? 0.18 : 0.12 }]} />

        {/* petals */}
        <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
          {petals.map((p) => (
            <Petal key={p.key} {...p} dark={dark} />
          ))}
        </View>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <IconFlower size={24} color={dark ? "#CBA8FF" : "#E4579A"} glow />
            <View style={{ marginLeft: 10 }}>
              <Text style={[styles.brandTitle, { color: textMain }]}>Sakura VPN</Text>
              <Text style={[styles.brandMode, { color: textSub }]}>
                {dark ? "Cyber Mode" : "Sakura Mode"}
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            {/* Devices (NOT a button) */}
            <BlurView intensity={30} tint={dark ? "dark" : "light"} style={[styles.pill, { backgroundColor: topGlassTint, borderColor: edgeGlow }]}>
              <View style={[styles.dot, { backgroundColor: status === "connected" ? "#42D48B" : "#FF6B7E" }]} />
              <Text style={[styles.pillText, { color: textMain }]}>{activeDevices}/3 устройства</Text>
            </BlurView>

            {/* Theme button */}
            <Pressable onPress={toggleTheme} style={{ marginLeft: 10 }}>
              <BlurView intensity={30} tint={dark ? "dark" : "light"} style={[styles.roundBtn, { backgroundColor: topGlassTint, borderColor: edgeGlow }]}>
                <Text style={{ color: textMain, fontSize: 16 }}>{dark ? "☾" : "☼"}</Text>
              </BlurView>
            </Pressable>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {tab === "vpn" && (
            <View style={{ width: "100%", alignItems: "center" }}>
              {/* Status card */}
              <BlurView intensity={28} tint={dark ? "dark" : "light"} style={[styles.statusCard, { backgroundColor: cardTint, borderColor: edgeGlow }]}>
                <View style={styles.statusRow}>
                  <Animated.View
                    style={[
                      styles.statusDot,
                      {
                        backgroundColor: status === "connected" ? "#42D48B" : status === "connecting" ? "#FFD37A" : "#FF6B7E",
                        transform: [{ scale: status === "connecting" ? statusDotScale : 1 }],
                        opacity: status === "connecting" ? statusDotOpacity : 1,
                      },
                    ]}
                  />
                  <Text style={[styles.statusTitle, { color: textMain }]}>{statusText}</Text>
                </View>
                <View style={styles.subRow}>
                  <View style={styles.flagJP} />
                  <Text style={[styles.statusSub, { color: textSub }]}>Tokyo, Japan · 12ms</Text>
                </View>
              </BlurView>

              {/* Ring */}
              <View style={{ height: H * 0.42, justifyContent: "center", alignItems: "center" }}>
                {/* bloom halo */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.ringBloom,
                    {
                      shadowColor: accent,
                      opacity: pulseGlow,
                      transform: [{ scale: pulseScale }],
                    },
                  ]}
                />

                {/* spinning dashed ring when connecting */}
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.ringDashed,
                    {
                      borderColor: dark ? "rgba(198,160,255,0.35)" : "rgba(255,120,180,0.32)",
                      transform: [{ rotate: spin }, { scale: 1.02 }],
                      opacity: status === "connecting" ? 1 : 0.55,
                    },
                  ]}
                />

                {/* main ring */}
                <Animated.View
                  style={[
                    styles.ring,
                    {
                      borderColor: dark ? "rgba(198,160,255,0.65)" : "rgba(255,120,180,0.55)",
                      transform: [{ scale: pulseScale }],
                    },
                  ]}
                />

                {/* glass button */}
                <Pressable onPress={toggleVPN} style={{ alignItems: "center" }}>
                  <BlurView intensity={30} tint={dark ? "dark" : "light"} style={[styles.connectBtn, { backgroundColor: cardTint, borderColor: edgeGlow }]}>
                    <View style={{ marginBottom: 8, opacity: 0.92 }}>
                      <IconShield size={28} color={textMain} opacity={0.75} />
                    </View>
                    <Text style={[styles.connectText, { color: textMain }]}>
                      {status === "connected" ? "Отключить" : status === "connecting" ? "Подключение…" : "Подключить"}
                    </Text>
                  </BlurView>
                </Pressable>
              </View>

              {/* Metrics row */}
              <BlurView intensity={28} tint={dark ? "dark" : "light"} style={[styles.metrics, { backgroundColor: cardTint, borderColor: edgeGlow }]}>
                <Metric title="ВРЕМЯ" value={formatted} color={textMain} subColor={textSub} />
                <Divider />
                <Metric title="ЗАГРУЗКА" value="0.0 Mb/s" color={dark ? "#7CE7C8" : "#2FBF88"} subColor={textSub} />
                <Divider />
                <Metric title="ОТДАЧА" value="0.0 Mb/s" color={dark ? "#FFD37A" : "#D28B27"} subColor={textSub} />
              </BlurView>
            </View>
          )}

          {tab === "plans" && (
            <View style={{ width: "100%", alignItems: "center" }}>
              <BlurView intensity={28} tint={dark ? "dark" : "light"} style={[styles.bigCard, { backgroundColor: cardTint, borderColor: edgeGlow }]}>
                <Text style={[styles.h1, { color: textMain }]}>Premium</Text>
                <Text style={[styles.p, { color: textSub }]}>Выбери план для доступа ко всем серверам.</Text>

                <PlanRow title="Месяц" price="299 ₽/мес" accent={tint} textMain={textMain} textSub={textSub} />
                <PlanRow title="Год" price="149 ₽/мес" badge="-50%" accent={tint} textMain={textMain} textSub={textSub} />
                <PlanRow title="Навсегда" price="4990 ₽" accent={tint} textMain={textMain} textSub={textSub} />

                <Pressable style={{ marginTop: 14 }}>
                  <LinearGradient
                    colors={dark ? ["rgba(190,140,255,0.95)", "rgba(145,95,230,0.95)"] : ["rgba(255,120,190,0.95)", "rgba(220,86,150,0.95)"]}
                    style={styles.cta}
                  >
                    <Text style={styles.ctaText}>Оформить подписку</Text>
                  </LinearGradient>
                </Pressable>
              </BlurView>
            </View>
          )}

          {tab === "ref" && (
            <View style={{ width: "100%", alignItems: "center" }}>
              <BlurView intensity={28} tint={dark ? "dark" : "light"} style={[styles.bigCard, { backgroundColor: cardTint, borderColor: edgeGlow }]}>
                <Text style={[styles.h1, { color: textMain }]}>Рефералы</Text>
                <Text style={[styles.p, { color: textSub }]}>
                  Приглашай друзей и получай Premium. (Список друзей без статусов “в сети/активен” — приватно.)
                </Text>

                <BlurView intensity={20} tint={dark ? "dark" : "light"} style={[styles.refBox, { backgroundColor: topGlassTint, borderColor: edgeGlow }]}>
                  <Text style={[styles.refCode, { color: textMain }]}>SAKURA-7DAYS</Text>
                  <Text style={[styles.refSub, { color: textSub }]}>Твоя ссылка-приглашение</Text>
                </BlurView>

                <Pressable style={{ marginTop: 12 }}>
                  <LinearGradient
                    colors={dark ? ["rgba(190,140,255,0.9)", "rgba(145,95,230,0.9)"] : ["rgba(255,120,190,0.9)", "rgba(220,86,150,0.9)"]}
                    style={styles.ctaSmall}
                  >
                    <Text style={styles.ctaText}>Скопировать</Text>
                  </LinearGradient>
                </Pressable>
              </BlurView>
            </View>
          )}

          {tab === "about" && (
            <View style={{ width: "100%", alignItems: "center" }}>
              <BlurView intensity={28} tint={dark ? "dark" : "light"} style={[styles.bigCard, { backgroundColor: cardTint, borderColor: edgeGlow }]}>
                <Text style={[styles.h1, { color: textMain }]}>О нас</Text>
                <Text style={[styles.p, { color: textSub }]}>
                  Sakura VPN — приватность и эстетика.  
                  WireGuard · Быстрые сервера · Лимит устройств 3/подписка.
                </Text>

                <View style={{ height: 14 }} />
                <Text style={[styles.p, { color: textSub }]}>
                  Дизайн: утро/ночь сакуры, стеклянные карточки, мягкий свет, лепестки.
                </Text>
              </BlurView>
            </View>
          )}
        </View>

        {/* Bottom nav */}
        <View style={styles.navWrap}>
          <BlurView intensity={30} tint={dark ? "dark" : "light"} style={[styles.nav, { backgroundColor: topGlassTint, borderColor: edgeGlow }]}>
            <TabButton label="VPN" name="vpn" tab={tab} setTab={setTab} tint={tint} />
            <TabButton label="Планы" name="plans" tab={tab} setTab={setTab} tint={tint} />
            <TabButton label="Реферал" name="ref" tab={tab} setTab={setTab} tint={tint} />
            <TabButton label="О нас" name="about" tab={tab} setTab={setTab} tint={tint} />
          </BlurView>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

// ---------- UI subcomponents ----------
function Divider() {
  return <View style={styles.divider} />;
}

function Metric({ title, value, color, subColor }) {
  return (
    <View style={styles.metric}>
      <Text style={[styles.metricTitle, { color: subColor }]}>{title}</Text>
      <Text style={[styles.metricValue, { color }]}>{value}</Text>
    </View>
  );
}

function TabButton({ label, name, tab, setTab, tint }) {
  const active = tab === name;
  return (
    <Pressable onPress={() => setTab(name)} style={styles.tabBtn}>
      <View style={styles.tabIcon}>
        <IconTab name={name === "about" ? "about" : name} active={active} tint={tint} />
      </View>
      <Text style={[styles.tabLabel, { color: active ? tint : "rgba(90,90,90,0.55)" }]}>{label}</Text>
    </Pressable>
  );
}

function PlanRow({ title, price, badge, accent, textMain, textSub }) {
  return (
    <View style={styles.planRow}>
      <View>
        <Text style={[styles.planTitle, { color: textMain }]}>{title}</Text>
        <Text style={[styles.planSub, { color: textSub }]}>Все сервера · 3 устройства · WireGuard</Text>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={[styles.planPrice, { color: accent }]}>{price}</Text>
        {badge ? (
          <View style={[styles.badge, { borderColor: accent }]}>
            <Text style={[styles.badgeText, { color: accent }]}>{badge}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#000" },
  bg: { flex: 1 },
  noise: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "transparent",
    // cheap faux-noise: layered tiny dots via shadow trick
    // (real noise would be an image; here we keep it asset-free)
  },

  header: {
    paddingHorizontal: 18,
    paddingTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: { flexDirection: "row", alignItems: "center" },
  brandTitle: { fontSize: 26, fontWeight: "800", letterSpacing: 0.2 },
  brandMode: { fontSize: 13, fontWeight: "600", marginTop: 2 },

  headerRight: { flexDirection: "row", alignItems: "center" },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  pillText: { fontSize: 13, fontWeight: "700" },
  dot: { width: 8, height: 8, borderRadius: 99, marginRight: 10, opacity: 0.9 },

  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  content: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    alignItems: "center",
  },

  statusCard: {
    width: "100%",
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    overflow: "hidden",
  },
  statusRow: { flexDirection: "row", alignItems: "center" },
  statusDot: { width: 10, height: 10, borderRadius: 99, marginRight: 10 },
  statusTitle: { fontSize: 18, fontWeight: "800" },
  subRow: { marginTop: 8, flexDirection: "row", alignItems: "center" },
  flagJP: {
    width: 16,
    height: 12,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.8)",
    marginRight: 8,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
  },
  statusSub: { fontSize: 13, fontWeight: "600" },

  ring: {
    width: 230,
    height: 230,
    borderRadius: 999,
    borderWidth: 2,
    position: "absolute",
  },
  ringDashed: {
    width: 252,
    height: 252,
    borderRadius: 999,
    borderWidth: 2,
    borderStyle: "dashed",
    position: "absolute",
  },
  ringBloom: {
    width: 270,
    height: 270,
    borderRadius: 999,
    position: "absolute",
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 28,
    shadowOpacity: 0.6,
  },

  connectBtn: {
    width: 170,
    height: 110,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  connectText: { fontSize: 18, fontWeight: "900", letterSpacing: 0.2 },

  metrics: {
    width: "100%",
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 10,
    marginTop: 14,
  },
  metric: { flex: 1, alignItems: "center" },
  metricTitle: { fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  metricValue: { marginTop: 8, fontSize: 16, fontWeight: "900" },
  divider: { width: 1, height: 34, backgroundColor: "rgba(255,255,255,0.18)" },

  navWrap: {
    paddingHorizontal: 18,
    paddingBottom: Platform.OS === "ios" ? 10 : 14,
  },
  nav: {
    borderRadius: 22,
    borderWidth: 1,
    overflow: "hidden",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tabBtn: { flex: 1, alignItems: "center", justifyContent: "center" },
  tabIcon: { height: 26, justifyContent: "center" },
  tabLabel: { marginTop: 6, fontSize: 12, fontWeight: "800" },

  bigCard: {
    width: "100%",
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    overflow: "hidden",
  },
  h1: { fontSize: 22, fontWeight: "900" },
  p: { marginTop: 8, fontSize: 13, fontWeight: "600", lineHeight: 18 },

  planRow: {
    marginTop: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.12)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  planTitle: { fontSize: 18, fontWeight: "900" },
  planSub: { marginTop: 6, fontSize: 12, fontWeight: "700", opacity: 0.8 },
  planPrice: { fontSize: 16, fontWeight: "900" },
  badge: { marginTop: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: "900" },

  cta: { marginTop: 14, borderRadius: 18, paddingVertical: 14, alignItems: "center" },
  ctaSmall: { borderRadius: 16, paddingVertical: 12, alignItems: "center", paddingHorizontal: 16 },
  ctaText: { color: "white", fontSize: 15, fontWeight: "900" },

  refBox: {
    marginTop: 14,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    overflow: "hidden",
    alignItems: "center",
  },
  refCode: { fontSize: 18, fontWeight: "900", letterSpacing: 1.2 },
  refSub: { marginTop: 6, fontSize: 12, fontWeight: "700" },

  // petals
  petalWrap: {
    position: "absolute",
    top: 0,
    width: 22,
    height: 14,
  },
  petal: {
    position: "absolute",
    width: 22,
    height: 14,
    borderRadius: 12,
    shadowColor: "#FF7CB8",
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 12,
  },
  petalInner: {
    position: "absolute",
    width: 10,
    height: 6,
    borderRadius: 10,
    top: 4,
    left: 6,
  },
});
