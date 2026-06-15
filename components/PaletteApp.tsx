"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  generatePaletteHex,
  HARMONY_LABELS,
  type HarmonyType,
} from "@/lib/color";
import ColorBlock from "./ColorBlock";
import GradientPanel from "./GradientPanel";
import { useToast } from "./Toast";

const PALETTE_SIZE = 5;
const STORAGE_KEY = "gradient-lab:state:v1";

// 첫 로드 시 보이는 멋진 기본 팔레트 (석양톤 유사색)
const DEFAULT_COLORS = ["#2A1B3D", "#44318D", "#A4B3B6", "#E98074", "#E8A87C"];
const DEFAULT_HARMONY: HarmonyType = "analogous";

interface PersistShape {
  colors: string[];
  locked: boolean[];
  harmony: HarmonyType;
  angle: number;
}

export default function PaletteApp() {
  const toast = useToast();

  const [colors, setColors] = useState<string[]>(DEFAULT_COLORS);
  const [locked, setLocked] = useState<boolean[]>(
    Array(PALETTE_SIZE).fill(false),
  );
  const [harmony, setHarmony] = useState<HarmonyType>(DEFAULT_HARMONY);
  const [angle, setAngle] = useState(120);
  const [panelOpen, setPanelOpen] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  // localStorage 복원 — 마운트 시 외부 저장소에서 한 번만 동기화
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw) as Partial<PersistShape>;
        if (Array.isArray(s.colors) && s.colors.length === PALETTE_SIZE) {
          setColors(s.colors);
          setLocked(
            Array.isArray(s.locked) && s.locked.length === PALETTE_SIZE
              ? s.locked
              : Array(PALETTE_SIZE).fill(false),
          );
          if (s.harmony) setHarmony(s.harmony);
          if (typeof s.angle === "number") setAngle(s.angle);
        }
      }
    } catch {
      /* 무시 — 기본값 사용 */
    }
    setHydrated(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // localStorage 저장
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistShape = { colors, locked, harmony, angle };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* 무시 */
    }
  }, [colors, locked, harmony, angle, hydrated]);

  const regenerate = useCallback(
    (type?: HarmonyType) => {
      const next = generatePaletteHex(type);
      setHarmony(next.type);
      setColors((prev) =>
        prev.map((c, i) => (locked[i] ? c : next.colors[i] ?? c)),
      );
    },
    [locked],
  );

  // 스페이스바로 재생성
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        target?.isContentEditable
      )
        return;
      if (e.code === "Space") {
        e.preventDefault();
        regenerate();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [regenerate]);

  const toggleLock = (i: number) =>
    setLocked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  const copyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      toast(`${hex} 복사됨`);
    } catch {
      toast("복사에 실패했어요");
    }
  };

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(colors.join(", "));
      toast("팔레트 전체 복사됨");
    } catch {
      toast("복사에 실패했어요");
    }
  };

  const lockedCount = useMemo(
    () => locked.filter(Boolean).length,
    [locked],
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      {/* 상단 미니 컨트롤바 */}
      <header className="z-20 flex items-center justify-between gap-3 border-b border-white/10 bg-zinc-950/70 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-lg shadow-lg"
            style={{
              background:
                "linear-gradient(135deg, #E98074 0%, #44318D 60%, #2A1B3D 100%)",
            }}
            aria-hidden="true"
          >
            🎨
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold tracking-tight sm:text-base">
              Gradient Lab
            </h1>
            <p className="hidden truncate text-[11px] text-white/45 sm:block">
              컬러 팔레트 & 그라데이션 메이커
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/60 md:flex">
            조화
            <strong className="text-white/90">{HARMONY_LABELS[harmony]}</strong>
            {lockedCount > 0 && (
              <span className="ml-1 text-white/40">· 잠금 {lockedCount}</span>
            )}
          </span>
          <button
            type="button"
            onClick={copyAll}
            className="hidden rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-white/70 transition hover:bg-white/10 hover:text-white sm:block"
          >
            전체 복사
          </button>
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            aria-pressed={panelOpen}
            className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            {panelOpen ? "패널 숨기기" : "그라데이션"}
          </button>
        </div>
      </header>

      {/* 팔레트 색 블록 — 데스크톱 가로, 모바일 세로 */}
      <main className="flex min-h-0 flex-1 flex-col sm:flex-row">
        {colors.map((hex, i) => (
          <ColorBlock
            key={i}
            index={i}
            hex={hex}
            locked={locked[i]}
            onToggleLock={() => toggleLock(i)}
            onCopy={() => copyHex(hex)}
          />
        ))}
      </main>

      {/* 그라데이션 패널 */}
      {panelOpen && (
        <GradientPanel
          colors={colors}
          angle={angle}
          onAngleChange={setAngle}
          onClose={() => setPanelOpen(false)}
        />
      )}

      {/* 하단 미니 컨트롤바 */}
      <footer className="z-20 flex items-center justify-between gap-3 border-t border-white/10 bg-zinc-950/80 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="hidden items-center gap-2 text-xs text-white/45 sm:flex">
          <kbd className="rounded-md border border-white/15 bg-white/5 px-2 py-1 font-mono text-[10px] text-white/70">
            Space
          </kbd>
          <span>로 새 팔레트 생성</span>
        </div>

        {/* 조화 타입 선택 */}
        <div className="flex flex-1 items-center gap-1.5 overflow-x-auto sm:flex-none sm:justify-center">
          {(Object.keys(HARMONY_LABELS) as HarmonyType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => regenerate(t)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                harmony === t
                  ? "border-white/40 bg-white/15 text-white"
                  : "border-white/10 text-white/50 hover:border-white/25 hover:text-white/80"
              }`}
            >
              {HARMONY_LABELS[t]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => regenerate()}
          className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-zinc-900 shadow-lg shadow-black/30 transition hover:bg-white/90 active:scale-95"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M20 11a8 8 0 1 0-2.34 5.66M20 11V5m0 6h-6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          생성
        </button>
      </footer>
    </div>
  );
}
