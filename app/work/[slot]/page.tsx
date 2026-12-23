import { notFound } from "next/navigation";
import { Workspace } from "@/components/workplace/workspace";
import { isWorkspaceSlot } from "@/lib/simulation/catalog";

export default async function Page({
  params,
}: {
  params: Promise<{ slot: string }>;
}) {
  const { slot } = await params;
  if (!isWorkspaceSlot(slot)) notFound();
  return <Workspace key={slot} slot={slot} />;
}
