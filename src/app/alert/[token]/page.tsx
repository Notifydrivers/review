// Server Component — no "use client"
// Handles: CSS import (no FOUC), token from URL, renders client shell
import "./alert.css";
import AlertContent from "./AlertContent";

interface Props {
  params: { token: string };
}

export default function AlertPage({ params }: Props) {
  // TODO Phase 2: fetch vehicle data by token here (server-side)
  // const vehicle = await getVehicleByToken(params.token)
  // Pass as props: <AlertContent token={params.token} registration={vehicle.reg} location={vehicle.city} />

  return (
  <AlertContent
    token={params.token}
    registration="AB12 CDE"
    location="Bristol, UK"
  />
);
}
