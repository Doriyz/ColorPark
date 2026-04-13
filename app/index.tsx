import { router } from "expo-router";
import { Pressable, SectionList, StyleSheet, Text, View } from "react-native";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { ImageThumb } from "../components/ImageThumb";
import { ColorSwatchRow } from "../components/ColorSwatchRow";
import { progressOfProject } from "../features/projects/model";
import { useProjectsStore } from "../store/projectsStore";
import type { Project } from "../types/domain";

type Section = { title: string; data: Project[] };

export default function ProjectsListPage() {
  const projectsById = useProjectsStore((s) => s.projectsById);
  const order = useProjectsStore((s) => s.projectOrder);

  const projects = order.map((id) => projectsById[id]).filter(Boolean);
  const active = projects.filter((p) => p.status === "active");
  const completed = projects.filter((p) => p.status === "completed");

  const sections: Section[] = [];
  if (active.length > 0) sections.push({ title: "进行中", data: active });
  if (completed.length > 0) sections.push({ title: "已完成", data: completed });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.h1}>项目</Text>
        <Button
          label="创建新项目"
          onPress={() => router.push("/projects/new")}
        />
      </View>

      {projects.length === 0 ? (
        <Card style={{ padding: 18 }}>
          <Text style={styles.emptyTitle}>开始你的第一次色彩漫步</Text>
          <Text style={styles.emptyDesc}>
            上传一张灵感图，生成目标色板，然后外出采集对应色彩照片。
          </Text>
          <View style={{ height: 12 }} />
          <Button label="创建项目" onPress={() => router.push("/projects/new")} />
        </Card>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={{ paddingBottom: 16 }}
          renderSectionHeader={({ section }) => (
            <Text style={styles.sectionTitle}>{section.title}</Text>
          )}
          renderItem={({ item }) => <ProjectCard project={item} />}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          SectionSeparatorComponent={() => <View style={{ height: 18 }} />}
        />
      )}

      <Text style={styles.riskTip}>
        当前版本数据仅保存在本机，删除 app 或更换设备可能导致数据丢失
      </Text>
    </View>
  );
}

function ProjectCard(props: { project: Project }) {
  const { project } = props;
  const progress = progressOfProject(project);
  const ratioText = `${progress.completedCount}/${progress.total}`;

  return (
    <Pressable
      onPress={() => router.push(`/projects/${project.id}`)}
      style={({ pressed }) => [pressed ? { opacity: 0.9 } : null]}
    >
      <Card>
        <View style={styles.cardTopRow}>
          <ImageThumb uri={project.sourceImageUri} size={62} />
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.cardTitle}>
              {project.title}
            </Text>
            <Text style={styles.cardMeta}>
              {project.colors.length} 色 · 进度 {ratioText}
              {project.status === "completed" ? " · 已完成" : ""}
            </Text>
          </View>
        </View>
        <View style={{ height: 10 }} />
        <ColorSwatchRow colors={project.colors} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
  },
  h1: {
    fontSize: 22,
    fontWeight: "800",
    color: "#111827",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6B7280",
    marginBottom: 10,
    marginTop: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  emptyDesc: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: "#6B7280",
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#111827",
  },
  cardMeta: {
    marginTop: 4,
    fontSize: 13,
    color: "#6B7280",
  },
  riskTip: {
    marginTop: 10,
    marginBottom: 14,
    fontSize: 11,
    lineHeight: 16,
    color: "#9CA3AF",
    textAlign: "center",
  },
});

