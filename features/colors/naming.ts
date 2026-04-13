export function nameColorZh(hex: string): string {
  // MVP：简单映射 + fallback
  const h = hex.toUpperCase();

  const table: Record<string, string> = {
    "#FFFFFF": "奶油白",
    "#F5F5F5": "奶油白",
    "#111827": "夜幕黑",
    "#000000": "夜幕黑",
    "#EF4444": "莓果红",
    "#F97316": "落日橙",
    "#F59E0B": "琥珀金",
    "#EAB308": "柠檬黄",
    "#22C55E": "森林绿",
    "#10B981": "薄荷绿",
    "#3B82F6": "晴空蓝",
    "#6366F1": "雾霾蓝",
    "#A855F7": "薰衣紫",
    "#EC4899": "樱花粉",
    "#8B5CF6": "紫罗兰",
    "#991B1B": "酒红",
  };

  return table[h] ?? "未知色";
}

