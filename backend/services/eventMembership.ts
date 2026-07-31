import { db } from "./db.js";

const LEADER_ROLES = ["event_leader", "event_moderator"];

export async function isEventLeader(eventId: string, userId: string): Promise<boolean> {
  const membership = await db.eventMember.findUnique({
    where: { eventId_userId: { eventId, userId } },
    select: { eventRole: true },
  });
  return !!membership && LEADER_ROLES.includes(membership.eventRole);
}
