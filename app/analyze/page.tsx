import type { Metadata } from "next";
import { Analyzer } from "../../components/analyzer";

export const metadata: Metadata = { title: "Review studio" };

export default async function AnalyzePage({ searchParams }: { searchParams: Promise<{ example?: string }> }) {
  return <Analyzer openExample={(await searchParams).example === "1"} />;
}
