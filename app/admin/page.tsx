import type { Metadata } from "next";
import "@/app/styles/console.css";
import { AdminClient } from "@/components/sections/AdminClient";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "E-Cell DTU Core Team console for reviewing applicants, approving task proofs, and managing verified points."
};

export default function AdminPage() {
  return <AdminClient />;
}
