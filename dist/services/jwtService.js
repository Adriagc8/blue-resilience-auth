"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAccessToken = signAccessToken;
exports.signRefreshToken = signRefreshToken;
exports.verifyAccessToken = verifyAccessToken;
exports.verifyRefreshToken = verifyRefreshToken;
exports.getJwksJson = getJwksJson;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const keys_1 = require("../crypto/keys");
const env_1 = require("../config/env");
const KEY_ID = 'default';
function signAccessToken(user) {
    const payload = {
        sub: user.id,
        tenant_id: user.tenant_id,
        roles: user.roles,
        scopes: user.scopes,
        regions_allowed: user.regions_allowed,
        datasets_allowed: user.datasets_allowed,
    };
    return jsonwebtoken_1.default.sign(payload, (0, keys_1.getPrivateKey)(), {
        algorithm: 'RS256',
        expiresIn: env_1.env.JWT_ACCESS_EXPIRES_IN,
        issuer: env_1.env.JWT_ISSUER,
        audience: env_1.env.JWT_AUDIENCE,
        keyid: KEY_ID,
    });
}
function signRefreshToken(userId) {
    return jsonwebtoken_1.default.sign({ sub: userId }, (0, keys_1.getPrivateKey)(), {
        algorithm: 'RS256',
        expiresIn: env_1.env.JWT_REFRESH_EXPIRES_IN,
        issuer: env_1.env.JWT_ISSUER,
        audience: env_1.env.JWT_AUDIENCE,
        keyid: KEY_ID,
    });
}
function verifyAccessToken(token) {
    return jsonwebtoken_1.default.verify(token, (0, keys_1.getPublicKey)(), {
        algorithms: ['RS256'],
        issuer: env_1.env.JWT_ISSUER,
        audience: env_1.env.JWT_AUDIENCE,
    });
}
function verifyRefreshToken(token) {
    return jsonwebtoken_1.default.verify(token, (0, keys_1.getPublicKey)(), {
        algorithms: ['RS256'],
        issuer: env_1.env.JWT_ISSUER,
        audience: env_1.env.JWT_AUDIENCE,
    });
}
function getJwksJson() {
    return (0, keys_1.getJwks)();
}
//# sourceMappingURL=jwtService.js.map