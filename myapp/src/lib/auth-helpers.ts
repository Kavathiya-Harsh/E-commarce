import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth-options";

export async function getCurrentUser() {
  return getServerSession(authOptions);
}

export async function requireUser(callbackUrl = "/account") {
  const session = await getCurrentUser();
  if (!session?.user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return session;
}

export async function requireAdmin() {
  const session = await getCurrentUser();
  if (!session?.user) redirect("/admin/login?callbackUrl=%2Fadmin");
  if (session.user.role !== "ADMIN") redirect("/admin/login?error=AdminRequired");
  return session;
}
