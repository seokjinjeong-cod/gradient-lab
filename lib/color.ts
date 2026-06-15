// 색상 변환 & 조화 팔레트 생성 유틸 (순수 함수, 클라이언트 전용 의존 없음)

export interface HSL {
  h: number; // 0~360
  s: number; // 0~100
  l: number; // 0~100
}

export interface RGB {
  r: number; // 0~255
  g: number;
  b: number;
}

export type HarmonyType =
  | "analogous"
  | "triadic"
  | "complementary"
  | "splitComplementary"
  | "tetradic"
  | "monochrome";

export const HARMONY_LABELS: Record<HarmonyType, string> = {
  analogous: "유사색",
  triadic: "삼각",
  complementary: "보색",
  splitComplementary: "분할 보색",
  tetradic: "사각",
  monochrome: "단색조",
};

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export function hslToRgb({ h, s, l }: HSL): RGB {
  const sn = s / 100;
  const ln = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) =>
    ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return {
    r: Math.round(255 * f(0)),
    g: Math.round(255 * f(8)),
    b: Math.round(255 * f(4)),
  };
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (v: number) =>
    clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function hexToRgb(hex: string): RGB | null {
  const m = hex.trim().replace(/^#/, "");
  if (!/^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(m)) return null;
  const full =
    m.length === 3
      ? m
          .split("")
          .map((c) => c + c)
          .join("")
      : m;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

export function hexToHsl(hex: string): HSL | null {
  const rgb = hexToRgb(hex);
  return rgb ? rgbToHsl(rgb) : null;
}

// 대비를 위한 명도(루미넌스) — 텍스트 색(흰/검) 결정용
export function relativeLuminance({ r, g, b }: RGB): number {
  const ch = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function isLightHex(hex: string): boolean {
  const rgb = hexToRgb(hex);
  if (!rgb) return false;
  return relativeLuminance(rgb) > 0.42;
}

export function readableTextColor(hex: string): string {
  return isLightHex(hex) ? "#15151c" : "#ffffff";
}

const ALL_HARMONIES: HarmonyType[] = [
  "analogous",
  "triadic",
  "complementary",
  "splitComplementary",
  "tetradic",
  "monochrome",
];

export function randomHarmonyType(): HarmonyType {
  return ALL_HARMONIES[Math.floor(Math.random() * ALL_HARMONIES.length)];
}

const wrapHue = (h: number) => ((h % 360) + 360) % 360;

// 조화 알고리즘으로 5색 HSL 배열 생성
export function generateHarmony(
  type: HarmonyType,
  baseHue = Math.floor(Math.random() * 360),
): HSL[] {
  const count = 5;
  const baseSat = 55 + Math.floor(Math.random() * 30); // 55~85
  const baseLit = 48 + Math.floor(Math.random() * 16); // 48~64

  const jitter = (base: number, amt: number) =>
    clamp(base + (Math.random() * 2 - 1) * amt, 0, 100);

  let hues: number[] = [];
  switch (type) {
    case "analogous": {
      const step = 18 + Math.floor(Math.random() * 14); // 18~32
      hues = [-2, -1, 0, 1, 2].map((i) => wrapHue(baseHue + i * step));
      break;
    }
    case "triadic": {
      const anchors = [0, 120, 240].map((o) => wrapHue(baseHue + o));
      hues = [
        anchors[0],
        wrapHue(anchors[0] + 12),
        anchors[1],
        anchors[2],
        wrapHue(anchors[2] - 12),
      ];
      break;
    }
    case "complementary": {
      const comp = wrapHue(baseHue + 180);
      hues = [
        baseHue,
        wrapHue(baseHue + 14),
        wrapHue(baseHue - 14),
        comp,
        wrapHue(comp + 14),
      ];
      break;
    }
    case "splitComplementary": {
      hues = [
        baseHue,
        wrapHue(baseHue + 150),
        wrapHue(baseHue + 210),
        wrapHue(baseHue + 30),
        wrapHue(baseHue - 30),
      ];
      break;
    }
    case "tetradic": {
      hues = [
        baseHue,
        wrapHue(baseHue + 90),
        wrapHue(baseHue + 180),
        wrapHue(baseHue + 270),
        wrapHue(baseHue + 45),
      ];
      break;
    }
    case "monochrome": {
      hues = [0, 1, 2, 3, 4].map((i) => wrapHue(baseHue + (i - 2) * 6));
      break;
    }
  }

  // 명도/채도에 자연스러운 변주를 줘서 단조롭지 않게
  return Array.from({ length: count }, (_, i) => {
    const litCurve =
      type === "monochrome"
        ? 26 + (i * 50) / (count - 1) // 단색조는 명도 그라데이션
        : baseLit + (i % 2 === 0 ? 6 : -6);
    return {
      h: Math.round(hues[i] ?? baseHue),
      s: Math.round(jitter(baseSat, type === "monochrome" ? 8 : 14)),
      l: Math.round(clamp(litCurve + (Math.random() * 8 - 4), 20, 86)),
    };
  });
}

export function generatePaletteHex(type?: HarmonyType): {
  type: HarmonyType;
  colors: string[];
} {
  const t = type ?? randomHarmonyType();
  return { type: t, colors: generateHarmony(t).map(hslToHex) };
}
