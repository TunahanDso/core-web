"use client";

import { useActionState } from "react";
import { issuePairingCode } from "./actions";

export default function Pairing() {
  const [code, generate, pending] = useActionState(issuePairingCode, "");
  return <form action={generate}>
    <p>Kodu kendi Tunix RS Code başlangıç ekranına yapıştır. Kod beş dakika geçerlidir ve bir kez kullanılabilir.</p>
    {code && <p><code>{code}</code></p>}
    <button disabled={pending}>{code ? "Yeni kod oluştur" : "Tunix için giriş kodu oluştur"}</button>
  </form>;
}
