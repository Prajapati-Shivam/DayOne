import { HistoryPage } from "@/components/reports/history";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = await params;
  return <HistoryPage runId={runId} />;
}
