import type { Metadata } from "next";
import "@/app/styles/console.css";
import "@/app/styles/portal.css";
import { PortalClient } from "@/components/sections/PortalClient";

export const metadata: Metadata = {
  title: "Fellow Portal",
  description: "Sign in to view Venture Fellow tasks, track tier progress, and submit proof of work."
};

export default function PortalPage() {
  return <PortalClient />;
}
