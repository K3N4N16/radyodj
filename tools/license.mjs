// SADECE SATICIDA KALIR. Müşteriye tools/ klasörünü ve license-private.pem dosyasını vermeyin.
//   node tools/license.mjs init
//   node tools/license.mjs sign "Müşteri Adı" chat|broadcast|full 2027-12-31
import crypto from 'crypto';
import fs from 'fs';
const [cmd, customer, plan, expiresAt] = process.argv.slice(2);
if (cmd === 'init') {
  if (fs.existsSync('license-private.pem')) throw new Error('Anahtar zaten var; üzerine yazılmadı.');
  const k = crypto.generateKeyPairSync('ed25519');
  fs.writeFileSync('license-private.pem', k.privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
  fs.writeFileSync('server/license-public.pem', k.publicKey.export({ type: 'spki', format: 'pem' }));
  console.log('Anahtarlar oluşturuldu.');
} else if (cmd === 'sign' && ['chat', 'broadcast', 'full'].includes(plan) && !Number.isNaN(Date.parse(expiresAt))) {
  const body = Buffer.from(JSON.stringify({ customer, plan, expiresAt })).toString('base64url');
  console.log(body + '.' + crypto.sign(null, Buffer.from(body), fs.readFileSync('license-private.pem')).toString('base64url'));
} else console.log('Kullanım: init | sign "Ad" chat|broadcast|full YYYY-AA-GG');
