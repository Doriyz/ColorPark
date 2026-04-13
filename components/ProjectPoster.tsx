import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import type { Project } from "../types/domain";

export function ProjectPoster(props: { project: Project }) {
  const { project } = props;
  const colors = project.colors.slice().sort((a, b) => a.sortOrder - b.sortOrder);
  const date = new Date(project.createdAt).toLocaleDateString();

  return (
    <View style={styles.poster}>
      <View style={styles.header}>
        <Text style={styles.title}>{project.title}</Text>
        <Text style={styles.subtitle}>导出于 {new Date().toLocaleString()}</Text>
      </View>

      <View style={styles.heroFrame}>
        <Image
          source={{ uri: project.sourceImageUri }}
          style={StyleSheet.absoluteFillObject}
          contentFit="cover"
        />
        <View style={styles.heroOverlay} />
        <View style={styles.heroMeta}>
          <Text style={styles.heroMetaText}>灵感图 · {date}</Text>
        </View>
      </View>

      <View style={styles.palette}>
        {colors.map((c) => (
          <View key={c.id} style={styles.paletteItem}>
            <View style={[styles.swatch, { backgroundColor: c.hex }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.colorName} numberOfLines={1}>
                {c.name}
              </Text>
              <Text style={styles.colorHex} numberOfLines={1}>
                {c.hex.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.photoCount}>{c.photos.length}</Text>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {colors.map((c) => (
          <View key={c.id} style={styles.gridRow}>
            <View style={[styles.gridLabelSwatch, { backgroundColor: c.hex }]} />
            <Text style={styles.gridLabel} numberOfLines={1}>
              {c.name}
            </Text>
            <View style={styles.gridPhotos}>
              {c.photos.slice(0, 3).map((p) => (
                <View key={p.id} style={styles.thumbFrame}>
                  <Image source={{ uri: p.uri }} style={StyleSheet.absoluteFillObject} contentFit="cover" />
                </View>
              ))}
              {c.photos.length === 0 ? <Text style={styles.noPhoto}>未上传</Text> : null}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>ColorPark · 颜色采集记录</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  poster: {
    width: 1080,
    backgroundColor: "#0B1220",
    padding: 48,
    gap: 22,
  },
  header: {
    gap: 6,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 44,
    fontWeight: "900",
    letterSpacing: 0.2,
  },
  subtitle: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 18,
    fontWeight: "600",
  },
  heroFrame: {
    width: "100%",
    height: 540,
    borderRadius: 36,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.18)",
  },
  heroMeta: {
    position: "absolute",
    left: 24,
    bottom: 24,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "rgba(17,24,39,0.75)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.18)",
  },
  heroMetaText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  palette: {
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.12)",
    padding: 18,
    gap: 12,
  },
  paletteItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0,0,0,0.25)",
  },
  colorName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "900",
  },
  colorHex: {
    marginTop: 2,
    color: "rgba(255,255,255,0.72)",
    fontSize: 14,
    fontWeight: "700",
  },
  photoCount: {
    minWidth: 40,
    textAlign: "right",
    color: "rgba(255,255,255,0.88)",
    fontSize: 20,
    fontWeight: "900",
  },
  grid: {
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(255,255,255,0.12)",
    padding: 18,
    gap: 14,
  },
  gridRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  gridLabelSwatch: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0,0,0,0.25)",
  },
  gridLabel: {
    width: 140,
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  gridPhotos: {
    flex: 1,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  thumbFrame: {
    width: 140,
    height: 140,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  noPhoto: {
    color: "rgba(255,255,255,0.55)",
    fontSize: 14,
    fontWeight: "700",
  },
  footer: {
    alignItems: "center",
    paddingTop: 6,
  },
  footerText: {
    color: "rgba(255,255,255,0.6)",
    fontSize: 14,
    fontWeight: "700",
  },
});

