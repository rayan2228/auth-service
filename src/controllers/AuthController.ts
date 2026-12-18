import type { NextFunction, Response } from 'express';
import createHttpError from 'http-errors';
import type { JwtPayload } from 'jsonwebtoken';
import type { User } from '../entities/User.js';
import type { TokenService } from '../services/TokenService.js';
import { UserService } from '../services/UserService.js';
import type {
    AuthRequest,
    CookieOptions,
    LoginUserRequest,
    RegisterUserRequest,
} from '../types/index.js';
import { Config } from './../config/index.js';
import { CredentialService } from './../services/credentialService.js';
import { Roles } from '../constants/index.js';

export class AuthController {
    constructor(
        private userService: UserService,
        private tokenService: TokenService,
        private credentialService: CredentialService,
    ) {}
    private cookieOptions: CookieOptions = {
        domain: Config.DOMAIN,
        sameSite: 'strict',
        httpOnly: true,
        secure: Config.NODE_ENV === 'production',
    };
    private async issueTokens(res: Response, user: User, oldTokenId?: number) {
        const payload: JwtPayload = { sub: String(user.id), role: user.role };
        const accessToken = this.tokenService.generateAccessToken(payload);
        const { id } = await this.tokenService.persistRefreshToken(
            user,
            oldTokenId,
        );
        const refreshToken = this.tokenService.generateRefreshToken({
            ...payload,
            id,
        });

        res.cookie('accessToken', accessToken, {
            ...this.cookieOptions,
            maxAge: Config.accessTokenExpire,
        });
        res.cookie('refreshToken', refreshToken, {
            ...this.cookieOptions,
            maxAge: Config.refreshTokenExpire,
        });
    }
    async register(req: RegisterUserRequest, res: Response) {
        const { firstName, lastName, email, password } = req.body;
        const user = await this.userService.create({
            firstName,
            lastName,
            email,
            password,
            role: Roles.CUSTOMER,
        });
        await this.issueTokens(res, user);
        return res.status(201).json({
            message: 'User registered successfully.',
            id: user.id,
        });
    }
    async login(req: LoginUserRequest, res: Response, next: NextFunction) {
        const { email, password } = req.body;

        const user = await this.userService.findByEmail(email);
        if (
            !user ||
            !(await this.credentialService.comparePassword(
                password,
                user.password,
            ))
        ) {
            const error = createHttpError(
                401,
                'Email or password does not match',
            );
            next(error);
            return;
        }

        await this.issueTokens(res, user);

        return res.status(200).json({
            message: 'User logged successfully.',
            id: user.id,
        });
    }
    async me(req: AuthRequest, res: Response, next: NextFunction) {
        const user = await this.userService.findById(Number(req.auth.sub));
        if (!user) {
            const error = createHttpError(404, 'user not found');
            next(error);
            return;
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...newUser } = user;
        return res.json({ user: newUser });
    }

    async refresh(req: AuthRequest, res: Response, next: NextFunction) {
        const user = await this.userService.findById(Number(req.auth.sub));
        if (!user) {
            const error = createHttpError(401, 'Invalid Token');
            next(error);
            return;
        }
        await this.issueTokens(res, user, Number(req.auth.id));
        res.json({ id: user.id });
    }
    async logout(req: AuthRequest, res: Response) {
        await this.tokenService.deleteRefreshToken(Number(req.auth.id));
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken');
        res.json({});
    }
}
