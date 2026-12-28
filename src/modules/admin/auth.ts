import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";

export class AdminAuthError extends Error {
  constructor(message = "Não autorizado.") {
    super(message);
    this.name = "AdminAuthError";
  }
}

export async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    throw new AdminAuthError();
  }
  return session;
}
