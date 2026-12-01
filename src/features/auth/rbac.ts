import { redirect } from "next/navigation";
import { auth } from "./auth";

export type UserRole = "MEMBER" | "ATHLETE" | "COACH" | "ADMIN";

export function hasRole(
  userRole: string | undefined,
  allowedRoles: UserRole[]
): boolean {
  if (!userRole) return false;
  return allowedRoles.includes(userRole as UserRole);
}

export async function requireSession(loginRedirectTo = "/fr/login") {
  const session = await auth();

  if (!session?.user) {
    redirect(loginRedirectTo);
  }

  return session;
}

export async function requireRole(
  allowedRoles: UserRole[],
  unauthorizedRedirectTo = "/fr",
  loginRedirectTo = "/fr/login"
) {
  const session = await requireSession(loginRedirectTo);

  if (!hasRole(session.user.role, allowedRoles)) {
    redirect(unauthorizedRedirectTo);
  }

  return session;
}