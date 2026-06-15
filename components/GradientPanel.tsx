"use client";

import { useMemo, useState } from "react";
import { useToast } from "./Toast";

interface Props {
  colors: string[];
  angle: number;
  onAngleChange: (a: number) => void;
  onClose: () => void;
}

type ExportFormat = "vars" | "tailwind";

function buildGradient(colors: string[], angle: number): string {
  const stops = colors.join(", ");
  return `linear-gradient(${angle}deg, ${stops})`;
}

function buildCssVars(colors: string[]): string {
  const lines = colors.map((c, i) => `  --color-${i + 1}: ${c};`);
  return `:root {\n${lines.join("\n")}\n}`;
}

function buildTailwind(colors: string[]): string {
  const entries = colors
    .map((c, i) => `        "brand-${i + 1}": "${c}",`)
    .join("\n");
  return `// tailwind.config — theme.extend.colors\ncolors: {\n${entries}\n}`;
}

export default function GradientPanel({
  colors,
  angle,
  onAngleChange,
  onClose,
}: Props) {
  const toast = useToast();
  const [format, setFormat] = useState<ExportFormat>("vars");

  const gradient = useMemo(() => buildGradient(colors, angle), [colors, angle]);
  const gradientCss = `background: ${gradient};`;
  const exportText = useMemo(
    () => (format === "vars" ? buildCssVars(colors) : buildTailwind(colors)),
    [format, colors],
  );

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(`${label} 복사됨`);
    } catch {
      toast("복사에 실패했어요");
    }
  };

  return (
    <div className="animate-panel-up border-t border-white/10 bg-zinc-950/85 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-white/90">
            <span className="text-base">🎨</span> 그라데이션 & 내보내기
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="패널 닫기"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* 그라데이션 미리보기 */}
          <div>
            <div
              className="h-36 w-full rounded-2xl border border-white/10 shadow-inner shadow-black/30 sm:h-44"
              style={{ background: gradient }}
              role="img"
              aria-label="그라데이션 미리보기"
            />
            <div className="mt-4 flex items-center gap-3">
              <label
                htmlFor="angle"
                className="shrink-0 font-mono text-xs text-white/60"
              >
                각도
              </label>
              <input
                id="angle"
                type="range"
                min={0}
                max={360}
                value={angle}
                onChange={(e) => onAngleChange(Number(e.target.value))}
                className="slider flex-1"
                aria-label="그라데이션 각도"
              />
              <span className="w-12 shrink-0 text-right font-mono text-xs tabular-nums text-white/80">
                {angle}°
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[0, 45, 90, 135, 180, 225].map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => onAngleChange(a)}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[11px] transition ${
                    angle === a
                      ? "border-white/40 bg-white/15 text-white"
                      : "border-white/10 text-white/50 hover:border-white/25 hover:text-white/80"
                  }`}
                >
                  {a}°
                </button>
              ))}
            </div>
          </div>

          {/* 코드 박스들 */}
          <div className="flex flex-col gap-4">
            <CodeBox
              label="CSS 그라데이션"
              code={gradientCss}
              onCopy={() => copy(gradientCss, "CSS 그라데이션")}
            />

            <div>
              <div className="mb-2 flex items-center gap-1.5">
                <FormatTab
                  active={format === "vars"}
                  onClick={() => setFormat("vars")}
                >
                  CSS 변수
                </FormatTab>
                <FormatTab
                  active={format === "tailwind"}
                  onClick={() => setFormat("tailwind")}
                >
                  Tailwind
                </FormatTab>
              </div>
              <CodeBox
                code={exportText}
                onCopy={() =>
                  copy(
                    exportText,
                    format === "vars" ? "CSS 변수" : "Tailwind 설정",
                  )
                }
                multiline
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FormatTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "bg-white/15 text-white"
          : "text-white/50 hover:bg-white/5 hover:text-white/80"
      }`}
    >
      {children}
    </button>
  );
}

function CodeBox({
  label,
  code,
  onCopy,
  multiline,
}: {
  label?: string;
  code: string;
  onCopy: () => void;
  multiline?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-black/40">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
        <span className="text-xs font-medium text-white/50">
          {label ?? "내보내기"}
        </span>
        <button
          type="button"
          onClick={onCopy}
          className="flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-white/20 active:scale-95"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect
              x="9"
              y="9"
              width="11"
              height="11"
              rx="2"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M5 15V5a2 2 0 0 1 2-2h10"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          복사
        </button>
      </div>
      <pre
        className={`overflow-x-auto px-3 py-2.5 font-mono text-[11px] leading-relaxed text-emerald-200/90 ${
          multiline ? "" : "whitespace-pre-wrap break-all"
        }`}
      >
        {code}
      </pre>
    </div>
  );
}
