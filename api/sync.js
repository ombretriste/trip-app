// Función serverless de Vercel: guarda y devuelve los datos CIFRADOS de cada cuenta.
// El cifrado y el descifrado ocurren en el dispositivo; aquí solo llega un bloque ilegible.
//
//   GET  /api/sync                                              -> { configured }  (comprobación)
//   POST /api/sync { action: 'register', user, auth, invite }  -> crea la cuenta (requiere la clave de registro)
//   POST /api/sync { action: 'pull', user, auth }              -> { rev, blob, at }
//   POST /api/sync { action: 'push', user, auth, blob, baseRev } -> { rev } | 409 { rev }
//   POST /api/sync { action: 'peer-pull', user, auth, peer: { user, auth } } -> datos cifrados de DocCTRL
//
// `user` = SHA-256 del nombre de usuario y `auth` = clave derivada de la contraseña (PBKDF2),
// ambos calculados en el dispositivo. El servidor solo guarda el SHA-256 de `auth`.
// Almacenamiento: Upstash Redis (integración de Vercel), vía su API REST. Las claves empiezan por
// «trip:», así que comparte base de datos con UnderCTRL, PayCTRL («nom:»), TaskCTRL («tsk:») y DocCTRL
// («doc:») sin mezclarse. La clave de registro es la misma que la de UnderCTRL y PayCTRL.

const { configured, redis, sha256hex, checkAccount, isHex64 } = require('./_guard.js');

const MAX_BLOB = 2 * 1024 * 1024;
// Clave de registro para crear cuentas nuevas. Se guarda solo su SHA-256; se puede cambiar
// sin tocar el código con la variable de entorno SIGNUP_CODE (texto) en Vercel.
const SIGNUP_CODE_SHA256 = 'ac1d2e03863dfb13990eb55aff6af1041c1b837f64c9f9fd5926bc7347c5c3db';
const MAX_SIGNUP_FAILS = 10; // intentos de clave de registro incorrecta por IP…
const SIGNUP_WINDOW_S = 15 * 60; // …cada 15 minutos
// Escritura condicionada a la revisión: evita pisar cambios de otro dispositivo.
const PUSH_SCRIPT = `
local rev = tonumber(redis.call('HGET', KEYS[1], 'rev') or '0')
if rev ~= tonumber(ARGV[1]) then return {0, rev} end
redis.call('HSET', KEYS[1], 'blob', ARGV[2], 'rev', rev + 1, 'at', ARGV[3])
return {1, rev + 1}`;

// Comparación en tiempo constante.
function sameHex(a, b) {
  if (typeof a !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  // Comprobación (abrir /api/sync en el navegador): dice si hay base de datos.
  if (req.method === 'GET') return res.status(200).json({ configured });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!configured) return res.status(503).json({ error: 'not-configured' });

  let body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const { action, user, auth } = body;
  if (!isHex64(user) || !isHex64(auth)) return res.status(400).json({ error: 'bad-request' });

  const key = `trip:acct:${user}`;

  try {
    if (action === 'register') {
      // Límite por IP para que la clave de registro no se pueda adivinar probando.
      const ip = String(req.headers?.['x-forwarded-for'] || req.headers?.['x-real-ip'] || 'desconocida').split(',')[0].trim();
      const ipKey = `trip:signupfail:${await sha256hex(ip)}`;
      if ((Number(await redis('GET', ipKey)) || 0) >= MAX_SIGNUP_FAILS) return res.status(429).json({ error: 'too-many' });
      const expected = process.env.SIGNUP_CODE ? await sha256hex(process.env.SIGNUP_CODE) : SIGNUP_CODE_SHA256;
      const given = await sha256hex(String(body.invite ?? '').trim());
      if (!sameHex(given, expected)) {
        await redis('INCR', ipKey);
        await redis('EXPIRE', ipKey, SIGNUP_WINDOW_S);
        return res.status(403).json({ error: 'invite' });
      }
      const created = await redis('HSETNX', key, 'verifier', await sha256hex(auth));
      if (!created) return res.status(409).json({ error: 'exists' });
      await redis('HSET', key, 'rev', 0, 'created', Date.now());
      return res.status(200).json({ rev: 0 });
    }

    // Contraseña, con límite de intentos para frenar ataques de fuerza bruta (ver _guard.js).
    const denied = await checkAccount(req, 'trip', user, auth);
    if (denied) return res.status(denied).json({ error: denied === 429 ? 'too-many' : 'auth' });

    if (action === 'pull') {
      const [rev, blob, at] = await redis('HMGET', key, 'rev', 'blob', 'at');
      return res.status(200).json({ rev: Number(rev) || 0, blob: blob || null, at: Number(at) || null });
    }

    if (action === 'push') {
      const { blob, baseRev } = body;
      if (typeof blob !== 'string' || !blob || blob.length > MAX_BLOB || !Number.isInteger(baseRev)) {
        return res.status(400).json({ error: 'bad-request' });
      }
      const [ok, rev] = await redis('EVAL', PUSH_SCRIPT, 1, key, baseRev, blob, Date.now());
      if (!ok) return res.status(409).json({ error: 'conflict', rev });
      return res.status(200).json({ rev });
    }

    // ----- Vínculo con DocCTRL: leer sus datos (cifrados) desde esta app -----
    // Requiere estar identificado en esta app y además las credenciales de la cuenta de DocCTRL
    // (derivadas en el dispositivo con el mismo usuario y su contraseña). Las dos apps deben usar la
    // misma base de datos Upstash; sus claves no se mezclan («doc:» / «trip:»). Solo lectura.
    if (action === 'peer-pull') {
      const peer = body.peer || {};
      if (!isHex64(peer.user) || !isHex64(peer.auth)) return res.status(400).json({ error: 'bad-request' });
      const pKey = `doc:acct:${peer.user}`;
      // Una cuenta que no existe no cuenta como intento fallido
      if (!(await redis('HEXISTS', pKey, 'verifier'))) return res.status(404).json({ error: 'peer-missing' });
      const pDenied = await checkAccount(req, 'doc', peer.user, peer.auth);
      if (pDenied) return res.status(pDenied).json({ error: pDenied === 429 ? 'too-many' : 'peer-auth' });
      const [rev, blob, at] = await redis('HMGET', pKey, 'rev', 'blob', 'at');
      return res.status(200).json({ rev: Number(rev) || 0, blob: blob || null, at: Number(at) || null });
    }

    return res.status(400).json({ error: 'bad-action' });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: 'storage' });
  }
};
