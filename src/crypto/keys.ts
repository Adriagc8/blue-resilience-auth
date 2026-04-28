import * as crypto from 'crypto';
import { env } from '../config/env';

let privateKey: string | null = null;
let publicKey: string | null = null;

function generateKeyPair(): { privateKey: string; publicKey: string } {
  const { privateKey: priv, publicKey: pub } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  return { privateKey: priv, publicKey: pub };
}

function loadKeys(): { privateKey: string; publicKey: string } {
  if (env.JWT_PRIVATE_KEY_PATH && env.JWT_PUBLIC_KEY_PATH) {
    const fs = require('fs');
    return {
      privateKey: fs.readFileSync(env.JWT_PRIVATE_KEY_PATH, 'utf8'),
      publicKey: fs.readFileSync(env.JWT_PUBLIC_KEY_PATH, 'utf8'),
    };
  }
  return generateKeyPair();
}

export function getPrivateKey(): string {
  if (!privateKey) {
    const keys = loadKeys();
    privateKey = keys.privateKey;
    publicKey = keys.publicKey;
  }
  return privateKey;
}

export function getPublicKey(): string {
  if (!publicKey) {
    const keys = loadKeys();
    privateKey = keys.privateKey;
    publicKey = keys.publicKey;
  }
  return publicKey;
}

export function getJwks(): { keys: object[] } {
  const pub = getPublicKey();
  const keyObject = crypto.createPublicKey(pub);
  const jwk = keyObject.export({ format: 'jwk' }) as crypto.JsonWebKey;
  return {
    keys: [
      {
        ...jwk,
        alg: 'RS256',
        use: 'sig',
        kid: 'default',
      },
    ],
  };
}
