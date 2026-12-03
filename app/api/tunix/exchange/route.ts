import { env } from "cloudflare:workers";
import { createHash } from "node:crypto";

export async function POST(request: Request) {
  const code = request.headers.get("authorization")?.match(/^Bearer ([0-9a-f]{32})$/)?.[1];
  const denied = () => new Response(null, { status: 401, headers: { "Cache-Control": "no-store" } });
  if (!code) return denied();
  const hash = createHash("sha256").update(code).digest("hex");
  const row = await env.DB!.prepare(
    "DELETE FROM tunix_pairing WHERE code_hash=? AND expires_at>unixepoch() " +
    "RETURNING member_id"
  ).bind(hash).first<{ member_id: string }>();
  if (!row) return denied();
  const member = await env.DB!.prepare(
    "SELECT full_name AS name FROM portal_members WHERE id=? AND status='active'"
  ).bind(row.member_id).first<{ name: string }>();
  if (!member) return denied();
  return Response.json(member, { headers: { "Cache-Control": "no-store" } });
}
