import type { Request } from 'express';
import { expressjwt } from 'express-jwt';
import jwksClient from 'jwks-rsa';
import { Config } from '../config/index.js';
import type { AuthCookie } from '../types/index.js';
export default expressjwt({
    secret: jwksClient.expressJwtSecret({
        jwksUri: Config.JWKS_URI,
        cache: true,
        rateLimit: true,
    }),
    algorithms: ['RS256'],
    getToken(req: Request) {
        const [, token] = req.headers.authorization?.split(' ') ?? [];
        if (token && token !== 'undefined') return token;
        return (req.cookies as AuthCookie).accessToken;
    },
});
