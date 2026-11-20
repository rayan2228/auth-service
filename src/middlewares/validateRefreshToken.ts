import type { Request } from 'express';
import { expressjwt } from 'express-jwt';
import type { JwtPayload } from 'jsonwebtoken';
import { Config } from '../config/index.js';
import { logger } from '../config/logger.js';
import { AppDataSource } from '../data-source.js';
import { RefreshToken } from '../entities/RefreshToken.js';
import type { AuthCookie } from '../types/index.js';
export default expressjwt({
    secret: Config.JWT_REFRESH_TOKEN_SECRET_KEY,
    algorithms: ['HS256'],
    getToken(req: Request) {
        const { refreshToken } = req.cookies as AuthCookie;
        return refreshToken;
    },
    async isRevoked(_req: Request, token) {
        try {
            const payload = token?.payload as JwtPayload;
            if (!payload) return true;

            const refreshTokenRepo = AppDataSource.getRepository(RefreshToken);
            const refreshToken = await refreshTokenRepo.findOne({
                where: {
                    id: Number(payload.id),
                    user: { id: Number(payload.sub) },
                },
            });
            return refreshToken === null;
        } catch (error) {
            logger.error(error);
            return true;
        }
    },
});
