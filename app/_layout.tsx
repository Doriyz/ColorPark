import "react-native-get-random-values";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { useHydrateProjects } from "../hooks/useHydrateProjects";

export default function RootLayout() {
  const hydrated = useHydrateProjects();

  if (!hydrated) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FFFFFF",
        }}
      >
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          contentStyle: { backgroundColor: "#F9FAFB" },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Colorpark 色彩公园" }} />
        <Stack.Screen name="projects/new" options={{ title: "创建项目" }} />
        <Stack.Screen name="projects/[projectId]" options={{ title: "项目详情" }} />
      </Stack>
    </>
  );
}

