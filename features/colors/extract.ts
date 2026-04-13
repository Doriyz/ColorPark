export async function extractCandidateHexColors(
  uri: string
): Promise<string[]> {
  // `react-native-image-colors` 需要原生模块；在 Expo Go 等环境里可能不存在。
  // 用动态加载避免在 import 阶段直接崩溃，保证页面仍可用（后续会走 fallbackPalette）。
  let ImageColors: any;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    ImageColors = require("react-native-image-colors")?.default ?? require("react-native-image-colors");
  } catch {
    return [];
  }

  const result = await ImageColors.getColors(uri, {
    fallback: "#000000",
    cache: true,
    key: uri,
  });

  // result 的 shape 随平台变化，这里做最保守的兼容读取
  const candidates: Array<string | undefined> = [];

  if ("dominant" in result) candidates.push(result.dominant);
  if ("average" in result) candidates.push((result as any).average);
  if ("background" in result) candidates.push((result as any).background);
  if ("primary" in result) candidates.push((result as any).primary);
  if ("secondary" in result) candidates.push((result as any).secondary);
  if ("detail" in result) candidates.push((result as any).detail);
  // Android/Web 都会给出 vibrant/muted 一组（字段名一致），iOS 则是 background/primary/secondary/detail。
  if ("platform" in result && ["android", "web"].includes((result as any).platform)) {
    candidates.push((result as any).vibrant);
    candidates.push((result as any).darkVibrant);
    candidates.push((result as any).lightVibrant);
    candidates.push((result as any).muted);
    candidates.push((result as any).darkMuted);
    candidates.push((result as any).lightMuted);
  }

  return candidates
    .filter(Boolean)
    .map((c) => String(c))
    .map((hex) => (hex.startsWith("#") ? hex : `#${hex}`));
}

