import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/server/auth";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  // middleware já protege, mas checagem server-side é defesa em profundidade
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/admin/login");
  }
  return <AdminShell userEmail={session.user.email || ""}>{children}</AdminShell>;
}
