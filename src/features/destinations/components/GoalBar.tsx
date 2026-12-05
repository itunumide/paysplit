export function GoalBar({ percent }: { percent: number }) {
  const p = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-valuenow={p}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Goal progress"
      className="relative h-6 rounded-full bg-slate-100"
    >
      <div
        className="h-full rounded-full"
        style={{
          width: `${p}%`,
          minWidth: p > 0 ? 24 : 0,
          background: "repeating-linear-gradient(135deg, #0b0b0b 0 4px, #2a2a2a 4px 8px)",
        }}
      />
      <span
        aria-hidden="true"
        className="absolute top-1/2 size-8 -translate-y-1/2 rounded-full border border-slate-300 shadow-md"
        style={{
          left: `clamp(0px, calc(${p}% - 16px), calc(100% - 32px))`,
          background: "radial-gradient(circle at 35% 30%, #fff 0%, #d4d7dc 55%, #7b8088 100%)",
        }}
      />
    </div>
  );
}