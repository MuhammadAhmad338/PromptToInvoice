import type { Metadata } from "next";
import Dashboard from "@/components/Dashboard";

export const metadata: Metadata = { title: "Dashboard — prompt2invoice" };

export default function DashboardPage() {
  return <Dashboard />;
}
