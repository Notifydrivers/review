// src/app/dashboard/loading.tsx
// Shown automatically by Next.js during dashboard route transitions

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.08),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(217,70,239,0.06),transparent_26%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_50%,#f8fafc_100%)]">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="animate-pulse space-y-6">
          {/* Header skeleton */}
          <div className="h-[68px] rounded-2xl bg-white/70" />
          {/* Summary cards skeleton */}
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 rounded-[1.5rem] bg-white/70" />
            ))}
          </div>
          {/* Main content skeleton */}
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="h-80 rounded-[1.5rem] bg-white/70" />
            <div className="h-80 rounded-[1.5rem] bg-white/70" />
          </div>
        </div>
      </div>
    </div>
  );
}
