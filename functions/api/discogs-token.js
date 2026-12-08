// Cloudflare Pages Function — le entrega el token de Discogs de SURCOGS al
// navegador del vendedor, que es quien consulta la API.
//
// Por que el navegador y no el servidor: Cloudflare sale a internet por IPs
// compartidas con miles de sitios y Discogs cuenta el consumo de todos
// juntos, asi que desde aca la cuota esta siempre agotada (429 con "usado"
// de 200 y pico sobre un limite de 60, aunque nadie use SURCOGS).
//
// Solo para gente logueada: publicar exige cuenta, consultar Discogs
// tambien. Si alguien abusa del token se rota en Cloudflare y listo.
export async function onRequestGet({ request, env }) {
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) {
    return json({ error: "Entrá con tu cuenta para traer datos de Discogs" }, 401);
  }
  const quien = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: auth },
  });
  if (!quien.ok) return json({ error: "Tu sesión venció, volvé a entrar" }, 401);

  if (!env.DISCOGS_TOKEN) return json({ error: "Token no configurado", token: "" }, 200);
  return json({ token: env.DISCOGS_TOKEN });
}

const json = (b, s = 200) =>
  new Response(JSON.stringify(b), {
    status: s,
    headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
  });
