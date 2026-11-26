import { useEvent, useEventListener } from "expo";
import * as ImagePicker from "expo-image-picker";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useState } from "react";
import { BackHandler, Image, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { formatTime, MAX_BYTES, MAX_SECONDS, setMoment, type Marks, type Moment } from "./review";

type Arm = "Right arm" | "Left arm";
type Screen = "home" | "setup" | "review";
type Clip = { uri: string | number; marks: Marks; example?: boolean };

const moments = [
  ["horizontal", "Arm horizontal"],
  ["release", "Ball release"],
] as const;



export default function App() {
  const [fontsLoaded, fontError] = useFonts({ NiriDisplay: require("./assets/InstrumentSerif-Regular.ttf") });
  const [screen, setScreen] = useState<Screen>("home");
  const [arm, setArm] = useState<Arm>("Right arm");
  const [clip, setClip] = useState<Clip>();
  const [pickerError, setPickerError] = useState("");
  const [opening, setOpening] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 360 || fontScale > 1.25;
  const layoutKey = screen === "review" && clip ? "clip" : screen;

  function openAsset(asset: ImagePicker.ImagePickerAsset | undefined) {
    if (!asset?.uri) return setPickerError("Could not open this video. Try an MP4 from your gallery.");
    if ((asset.duration ?? 0) > MAX_SECONDS * 1000 || (asset.fileSize ?? 0) > MAX_BYTES) {
      return setPickerError("Choose one delivery, 30 seconds or less and under 100 MB.");
    }
    setClip({ uri: asset.uri, marks: {} });
    setPickerError("");
    setScreen("review");
  }

  useEffect(() => {
    if (Platform.OS !== "android") return;
    let active = true;
    // Android can recreate the activity while the camera or gallery is open.
    ImagePicker.getPendingResultAsync().then((result) => {
      if (!active || !result) return;
      if ("code" in result) {
        setPickerError("Could not recover that clip. Try choosing it again.");
        setScreen("review");
      } else if (!result.canceled) {
        setScreen("review");
        openAsset(result.assets[0]);
      }
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  function back() {
    setScreen(screen === "review" ? "setup" : "home");
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (screen === "home") return false;
      setScreen(screen === "review" ? "setup" : "home");
      return true;
    });
    return () => subscription.remove();
  }, [screen]);

  async function pick(camera: boolean) {
    setOpening(true);
    setPickerError("");
    try {
      if (camera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setPickerError("Allow camera access in your phone settings or choose a video from your gallery.");
          return;
        }
      }
      const result = camera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ["videos"], videoMaxDuration: MAX_SECONDS })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["videos"] });
      if (!result.canceled) openAsset(result.assets[0]);
    } catch {
      setPickerError("Could not open the video picker. Try choosing an MP4 from your gallery.");
    } finally {
      setOpening(false);
    }
  }

  function openExample() {
    setArm("Left arm");
    setClip({ uri: require("./assets/example.mp4"), marks: {}, example: true });
    setScreen("review");
  }

  if (!fontsLoaded && !fontError) {
    return <SafeAreaProvider><SafeAreaView style={styles.safe}><Text style={styles.body}>Opening Niri…</Text></SafeAreaView></SafeAreaProvider>;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <View style={[styles.headerInner, compact && styles.compactPadding]}>
            <View style={styles.brand}>
              <Image accessible={false} source={require("./assets/niri-mark.png")} style={styles.mark} />
              <Text style={styles.brandName}>niri<Text style={styles.brandDot}>.</Text></Text>
            </View>
            {screen !== "home" && <Action label={screen === "review" ? "‹ Setup" : "‹ Home"} onPress={back} secondary />}
          </View>
        </View>
        <ScrollView key={layoutKey} style={styles.scroll} contentContainerStyle={[styles.page, compact && styles.compactPadding]}>
          {screen === "home" ? (
            <>
              <View style={styles.intro}>
                <Heading title="Review a delivery" large={!compact} />
                <Text style={styles.body}>Choose a clip from your nets session or record one on your phone.</Text>
                <Action label="Start a review" onPress={() => setScreen("setup")} />
                <Text style={styles.helper}>Your clip stays on your device.</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Open left-arm practice delivery" onPress={openExample}
                style={({ pressed }) => [styles.heroMedia, pressed && styles.dim]}>
                <Image source={require("./assets/example.jpg")} style={styles.heroImage} accessibilityLabel="Left-arm bowler in the practice nets" />
                <View style={styles.heroCaption}>
                  <Text style={styles.exampleTitle}>Practice delivery</Text>
                  <Text style={styles.heroCaptionText}>Open example  ›</Text>
                </View>
              </Pressable>
            </>
          ) : screen === "setup" ? (
            <>
              <View style={styles.intro}>
                <Heading label="1 of 3 · Setup" title="Set up the delivery" />
                <Text style={styles.body}>Keep the camera still. Film from the side with the bowling arm and ball in view.</Text>
              </View>
              <View style={styles.section}>
                <Text style={styles.label}>Bowling arm</Text>
                <View style={compact ? styles.stack : styles.row}>
                  {(["Right arm", "Left arm"] as const).map((option) => (
                    <Action key={option} label={option} selected={option === arm} secondary={option !== arm}
                      grow={!compact} onPress={() => setArm(option)} />
                  ))}
                </View>
              </View>
              <View style={styles.summary}>
                <Text style={styles.label}>Before you press record</Text>
                <Text style={styles.body}>Use good light and a steady support. Include the final approach, front-foot landing and a few follow-through steps.</Text>
              </View>
              <View style={styles.footer}>
                <Action label={clip ? "Back to clip →" : "Choose a clip →"} onPress={() => setScreen("review")} />
              </View>
            </>
          ) : clip ? (
            <ClipReview key={clip.uri} clip={clip} arm={arm} compact={compact}
              onMarks={(marks) => setClip({ ...clip, marks })}
              onChangeClip={() => setClip(undefined)} />
          ) : (
            <>
              <View style={styles.intro}>
                <Heading label={`2 of 3 · ${arm}`} title="Add your delivery" />
                <Text style={styles.body}>Use one clip up to 30 seconds. Niri keeps it on your phone.</Text>
              </View>
              <View style={styles.stack}>
                <Action label="Choose from gallery" onPress={() => void pick(false)} disabled={opening} />
                <Action label="Record a delivery" onPress={() => void pick(true)} disabled={opening} secondary />
                <Action label="Use the practice example" onPress={openExample} disabled={opening} secondary />
                {opening && <Text style={styles.body} accessibilityLiveRegion="polite">Opening video picker…</Text>}
                {pickerError !== "" && <Text style={styles.error} accessibilityLiveRegion="polite">{pickerError}</Text>}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function ClipReview({ clip, arm, compact, onMarks, onChangeClip }: {
  clip: Clip; arm: Arm; compact: boolean; onMarks: (marks: Marks) => void; onChangeClip: () => void;
}) {
  const { height } = useWindowDimensions();
  const player = useVideoPlayer(clip.uri, (video) => {
    video.timeUpdateEventInterval = 0.05;
    video.seekTolerance = { toleranceBefore: 0, toleranceAfter: 0 };
  });
  const { status } = useEvent(player, "statusChange", { status: player.status });
  const { isPlaying } = useEvent(player, "playingChange", { isPlaying: player.playing });
  const { playbackRate } = useEvent(player, "playbackRateChange", { playbackRate: player.playbackRate });
  const currentTime = useEvent(player, "timeUpdate")?.currentTime ?? player.currentTime;
  const [markError, setMarkError] = useState<{ moment: Moment; text: string }>();
  const duration = player.duration;
  const tooLong = duration > MAX_SECONDS;
  const ready = status === "readyToPlay" && Number.isFinite(duration) && duration > 0 && !tooLong;
  const complete = clip.marks.horizontal !== undefined && clip.marks.release !== undefined;
  useEventListener(player, "playingChange", ({ isPlaying: playing }) => {
    if (playing && player.duration > MAX_SECONDS) player.pause();
  });

  function seek(time: number) {
    player.pause();
    player.currentTime = Math.max(0, Math.min(duration, time));
    setMarkError(undefined);
  }

  function mark(moment: Moment) {
    const marks = setMoment(clip.marks, moment, player.currentTime, duration);
    if (!marks) {
      setMarkError({ moment, text: moment === "release" ? "Move to a point after arm horizontal." : "Move to a point before ball release." });
      return;
    }
    onMarks(marks);
    setMarkError(undefined);
  }

  return (
    <>
      <Heading label={`3 of 3 · ${arm}`} title="Mark two frames" />
      <View style={styles.player}>
        <VideoView style={[styles.video, { maxHeight: Math.min(320, height * 0.4) }]} player={player}
          nativeControls={!tooLong} contentFit="contain" />
        {ready && (
          <View style={styles.playerControls}>
            <Text style={styles.time}>{formatTime(currentTime)} / {formatTime(duration)}</Text>
            <View style={styles.row}>
              <Action label="−0.05 s" accessibilityLabel="Back 0.05 seconds" onPress={() => seek(player.currentTime - 0.05)} secondary grow />
              <Action label="+0.05 s" accessibilityLabel="Forward 0.05 seconds" onPress={() => seek(player.currentTime + 0.05)} secondary grow />
              <Action label={playbackRate === 1 ? "1×" : "½×"}
                accessibilityLabel={playbackRate === 1 ? "Normal speed. Switch to half speed." : "Half speed. Switch to normal speed."}
                onPress={() => { player.playbackRate = playbackRate === 1 ? 0.5 : 1; }} secondary grow />
            </View>
          </View>
        )}
      </View>
      {status === "error" || tooLong ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {tooLong ? "This clip is longer than 30 seconds. Choose a shorter delivery." : "This video could not be played. Try an H.264 MP4 from your gallery."}
        </Text>
      ) : !ready ? (
        <Text style={styles.body} accessibilityLiveRegion="polite">Loading clip…</Text>
      ) : (
        <>
          <Text style={styles.body}>Pause at each moment, then mark it. Use the time buttons to fine-tune the position.</Text>
          {moments.map(([moment, label]) => {
            const time = clip.marks[moment];
            return (
              <View key={moment} style={styles.moment}>
                <View style={styles.momentHeader}>
                  <Text style={[styles.label, styles.momentLabel]}>{label}</Text>
                  {time !== undefined && <Text style={styles.time}>{formatTime(time)}</Text>}
                </View>
                <View style={compact ? styles.stack : styles.row}>
                  <Action label={time === undefined ? "Mark here" : "Update mark"}
                    accessibilityLabel={`${time === undefined ? "Mark" : "Update"} ${label.toLowerCase()}`}
                    onPress={() => mark(moment)} disabled={isPlaying || (moment === "release" && clip.marks.horizontal === undefined)}
                    secondary={time !== undefined} grow={!compact} />
                  {time !== undefined && <Action label="Jump to mark" accessibilityLabel={`Jump to ${label.toLowerCase()}`}
                    onPress={() => seek(time)} secondary grow={!compact} />}
                </View>
                {markError?.moment === moment && <Text style={styles.error} accessibilityLiveRegion="polite">{markError.text}</Text>}
              </View>
            );
          })}
          {complete && (
            <View style={styles.summary}>
              <Text style={styles.label}>Review window marked</Text>
              <Text style={styles.body}>Use the two marks to review the clip with your coach. This manual review does not measure elbow extension or give an ICC assessment.</Text>
              <Action label="Clear marks" onPress={() => { onMarks({}); setMarkError(undefined); }} secondary />
            </View>
          )}
        </>
      )}
      {clip.example && <View style={styles.summary}>
        <Text style={styles.label}>Practice example</Text>
        <Text style={styles.body}>The elbow is obscured in this view. Use this clip to practice marking the events with your coach.</Text>
        <Action label="Footage credit ↗" onPress={() => void Linking.openURL("https://commons.wikimedia.org/wiki/File:PCAPH_vs_CERN_CC_-_20140911_-_Bowling_training_3.webm")} secondary />
      </View>}
      <Action label="Choose a different clip" onPress={onChangeClip} secondary />
    </>
  );
}

function Heading({ label, title, large = false }: { label?: string; title: string; large?: boolean }) {
  return (
    <View style={styles.heading}>
      {label && <Text style={styles.kicker}>{label}</Text>}
      <Text accessibilityRole="header" textBreakStrategy="balanced" style={[styles.title, large && styles.heroTitle]}>{title}</Text>
    </View>
  );
}

function Action({ label, accessibilityLabel, onPress, secondary = false, disabled = false, selected, grow = false }: {
  label: string; accessibilityLabel?: string; onPress: () => void;
  secondary?: boolean; disabled?: boolean; selected?: boolean; grow?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ disabled, selected }}
      disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, grow && styles.grow, secondary && styles.secondary, (disabled || pressed) && styles.dim]}>
      <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{label}</Text>
    </Pressable>
  );
}

