import { redirect } from "next/navigation";
import { getPortalMember } from "@/lib/portal/auth";
import Pairing from "./Pairing";

export const dynamic = "force-dynamic";
export default async function TunixPage() {
  const member = await getPortalMember();
  if (!member) redirect("/portal/login?client=tunix");
  return <main className="portalAuthPage"><section className="portalAuthCard">
    <h1>Tunix RS Code</h1>
    <p>{member.fullName} olarak masaüstünde oturum aç. Tunix yalnızca görünen adını alır.</p>
    <Pairing />
  </section></main>;
}
