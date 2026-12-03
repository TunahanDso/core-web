"use server";

import { env } from "cloudflare:workers";
import { createHash, randomBytes } from "node:crypto";
import { requirePortalMember } from "@/lib/portal/auth";

export async function issuePairingCode() {
  const member = await requirePortalMember();
  const code = randomBytes(16).toString("hex");
  const hash = createHash("sha256").update(code).digest("hex");
  await env.DB!.prepare(
    "INSERT INTO tunix_pairing(member_id, code_hash, expires_at) VALUES (?, ?, unixepoch()+300) " +
    "ON CONFLICT(member_id) DO UPDATE SET code_hash=excluded.code_hash, expires_at=excluded.expires_at"
  ).bind(member.id, hash).run();
  return code;
}
