"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPrivateKey = getPrivateKey;
exports.getPublicKey = getPublicKey;
exports.getJwks = getJwks;
const crypto = __importStar(require("crypto"));
const env_1 = require("../config/env");
let privateKey = null;
let publicKey = null;
function generateKeyPair() {
    const { privateKey: priv, publicKey: pub } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    return { privateKey: priv, publicKey: pub };
}
function loadKeys() {
    if (env_1.env.JWT_PRIVATE_KEY_PATH && env_1.env.JWT_PUBLIC_KEY_PATH) {
        const fs = require('fs');
        return {
            privateKey: fs.readFileSync(env_1.env.JWT_PRIVATE_KEY_PATH, 'utf8'),
            publicKey: fs.readFileSync(env_1.env.JWT_PUBLIC_KEY_PATH, 'utf8'),
        };
    }
    return generateKeyPair();
}
function getPrivateKey() {
    if (!privateKey) {
        const keys = loadKeys();
        privateKey = keys.privateKey;
        publicKey = keys.publicKey;
    }
    return privateKey;
}
function getPublicKey() {
    if (!publicKey) {
        const keys = loadKeys();
        privateKey = keys.privateKey;
        publicKey = keys.publicKey;
    }
    return publicKey;
}
function getJwks() {
    const pub = getPublicKey();
    const keyObject = crypto.createPublicKey(pub);
    const jwk = keyObject.export({ format: 'jwk' });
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
//# sourceMappingURL=keys.js.map