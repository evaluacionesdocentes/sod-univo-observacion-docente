
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function safeId(value) {
  return String(value || 'observacion_docente_2026')
    .replace(/[^A-Za-z0-9_]/g, '_')
    .slice(0, 120) || 'observacion_docente_2026';
}

function getKV(context) {
  // Configure en EdgeOne KV el nombre de variable: sod_kv
  // En algunos entornos EdgeOne lo expone en context.env; en otros como binding global.
  return (context.env && (context.env.sod_kv || context.env.SOD_KV)) || globalThis.sod_kv || globalThis.SOD_KV;
}

function getAdminPin(context) {
  return (context.env && (context.env.SOD_ADMIN_PIN || context.env.sod_admin_pin)) || globalThis.SOD_ADMIN_PIN || globalThis.sod_admin_pin || '';
}

export async function onRequestGet(context) {
  const kv = getKV(context);
  if (!kv) return json({ error: 'KV no configurado. Cree y vincule un namespace KV con variable sod_kv.' }, 500);
  const url = new URL(context.request.url);
  const id = safeId(url.searchParams.get('id'));
  const key = 'sod_' + id;
  const payload = await kv.get(key, { type: 'json' });
  if (!payload) return json({ error: 'No hay datos guardados para este tablero.', id }, 404);
  return json({ ok: true, id, payload });
}

export async function onRequestPost(context) {
  const kv = getKV(context);
  if (!kv) return json({ error: 'KV no configurado. Cree y vincule un namespace KV con variable sod_kv.' }, 500);

  const requiredPin = getAdminPin(context);
  const providedPin = context.request.headers.get('X-Admin-Pin') || '';
  if (requiredPin && providedPin !== requiredPin) return json({ error: 'PIN administrador incorrecto.' }, 401);
  if (!requiredPin && !providedPin) return json({ error: 'Por seguridad, configure SOD_ADMIN_PIN en variables de entorno o envíe un PIN.' }, 401);

  const url = new URL(context.request.url);
  const id = safeId(url.searchParams.get('id'));
  const key = 'sod_' + id;
  const payload = await context.request.json();

  const clean = {
    id,
    records: Array.isArray(payload.records) ? payload.records : [],
    logs: Array.isArray(payload.logs) ? payload.logs.slice(0, 500) : [],
    filters: payload.filters || { faculties: [], modalities: [], months: [] },
    status: payload.status || {},
    savedAt: new Date().toISOString(),
    savedBy: 'SOD-UNIVO EdgeOne KV'
  };

  await kv.put(key, JSON.stringify(clean));
  return json({ ok: true, id, key, records: clean.records.length, savedAt: clean.savedAt });
}

export async function onRequestDelete(context) {
  const kv = getKV(context);
  if (!kv) return json({ error: 'KV no configurado.' }, 500);
  const requiredPin = getAdminPin(context);
  const providedPin = context.request.headers.get('X-Admin-Pin') || '';
  if (requiredPin && providedPin !== requiredPin) return json({ error: 'PIN administrador incorrecto.' }, 401);
  const url = new URL(context.request.url);
  const id = safeId(url.searchParams.get('id'));
  const key = 'sod_' + id;
  await kv.delete(key);
  return json({ ok: true, deleted: key });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204 });
}
