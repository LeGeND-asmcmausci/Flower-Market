const endpoint = "/api/catalog";
let credential = "";

export function cloudConfigured() {
  return !import.meta.env.DEV || import.meta.env.VITE_LOCAL_API === "true";
}

export async function signIn(token: string) {
  credential = "";
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  try {
    const res = await fetch(endpoint, {
      method: "POST", headers: { Authorization: "Bearer " + token },
      redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (res.status !== 204) return false;
    credential = token;
    return true;
  } catch { return false; }
}

export function signOut() { credential = ""; }

export type CloudRead = { ok: true; data: unknown } | { ok: false };

export async function cloudPull(): Promise<CloudRead> {
  try {
    const res = await fetch(endpoint, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { ok: false };
    return { ok: true, data: await res.json() };
  } catch { return { ok: false }; }
}

export async function cloudPush(data: unknown): Promise<boolean> {
  if (!credential) return false;
  try {
    const res = await fetch(endpoint, {
      method: "PUT", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: { Authorization: "Bearer " + credential, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return res.status === 204;
  } catch { return false; }
}
