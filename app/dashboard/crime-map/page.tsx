"use client";

import dynamic from "next/dynamic";

const CrimeMapView = dynamic(() => import("@/components/CrimeMapView"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[650px] place-items-center rounded-lg border border-white/10 bg-black/20 text-slate-300">
      Loading map...
    </div>
  ),
});

export default function CrimeMapPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-white">Geospatial Crime Map</h1>
        <p className="mt-2 text-slate-400">
          Filter mock cybercrime incident markers by type and severity.
        </p>
      </div>
      <CrimeMapView />
    </div>
  );
}
