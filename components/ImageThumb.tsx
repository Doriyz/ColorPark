import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

export function ImageThumb(props: { uri: string; size?: number }) {
  const size = props.size ?? 56;
  return (
    <View style={[styles.frame, { width: size, height: size }]}>
      <Image
        source={{ uri: props.uri }}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#F3F4F6",
  },
});

