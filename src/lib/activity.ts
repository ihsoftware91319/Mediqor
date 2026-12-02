import 'server-only';
import { prisma } from './db';
import { clientIp } from './request';

type Actor = { sub: string; name: string } | null;

/** Records an admin action. Never throws. */
export async function logActivity(actor: Actor, action: string, entity = '', entityId = '', details = '') {
  try {
    await prisma.activityLog.create({
      data: { userId: actor?.sub ?? null, userName: actor?.name ?? 'System', action, entity, entityId, details: details.slice(0, 500), ip: await clientIp() },
    });
  } catch (e) {
    console.error('[activity] failed', (e as Error).message);
  }
}
