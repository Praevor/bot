import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { serversTable } from '../db/schema.js';
import { Result } from '../types/Result.js';

const windowMs = 5100;
export async function isLimited(guildId: string): Promise<Result<false | string>> {
	let res: Result<false | string> = { ok: true, data: false };
	const now = Date.now();
	const [server] = await db.select().from(serversTable).where(eq(serversTable.id, guildId)).limit(1);
	if (!server) return { ok: false, error: 'Server not setup, setup with /setup' };

	const last = Number(server.apiCommandLastUsed);
	if (!isNaN(last) && now - last < windowMs) res = { ok: true, data: String((now - last) / 1000) };

	await db.update(serversTable).set({ apiCommandLastUsed: now.toString() }).where(eq(serversTable.id, guildId));

	return res;
}
