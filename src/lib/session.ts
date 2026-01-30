import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "onein100_session";

export async function getOrCreateSessionId(): Promise<string> {
  const jar = await cookies();
  const existing = jar.get(COOKIE_NAME)?.value;

  if (existing) {
    // Touch lastSeenAt
    await prisma.session.update({ where: { id: existing }, data: {} }).catch(async () => {
      // If session was deleted, recreate
      const s = await prisma.session.create({ data: {} });
      jar.set(COOKIE_NAME, s.id, { httpOnly: true, sameSite: "lax", path: "/" });
    });
    return existing;
  }

  const s = await prisma.session.create({ data: {} });
  jar.set(COOKIE_NAME, s.id, { httpOnly: true, sameSite: "lax", path: "/" });
  return s.id;
}
