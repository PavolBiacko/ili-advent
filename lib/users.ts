// The two accounts. Usernames are fixed; passwords come from environment
// variables (set them in Vercel → Project → Settings → Environment Variables,
// and in .env.local for running on your computer).
import type { Session, Role } from "./session";

const USERS: { username: string; role: Role; passwordEnv: string }[] = [
  { username: "admin", role: "admin", passwordEnv: "ADMIN_PASSWORD" },
  { username: "ili", role: "viewer", passwordEnv: "ILI_PASSWORD" },
];

const encoder = new TextEncoder();

// Compares two strings without leaking how many characters matched.
async function safeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const va = new Uint8Array(ha);
  const vb = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

/** Returns { username, role } if the login is correct, otherwise null. */
export async function checkLogin(username: unknown, password: unknown): Promise<Session | null> {
  const name = String(username || "").trim().toLowerCase();
  const user = USERS.find((u) => u.username === name);
  const expected = user ? process.env[user.passwordEnv] : undefined;
  // Always run the comparison so timing doesn't reveal valid usernames.
  const ok = await safeEqual(String(password || ""), expected || "\u0000never-matches");
  if (!user || !expected || !ok) return null;
  return { username: user.username, role: user.role };
}
