"use client";

import { useCollageStore } from "@/store/useCollageStore";

function RangeRow({
  label,
  value,
  min,
  max,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
      <span className="w-14">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 accent-indigo-600"
      />
      <span className="w-10 text-right tabular-nums">
        {value}
        {suffix}
      </span>
    </label>
  );
}

export default function StyleControls() {
  const gap = useCollageStore((s) => s.gap);
  const padding = useCollageStore((s) => s.padding);
  const borderRadius = useCollageStore((s) => s.borderRadius);
  const background = useCollageStore((s) => s.background);
  const setGap = useCollageStore((s) => s.setGap);
  const setPadding = useCollageStore((s) => s.setPadding);
  const setBorderRadius = useCollageStore((s) => s.setBorderRadius);
  const setBackground = useCollageStore((s) => s.setBackground);

  return (
    <div className="flex flex-col gap-3">
      <RangeRow label="Gap" value={gap} min={0} max={40} onChange={setGap} suffix="px" />
      {/* "Frame" = inner spacing around the whole collage. Avoid "padding" wording for end users. */}
      <RangeRow label="Frame" value={padding} min={0} max={60} onChange={setPadding} suffix="px" />
      <RangeRow label="Radius" value={borderRadius} min={0} max={48} onChange={setBorderRadius} suffix="px" />
      <label className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
        <span className="w-14">Background</span>
        <input
          type="color"
          value={background}
          onChange={(e) => setBackground(e.target.value)}
          className="h-7 w-12 cursor-pointer rounded border border-zinc-200 bg-transparent dark:border-zinc-700"
        />
        <span className="tabular-nums">{background}</span>
      </label>
    </div>
  );
}
