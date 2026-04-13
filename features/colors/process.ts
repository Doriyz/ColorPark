import { LIMITS } from "../../constants/limits";
import { nameColorZh } from "./naming";

function normalizeHex(input: string): string | null {
  const raw = input.trim().toUpperCase();
  const hex = raw.startsWith("#") ? raw : `#${raw}`;
  if (!/^#[0-9A-F]{6}$/.test(hex)) return null;
  return hex;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const v = hex.replace("#", "");
  const r = parseInt(v.slice(0, 2), 16);
  const g = parseInt(v.slice(2, 4), 16);
  const b = parseInt(v.slice(4, 6), 16);
  return { r, g, b };
}

function rgbToHsl({ r, g, b }: { r: number; g: number; b: number }) {
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  const d = max - min;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case rr:
        h = ((gg - bb) / d) % 6;
        break;
      case gg:
        h = (bb - rr) / d + 2;
        break;
      default:
        h = (rr - gg) / d + 4;
        break;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s, l };
}

function colorDistance(a: string, b: string): number {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const dr = A.r - B.r;
  const dg = A.g - B.g;
  const db = A.b - B.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

export function processHexColors(input: string[]): Array<{ hex: string; name: string }> {
  const normalized = input
    .map(normalizeHex)
    .filter((x): x is string => Boolean(x));

  // 去重（完全相同）
  const uniq: string[] = [];
  for (const hex of normalized) {
    if (!uniq.includes(hex)) uniq.push(hex);
  }

  // 过滤“脏灰/低饱和”倾向：饱和度太低且亮度中间段容易显脏
  const filtered = uniq.filter((hex) => {
    const hsl = rgbToHsl(hexToRgb(hex));
    if (hsl.s < 0.08 && hsl.l > 0.2 && hsl.l < 0.85) return false;
    return true;
  });

  // 合并相近色：按出现顺序保留代表色
  const merged: string[] = [];
  const threshold = 26; // MVP：经验阈值，后续可调
  for (const hex of filtered) {
    const tooClose = merged.some((m) => colorDistance(m, hex) < threshold);
    if (!tooClose) merged.push(hex);
  }

  // 最终裁剪到 4-8
  let output = merged.slice(0, LIMITS.projectColorsMax);
  if (output.length < LIMITS.projectColorsMin) {
    // 不足时用原始 uniq 补齐（尽量保证可创建）
    for (const hex of uniq) {
      if (output.length >= LIMITS.projectColorsMin) break;
      if (!output.includes(hex)) output.push(hex);
    }
  }

  return output.slice(0, LIMITS.projectColorsMax).map((hex) => ({
    hex,
    name: nameColorZh(hex),
  }));
}

export function fallbackPalette(): Array<{ hex: string; name: string }> {
  return processHexColors([
    "#111827",
    "#F5F5F5",
    "#F97316",
    "#22C55E",
    "#3B82F6",
    "#A855F7",
  ]);
}

