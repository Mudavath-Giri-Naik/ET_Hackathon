"use client";

import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import type { CrimeLocation } from "@/lib/types";

const severityColors = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#22c55e",
};

function markerIcon(location: CrimeLocation) {
  const color = severityColors[location.severity];
  const symbol =
    location.incident_type === "digital_arrest"
      ? "DA"
      : location.incident_type === "investment_scam"
        ? "IN"
        : location.incident_type === "upi_fraud"
          ? "UP"
          : "CF";

  return L.divIcon({
    className: "",
    html: `<div style="background:${color};color:white;width:34px;height:34px;border-radius:8px;display:grid;place-items:center;border:2px solid white;font-size:11px;font-weight:800;box-shadow:0 8px 20px rgba(0,0,0,.35)">${symbol}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

export default function CrimeMapView() {
  const [type, setType] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [locations, setLocations] = useState<CrimeLocation[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (type !== "all") params.set("type", type);
    if (severity !== "all") params.set("severity", severity);
    fetch(`/api/geo-crime?${params.toString()}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setLocations(data);
      })
      .catch((err: Error) => setError(err.message));
  }, [type, severity]);

  const highestZone = useMemo(() => {
    return (
      locations.find((location) => location.severity === "high") ||
      locations[0] ||
      null
    );
  }, [locations]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.05] p-4">
        <div className="flex flex-wrap gap-2">
          <Badge tone="blue">Incidents shown: {locations.length}</Badge>
          <Badge tone={highestZone?.severity === "high" ? "red" : "neutral"}>
            Highest zone: {highestZone?.location_name || "None"}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={type} onChange={(event) => setType(event.target.value)}>
            <option value="all">All incident types</option>
            <option value="digital_arrest">Digital arrest</option>
            <option value="upi_fraud">UPI fraud</option>
            <option value="counterfeit">Counterfeit</option>
            <option value="investment_scam">Investment scam</option>
          </Select>
          <Select
            value={severity}
            onChange={(event) => setSeverity(event.target.value)}
          >
            <option value="all">All severities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
        </div>
      </div>

      {error ? <p className="text-sm text-red-200">{error}</p> : null}
      <div className="overflow-hidden rounded-lg border border-white/10">
        <MapContainer
          center={[22.9734, 78.6569]}
          zoom={5}
          scrollWheelZoom
          className="h-[650px] w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {locations.map((location) => (
            <Marker
              key={location.id}
              position={[location.latitude, location.longitude]}
              icon={markerIcon(location)}
            >
              <Popup>
                <strong>{location.location_name}</strong>
                <br />
                {location.incident_type.replaceAll("_", " ")}
                <br />
                Severity: {location.severity}
                <br />
                Date: {location.reported_date}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
