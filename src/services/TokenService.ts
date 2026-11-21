import jwt, { type JwtPayload } from 'jsonwebtoken';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Repository } from 'typeorm';
import { Config } from '../config/index.js';
import { RefreshToken } from '../entities/RefreshToken.js';
import type { User } from '../entities/User.js';
export class TokenService {
    private readonly privateKey = readFileSync(
        join(import.meta.dirname, '../../certs/private.pem'),
    );
    constructor(private refreshRepository: Repository<RefreshToken>) {}
    generateAccessToken(payload: JwtPayload) {
        const accessToken = jwt.sign(payload, this.privateKey, {
            algorithm: 'RS256',
            expiresIn: Config.accessTokenExpire / 1000,
            issuer: 'auth-service',
        });
        return accessToken;
    }

    generateRefreshToken(payload: JwtPayload) {
        const refreshToken = jwt.sign(
            payload,
            Config.JWT_REFRESH_TOKEN_SECRET_KEY,
            {
                expiresIn: Config.refreshTokenExpire / 1000,
                issuer: 'auth-service',
            },
        );
        return refreshToken;
    }

    async persistRefreshToken(user: User, oldTokenId?: number) {
        const expiresAt = new Date(Date.now() + Config.refreshTokenExpire);

        if (oldTokenId === undefined) {
            return this.refreshRepository.save({ user, expiresAt }); // login/register
        }
        return this.refreshRepository.manager.transaction(async (em) => {
            // refresh
            await em.delete(RefreshToken, { id: oldTokenId });
            return em.save(RefreshToken, { user, expiresAt });
        });
    }
    async deleteRefreshToken(tokenId: number) {
        return await this.refreshRepository.delete({ id: tokenId });
    }
}
