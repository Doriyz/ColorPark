import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { Link, useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
import ViewShot from "react-native-view-shot";
import { useRef, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "../../components/ui/Card";
import { ColorSwatchRow } from "../../components/ColorSwatchRow";
import { ImageThumb } from "../../components/ImageThumb";
import { ProjectPoster } from "../../components/ProjectPoster";
import { LIMITS } from "../../constants/limits";
import { progressOfProject } from "../../features/projects/model";
import { useProjectsStore } from "../../store/projectsStore";

export default function ProjectDetailPage() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const project = useProjectsStore((s) => (projectId ? s.projectsById[projectId] : undefined));
  const addProjectColorPhoto = useProjectsStore((s) => s.addProjectColorPhoto);
  const removeProjectColorPhoto = useProjectsStore((s) => s.removeProjectColorPhoto);
  const setProjectColorCompleted = useProjectsStore((s) => s.setProjectColorCompleted);
  const posterRef = useRef<ViewShot>(null);
  const [exporting, setExporting] = useState(false);

  if (!project) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>项目不存在或已被删除</Text>
        <Link href="/" style={styles.link}>
          返回首页
        </Link>
      </View>
    );
  }

  const progress = progressOfProject(project);

  async function pickPhotoForColor(colorId: string) {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("需要相册权限", "请允许访问相册以选择照片。");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsMultipleSelection: true,
      selectionLimit: 1,
      quality: 1,
    });

    if (result.canceled) return;
    const asset = result.assets?.[0];
    if (!asset?.uri) return;
    if (!project) return;
    await addProjectColorPhoto({ projectId: project.id, colorId, uri: asset.uri });
  }

  async function toggleCompleted(colorId: string, next: boolean) {
    if (!project) return;
    await setProjectColorCompleted({ projectId: project.id, colorId, isCompleted: next });
  }

  async function exportPoster() {
    if (!project) return;
    if (exporting) return;
    setExporting(true);
    try {
      const uri = await posterRef.current?.capture?.();
      if (!uri) {
        Alert.alert("导出失败", "未能生成海报图片。");
        return;
      }

      // iOS（尤其是模拟器）对 tmp/ReactNative 目录的 file provider 解析不稳定；
      // 复制到 cacheDirectory 后再分享更稳。
      const base = FileSystem.cacheDirectory;
      if (!base) {
        Alert.alert("导出失败", "无法获取缓存目录（cacheDirectory）。");
        return;
      }
      const outUri = `${base}colorpark-poster-${Date.now()}.png`;
      await FileSystem.copyAsync({ from: uri, to: outUri });

      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert("导出完成", `已生成海报：\n${outUri}`);
        return;
      }
      await Sharing.shareAsync(outUri, {
        mimeType: "image/png",
        dialogTitle: "导出海报",
      });
    } catch (e: any) {
      Alert.alert("导出失败", String(e?.message ?? e));
    } finally {
      setExporting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <View style={styles.imageFrame}>
          <Image
            source={{ uri: project.sourceImageUri }}
            style={StyleSheet.absoluteFillObject}
            contentFit="cover"
          />
        </View>

        <View style={{ height: 12 }} />
        <Text style={styles.title}>{project.title}</Text>
        <Text style={styles.meta}>
          进度 {progress.completedCount}/{progress.total}
          {project.status === "completed" ? " · 已完成" : ""}
        </Text>

        <View style={{ height: 12 }} />
        <ColorSwatchRow colors={project.colors} />
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>导出海报</Text>
        <Text style={styles.sectionHint}>
          一键生成包含灵感图、色板与采集照片的海报图片。
        </Text>
        <View style={{ height: 12 }} />
        <Pressable
          onPress={exportPoster}
          disabled={exporting}
          style={[styles.exportButton, exporting ? styles.exportButtonDisabled : null]}
        >
          <Text style={styles.exportButtonText}>{exporting ? "导出中…" : "导出海报"}</Text>
        </Pressable>
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>采集颜色照片</Text>
        <Text style={styles.sectionHint}>
          每个目标色最多 {LIMITS.colorPhotosMax} 张。至少上传 1 张后可标记为完成。
        </Text>

        <View style={{ height: 12 }} />

        <View style={{ gap: 12 }}>
          {project.colors
            .slice()
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((c) => {
              const disabledAdd = c.photos.length >= LIMITS.colorPhotosMax;
              const canComplete = c.photos.length > 0;
              return (
                <View key={c.id} style={styles.colorCard}>
                  <View style={styles.colorHeader}>
                    <View style={styles.colorTitleRow}>
                      <View style={[styles.swatch, { backgroundColor: c.hex }]} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.colorName}>{c.name}</Text>
                        <Text style={styles.colorMeta}>
                          {c.hex.toUpperCase()} · {c.photos.length}/{LIMITS.colorPhotosMax}
                        </Text>
                      </View>
                    </View>

                    <Pressable
                      onPress={() => pickPhotoForColor(c.id)}
                      disabled={disabledAdd}
                      style={[styles.addButton, disabledAdd ? styles.addButtonDisabled : null]}
                    >
                      <Text style={styles.addButtonText}>{disabledAdd ? "已满" : "添加"}</Text>
                    </Pressable>
                  </View>

                  {c.photos.length > 0 ? (
                    <>
                      <View style={{ height: 10 }} />
                      <View style={styles.photosRow}>
                        {c.photos.map((p) => (
                          <Pressable
                            key={p.id}
                            onLongPress={() => {
                              Alert.alert("删除这张照片？", "删除后不可恢复。", [
                                { text: "取消", style: "cancel" },
                                {
                                  text: "删除",
                                  style: "destructive",
                                  onPress: () =>
                                    void removeProjectColorPhoto({
                                      projectId: project.id,
                                      colorId: c.id,
                                      photoId: p.id,
                                    }),
                                },
                              ]);
                            }}
                          >
                            <ImageThumb uri={p.uri} />
                          </Pressable>
                        ))}
                      </View>
                    </>
                  ) : (
                    <Text style={styles.emptyPhotos}>还没有上传照片</Text>
                  )}

                  <View style={{ height: 10 }} />
                  <Pressable
                    onPress={() => toggleCompleted(c.id, !c.isCompleted)}
                    disabled={!canComplete}
                    style={[
                      styles.completeButton,
                      c.isCompleted ? styles.completeButtonOn : null,
                      !canComplete ? styles.completeButtonDisabled : null,
                    ]}
                  >
                    <Text style={styles.completeButtonText}>
                      {c.isCompleted ? "已完成" : "标记完成"}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
        </View>
      </Card>

      {/* 隐藏渲染的海报内容，仅用于截图导出 */}
      <View style={styles.posterHidden} pointerEvents="none">
        <ViewShot ref={posterRef} options={{ format: "png", quality: 1, result: "tmpfile" }}>
          <ProjectPoster project={project} />
        </ViewShot>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 28,
    gap: 12,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 16,
    backgroundColor: "#F9FAFB",
  },
  muted: {
    color: "#6B7280",
    fontWeight: "600",
  },
  link: {
    color: "#111827",
    fontWeight: "800",
  },
  imageFrame: {
    width: "100%",
    aspectRatio: 1.6,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
  },
  title: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
  },
  meta: {
    marginTop: 6,
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#111827",
  },
  sectionHint: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    color: "#6B7280",
    fontWeight: "600",
  },
  exportButton: {
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    backgroundColor: "#111827",
  },
  exportButtonDisabled: {
    opacity: 0.6,
  },
  exportButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 14,
  },
  posterHidden: {
    position: "absolute",
    left: -9999,
    top: 0,
    width: 1080,
    height: 1920,
    opacity: 0,
  },
  colorCard: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    padding: 12,
  },
  colorHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  colorTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  swatch: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0,0,0,0.12)",
  },
  colorName: {
    fontSize: 14,
    fontWeight: "900",
    color: "#111827",
  },
  colorMeta: {
    marginTop: 2,
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "600",
  },
  addButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "#111827",
  },
  addButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 12,
  },
  photosRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  emptyPhotos: {
    marginTop: 10,
    fontSize: 12,
    color: "#9CA3AF",
    fontWeight: "600",
  },
  completeButton: {
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E5E7EB",
  },
  completeButtonOn: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  completeButtonDisabled: {
    opacity: 0.45,
  },
  completeButtonText: {
    fontWeight: "900",
    color: "#111827",
  },
});

