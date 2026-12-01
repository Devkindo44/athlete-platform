import { cacheLife } from "next/cache";
import { db } from "@/prisma/db";
import { requireRole } from "@/features/auth/rbac";

async function loadMyAthleteProfiles(userId: number) {
  "use cache";
  cacheLife("minutes");

  const profiles = await db.orm.public.AthleteProfile
    .where({ userId })
    .all();

  return [...profiles].sort((a, b) => Number(a.id) - Number(b.id));
}

async function loadAllAthleteProfilesWithUsers() {
  "use cache";
  cacheLife("minutes");

  const profiles = await db.orm.public.AthleteProfile.all();

  if (profiles.length === 0) {
    return [];
  }

  const sortedProfiles = [...profiles].sort(
    (a, b) => Number(a.id) - Number(b.id)
  );

  const users = await db.orm.public.User.all();
  const usersById = new Map(users.map((u) => [u.id, u]));

  return sortedProfiles.map((profile) => {
    const user = usersById.get(profile.userId);
    return {
      ...profile,
      athleteName: user?.name ?? user?.username ?? "Athlète",
      athleteEmail: user?.email ?? "",
    };
  });
}

async function loadAthleteProfileById(profileId: number) {
  "use cache";
  cacheLife("minutes");

  const profile = await db.orm.public.AthleteProfile
    .where({ id: profileId })
    .first();

  if (!profile) {
    return null;
  }

  const user = await db.orm.public.User
    .where({ id: profile.userId })
    .first();

  return {
    ...profile,
    athleteName: user?.name ?? user?.username ?? "Athlète",
    athleteEmail: user?.email ?? "",
    athleteRole: user?.role ?? "ATHLETE",
  };
}

export async function getMyAthleteProfiles() {
  const session = await requireRole(["ATHLETE", "COACH", "ADMIN"]);
  const userId = Number(session.user.id);

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Identifiant utilisateur invalide dans la session.");
  }

  return loadMyAthleteProfiles(userId);
}

export async function getAllAthleteProfilesWithUsers() {
  await requireRole(["COACH", "ADMIN"]);
  return loadAllAthleteProfilesWithUsers();
}

export async function getAthleteProfileById(profileId: number) {
  await requireRole(["COACH", "ADMIN"]);

  if (!Number.isInteger(profileId) || profileId <= 0) {
    return null;
  }

  return loadAthleteProfileById(profileId);
}