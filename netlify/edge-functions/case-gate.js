// Password gate for the case pages (Holafly, Nubank, XP).
// The password lives only on Netlify: Site configuration → Environment variables → CASE_PASSWORD.
// Without it, the cases stay locked (secure by default).

const COOKIE = "lr_case";
const TWO_WEEKS = 60 * 60 * 24 * 14;
const CASES = { holafly: "Holafly", nubank: "Nubank", xp: "XP Inc." };

const sha256 = async (text) => {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
};
// the cookie holds a hash of the password (never the password); changing the password logs everyone out
const tokenFor = (pass) => sha256(`${pass}|lucasreis-case-v1`);
const sameString = (a, b) => {                       // constant-time compare
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};
const readCookie = (request, name) => {
  const raw = request.headers.get("cookie") || "";
  const hit = raw.split(/;\s*/).find((c) => c.startsWith(name + "="));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : "";
};

async function gatePage(url, error) {
  const slug = url.pathname.replace(/^\//, "").replace(/\.html$/, "").split("/")[0];
  const res = await fetch(new URL("/_gate/index.html", url));
  const html = (await res.text())
    .replaceAll("{{CASE}}", CASES[slug] || "Case")
    .replaceAll("{{ERR}}", error ? "1" : "0");
  return new Response(html, {
    status: 401,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}

export default async (request, context) => {
  const url = new URL(request.url);
  const pass = Netlify.env.get("CASE_PASSWORD") || "";
  const token = pass ? await tokenFor(pass) : "";

  const isProto = url.pathname.startsWith("/protos/");   // the live prototypes inside the case iPhones
  const open = !!token && sameString(readCookie(request, COOKIE), token);

  // the home asks whether the cases are open ("ready" says only whether a password is configured on Netlify)
  // and unlocks them in place, without leaving the page
  if (url.pathname === "/_case/status" || url.pathname === "/_case/unlock") {
    const json = (body, status, extra = {}) => new Response(JSON.stringify(body), {
      status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex", ...extra },
    });
    if (url.pathname === "/_case/status") return json({ open, ready: !!token }, 200);
    if (request.method !== "POST") return json({ open }, 405);
    const form = await request.formData().catch(() => null);
    const typed = String((form && form.get("password")) || "");
    if (token && typed && sameString(await tokenFor(typed), token)) {
      return json({ open: true }, 200, { "set-cookie": `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${TWO_WEEKS}` });
    }
    await new Promise((r) => setTimeout(r, 700));      // slow down guessing
    return json({ open: false, ready: !!token }, 401);
  }

  if (open) {
    const res = await context.next();
    res.headers.set("cache-control", isProto ? "private, max-age=3600" : "private, no-store");
    return res;
  }

  // prototypes are only reachable from an unlocked case: no password screen, just "locked"
  if (isProto) return new Response("Locked. Open the case first.", { status: 401, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

  if (request.method === "POST") {
    const form = await request.formData().catch(() => null);
    const typed = String((form && form.get("password")) || "");
    if (token && typed && sameString(await tokenFor(typed), token)) {
      return new Response(null, {
        status: 303,
        headers: {
          location: url.pathname + url.search,
          "set-cookie": `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${TWO_WEEKS}`,
          "cache-control": "no-store",
        },
      });
    }
    await new Promise((r) => setTimeout(r, 700));      // slow down guessing
    return gatePage(url, true);
  }

  return gatePage(url, false);
};

export const config = {
  path: ["/holafly", "/holafly.html", "/nubank", "/nubank.html", "/xp", "/xp.html", "/protos/*", "/_case/status", "/_case/unlock"],
};
