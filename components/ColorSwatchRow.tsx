import { StyleSheet, Text, View } from "react-native";
import type { ProjectColor } from "../types/domain";

export function ColorSwatchRow(props: { colors: ProjectColor[] }) {
  const colors = props.colors.slice().sort((a, b) => a.sortOrder - b.sortOrder);
  return (
    <View style={styles.row}>
      {colors.map((c) => (
        <View key={c.id} style={styles.item}>
          <View style={[styles.swatch, { backgroundColor: c.hex }]} />
          <Text numberOfLines={1} style={styles.label}>
            {c.name}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0,0,0,0.12)",
  },
  label: {
    maxWidth: 96,
    fontSize: 12,
    color: "#111827",
  },
});

