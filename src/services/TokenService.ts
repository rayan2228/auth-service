import jwt, { type JwtPayload } from 'jsonwebtoken';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Repository } from 'typeorm';
import { Config } from '../config/index.js';
import { RefreshToken } from '../entities/RefreshToken.js';
import type { User } from '../entities/User.js';
export class TokenService {
    constructor(private refreshRepository: Repository<RefreshToken>) {}
    generateAccessToken(payload: JwtPayload) {
        const privateKey = readFileSync(
            join(import.meta.dirname, '../../certs/private.pem'),
        );
        const accessToken = jwt.sign(payload, privateKey, {
            algorithm: 'RS256',
            expiresIn: '1h',
            issuer: 'auth-service',
        });
        return accessToken;
    }

    generateRefreshToken(payload: JwtPayload) {
        const refreshToken = jwt.sign(
            payload,
            Config.JWT_REFRESH_TOKEN_SECRET_KEY,
            {
                expiresIn: '1y',
                issuer: 'auth-service',
                jwtid: String(payload.id),
            },
        );
        return refreshToken;
    }

    async persistRefreshToken(user: User) {
        const newRefreshToken = await this.refreshRepository.save({
            user: user,
            expiresAt: new Date(Date.now() + Config.MS_IN_YEAR),
        });
        return newRefreshToken;
    }
    async deleteRefreshToken(tokenId: number) {
        return await this.refreshRepository.delete({ id: tokenId });
    }
}
