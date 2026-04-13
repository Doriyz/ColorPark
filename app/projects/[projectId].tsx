import { Image } from "expo-image";
import { Link, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "../../components/ui/Card";
import { ColorSwatchRow } from "../../components/ColorSwatchRow";
import { progressOfProject } from "../../features/projects/model";
import { useProjectsStore } from "../../store/projectsStore";

export default function ProjectDetailPage() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const project = useProjectsStore((s) => (projectId ? s.projectsById[projectId] : undefined));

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

      <Text style={styles.note}>
        详情页与“上传完成颜色 / 导出海报”将在下一阶段接入。当前先用于验证创建与持久化链路。
      </Text>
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
  note: {
    fontSize: 12,
    lineHeight: 18,
    color: "#9CA3AF",
    textAlign: "center",
    paddingHorizontal: 18,
  },
});

