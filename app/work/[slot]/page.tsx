import { notFound } from "next/navigation";
import { DeveloperWorkspace } from "@/components/workplace/developer-workspace";

export default async function Page({
  params,
}: {
  params: Promise<{ slot: string }>;
}) {
  const { slot } = await params;
  if (slot !== "developer" && slot !== "developer-demo") notFound();
  return <DeveloperWorkspace key={slot} slot={slot} />;
}
