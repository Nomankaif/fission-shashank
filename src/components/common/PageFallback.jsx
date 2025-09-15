// src/components/common/PageFallback.jsx
export default function PageFallback() {
  return (
    <div className="min-h-[50vh] grid place-items-center">
      <div className="animate-pulse text-sm text-gray-500">Loading…</div>
    </div>
  );
}