const paper = "#fcf6f1";
const ink = "#302222";
const cricketRed = "#bb2032";
const rule = "#dccbc6";

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: paper },
  header: { borderBottomWidth: 1, borderBottomColor: rule, backgroundColor: "#fffdf9" },
  headerInner: {
    width: "100%", maxWidth: 600, alignSelf: "center", paddingHorizontal: 20, paddingVertical: 6,
    minHeight: 60, flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8,
  },
  scroll: { flex: 1 },
  page: {
    flexGrow: 1, width: "100%", maxWidth: 600, alignSelf: "center",
    paddingHorizontal: 20, paddingTop: 24, paddingBottom: 24, gap: 20,
  },
  compactPadding: { paddingHorizontal: 14 },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  mark: { width: 36, height: 36 },
  brandName: { color: ink, fontWeight: "800", fontSize: 30 },
  brandDot: { color: cricketRed },
  intro: { gap: 16 },
  heading: { gap: 4 },
  kicker: { color: cricketRed, fontSize: 12, fontWeight: "800" },
  title: { color: ink, fontSize: 42, fontFamily: "NiriDisplay" },
  heroTitle: { fontSize: 52, lineHeight: 58 },
  body: { color: "#654649", fontSize: 16, lineHeight: 23 },
  label: { color: ink, fontSize: 16, fontWeight: "700" },
  section: { gap: 12, paddingVertical: 8 },
  stack: { gap: 8 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  grow: { flexGrow: 1, flexBasis: 72 },
  footer: { marginTop: "auto", paddingTop: 4 },
  button: {
    minHeight: 52, maxWidth: "100%", backgroundColor: cricketRed, borderWidth: 1, borderColor: cricketRed, borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12, justifyContent: "center", alignItems: "center",
  },
  buttonText: { color: "#FFFDF9", fontSize: 15, fontWeight: "700", textAlign: "center" },
  secondary: { backgroundColor: "#fffdf9", borderColor: rule },
  secondaryText: { color: ink },
  dim: { opacity: 0.5 },
  player: { borderWidth: 1, borderColor: rule, borderRadius: 16, overflow: "hidden", backgroundColor: "#fffdf9" },
  video: { width: "100%", aspectRatio: 4 / 3, backgroundColor: ink },
  playerControls: { gap: 6, padding: 8 },
  time: { color: cricketRed, fontSize: 14, fontWeight: "700", fontVariant: ["tabular-nums"] },
  moment: { borderTopWidth: 1, borderColor: rule, paddingVertical: 14, gap: 12 },
  momentHeader: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: 6 },
  momentLabel: { flexShrink: 1 },
  summary: { backgroundColor: "#f8e7e3", padding: 16, gap: 12, borderRadius: 16 },
  error: { color: "#922f24", fontSize: 15, lineHeight: 21 },
  helper: { color: "#705357", fontSize: 13, textAlign: "center" },
  heroMedia: { borderRadius: 16, overflow: "hidden", backgroundColor: "#7d1224" },
  heroImage: { width: "100%", height: undefined, aspectRatio: 16 / 9, resizeMode: "cover" },
  heroCaption: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "space-between", alignItems: "center", padding: 16 },
  exampleTitle: { color: paper, fontFamily: "NiriDisplay", fontSize: 28 },
  heroCaptionText: { color: "#ffd8c6", fontSize: 14, fontWeight: "700" },
});
