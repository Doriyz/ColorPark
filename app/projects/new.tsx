import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { LIMITS } from "../../constants/limits";
import { extractCandidateHexColors } from "../../features/colors/extract";
import { fallbackPalette, processHexColors } from "../../features/colors/process";
import { useProjectsStore } from "../../store/projectsStore";
import type { ProjectColor } from "../../types/domain";

type DraftColor = Pick<ProjectColor, "id" | "hex" | "name" | "sortOrder">;

export default function CreateProjectPage() {
  const createProject = useProjectsStore((s) => s.createProject);
  const [sourceImageUri, setSourceImageUri] = useState<string | null>(null);
  const [colors, setColors] = useState<DraftColor[]>([]);
  const [loadingColors, setLoadingColors] = useState(false);

  const orderedColors = useMemo(
    () => [...colors].sort((a, b) => a.sortOrder - b.sortOrder),
    [colors]
  );

  const canCreate =
    Boolean(sourceImageUri) && orderedColors.length >= LIMITS.projectColorsMin;

  async function pickSourceImage() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("需要相册权限", "请允许访问相册以选择灵感图。");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      // iOS 18 的 PHPicker 在单选模式下偶发“不显示完成按钮/无法退出”的表现；
      // 采用“多选但限制 1 张”可稳定显示右上角完成按钮。
      allowsMultipleSelection: true,
      selectionLimit: 1,
      quality: 1,
    });

    if (result.canceled) return;
    const asset = result.assets?.[0];
    if (!asset?.uri) return;

    setSourceImageUri(asset.uri);
    await regenerateColors(asset.uri);
  }

  async function regenerateColors(uri: string) {
    setLoadingColors(true);
    try {
      const candidates = await extractCandidateHexColors(uri);
      const processed = processHexColors(candidates);
      const used = processed.length > 0 ? processed : fallbackPalette();

      setColors(
        used.map((c, idx) => ({
          id: String(idx) + ":" + c.hex,
          hex: c.hex,
          name: c.name,
          sortOrder: idx,
        }))
      );
    } catch {
      const used = fallbackPalette();
      setColors(
        used.map((c, idx) => ({
          id: String(idx) + ":" + c.hex,
          hex: c.hex,
          name: c.name,
          sortOrder: idx,
        }))
      );
    } finally {
      setLoadingColors(false);
    }
  }

  function removeColor(colorId: string) {
    setColors((prev) => {
      const next = prev
        .filter((c) => c.id !== colorId)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((c, idx) => ({ ...c, sortOrder: idx }));
      return next;
    });
  }

  function moveColor(colorId: string, direction: "up" | "down") {
    setColors((prev) => {
      const ordered = [...prev].sort((a, b) => a.sortOrder - b.sortOrder);
      const idx = ordered.findIndex((c) => c.id === colorId);
      if (idx < 0) return prev;
      const swapWith = direction === "up" ? idx - 1 : idx + 1;
      if (swapWith < 0 || swapWith >= ordered.length) return prev;
      const next = [...ordered];
      const tmp = next[idx];
      next[idx] = next[swapWith];
      next[swapWith] = tmp;
      return next.map((c, i) => ({ ...c, sortOrder: i }));
    });
  }

  async function onCreate() {
    if (!sourceImageUri) return;
    const palette = orderedColors.map((c) => ({ hex: c.hex, name: c.name }));

    if (palette.length < LIMITS.projectColorsMin) {
      Alert.alert("颜色数量不足", `请至少保留 ${LIMITS.projectColorsMin} 种颜色。`);
      return;
    }

    const projectId = await createProject({
      sourceImageUri,
      colors: palette,
    });

    router.replace(`/projects/${projectId}`);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <Text style={styles.sectionTitle}>1. 上传灵感图</Text>
        {sourceImageUri ? (
          <View style={styles.sourceImageFrame}>
            <Image
              source={{ uri: sourceImageUri }}
              style={StyleSheet.absoluteFillObject}
              contentFit="cover"
            />
          </View>
        ) : (
          <View style={styles.sourceImagePlaceholder}>
            <Text style={styles.placeholderText}>尚未选择图片</Text>
          </View>
        )}

        <View style={{ height: 12 }} />
        <Button
          label={sourceImageUri ? "重新选择图片" : "选择图片"}
          onPress={pickSourceImage}
        />
      </Card>

      <View style={{ height: 12 }} />

      <Card>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>2. 调整目标色板</Text>
          {loadingColors ? (
            <View style={styles.loadingInline}>
              <ActivityIndicator />
              <Text style={styles.loadingText}>识别中</Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.hint}>
          支持删除与调整顺序。MVP 先不做复杂颜色编辑器。
        </Text>

        <View style={{ height: 10 }} />

        {orderedColors.length === 0 ? (
          <Text style={styles.placeholderText}>请选择图片后生成色板</Text>
        ) : (
          <View style={{ gap: 10 }}>
            {orderedColors.map((c, idx) => (
              <View key={c.id} style={styles.colorRow}>
                <View style={[styles.swatch, { backgroundColor: c.hex }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.colorName}>{c.name}</Text>
                  <Text style={styles.colorHex}>{c.hex.toUpperCase()}</Text>
                </View>

                <View style={styles.actions}>
                  <SmallAction
                    label="上移"
                    disabled={idx === 0}
                    onPress={() => moveColor(c.id, "up")}
                  />
                  <SmallAction
                    label="下移"
                    disabled={idx === orderedColors.length - 1}
                    onPress={() => moveColor(c.id, "down")}
                  />
                  <SmallAction
                    label="删除"
                    danger
                    onPress={() => removeColor(c.id)}
                  />
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 14 }} />
        <Button
          label={`确认创建（至少 ${LIMITS.projectColorsMin} 色）`}
          onPress={onCreate}
          disabled={!canCreate}
        />
      </Card>
    </ScrollView>
  );
}

function SmallAction(props: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled}
      style={({ pressed }) => [
        styles.smallAction,
        props.danger ? styles.smallActionDanger : null,
        props.disabled ? { opacity: 0.35 } : null,
        pressed && !props.disabled ? { opacity: 0.8 } : null,
      ]}
    >
      <Text style={[styles.smallActionText, props.danger ? { color: "#991B1B" } : null]}>
        {props.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
    paddingBottom: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },
  hint: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 18,
    color: "#6B7280",
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  loadingInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  loadingText: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
  },
  sourceImageFrame: {
    marginTop: 12,
    width: "100%",
    aspectRatio: 1.6,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
  },
  sourceImagePlaceholder: {
    marginTop: 12,
    width: "100%",
    aspectRatio: 1.6,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: {
    fontSize: 13,
    color: "#9CA3AF",
    fontWeight: "600",
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  swatch: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0,0,0,0.12)",
  },
  colorName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#111827",
  },
  colorHex: {
    marginTop: 2,
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  smallAction: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  smallActionDanger: {
    borderColor: "rgba(153,27,27,0.25)",
    backgroundColor: "rgba(153,27,27,0.06)",
  },
  smallActionText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#111827",
  },
});

