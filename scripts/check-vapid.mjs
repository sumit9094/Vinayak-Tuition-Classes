import fs from 'node:fs';
import path from 'node:path';
import webPush from 'web-push';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), '.env.local'));
loadEnvFile(path.resolve(process.cwd(), '.env'));

const DEFAULT_PUBLIC = 'BMoGwGL1vbYPUVtZJuua1j0UISy8hFs3B_z24EFw16DBiUjeFFyGPyp77PyHAu9cDCJu2CADw7CmPdzmP-3yC1U';
const DEFAULT_PRIVATE = 'uAaqDiduSpvnFa-sZxfFkBmtUIb3oTycsjLj0NZEaOE';
const DEFAULT_SUBJECT = 'mailto:vinayaktuitionclasses76@gmail.com';

const clientPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || DEFAULT_PUBLIC;
const serverPublic = process.env.VAPID_PUBLIC_KEY || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || DEFAULT_PUBLIC;
const serverPrivate = process.env.VAPID_PRIVATE_KEY || DEFAULT_PRIVATE;
const subject = process.env.VAPID_SUBJECT || DEFAULT_SUBJECT;

function decodeBase64Url(str) {
  const padding = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + padding).replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(b64, 'base64');
}

const pubBuf = decodeBase64Url(serverPublic);
const privBuf = decodeBase64Url(serverPrivate);

const checks = {
  envHasNextPublicVapidKey: Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY),
  envHasVapidPublicKey: Boolean(process.env.VAPID_PUBLIC_KEY),
  envHasVapidPrivateKey: Boolean(process.env.VAPID_PRIVATE_KEY),
  envHasVapidSubject: Boolean(process.env.VAPID_SUBJECT),
  clientAndServerPublicMatch: clientPublic === serverPublic,
  publicKey65BytesStartingWith0x04: pubBuf.length === 65 && pubBuf[0] === 0x04,
  privateKey32Bytes: privBuf.length === 32,
  subjectValidFormat: subject.startsWith('mailto:') || subject.startsWith('https://'),
  vapidSigningRoundTrip: false,
};

try {
  webPush.setVapidDetails(subject, serverPublic, serverPrivate);
  const details = webPush.generateRequestDetails(
    {
      endpoint: 'https://fcm.googleapis.com/fcm/send/dummy-endpoint',
      keys: {
        p256dh: serverPublic,
        auth: 'AAAAAAAAAAAAAAAAAAAAAA',
      },
    },
    JSON.stringify({ title: 'Test', body: 'Check' }),
    {
      TTL: 60,
      vapidDetails: {
        subject,
        publicKey: serverPublic,
        privateKey: serverPrivate,
      },
    }
  );
  checks.vapidSigningRoundTrip = Boolean(details?.headers?.Authorization);
} catch {
  checks.vapidSigningRoundTrip = false;
}

for (const [name, passed] of Object.entries(checks)) {
  console.log(`${name}: ${passed ? 'PASS' : 'FAIL'}`);
}
