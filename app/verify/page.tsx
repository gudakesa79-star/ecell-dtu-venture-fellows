import { redirect } from "next/navigation";

export default async function VerifyIndexPage({
  searchParams
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  const target = (code || "EVF-2047").trim().toUpperCase();
  redirect(`/verify/${encodeURIComponent(target)}`);
}
