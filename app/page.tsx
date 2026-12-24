import "@/app/styles/landing.css";
import { getPublicStats } from "@/lib/db";
import { HomeClient } from "@/components/sections/HomeInteractiveSections";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const stats = getPublicStats();
  return <HomeClient totalSeats={stats.totalSeats} seatsRemaining={stats.seatsRemaining} />;
}
