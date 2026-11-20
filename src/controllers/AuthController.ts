import type { NextFunction, Request, Response } from 'express';
import createHttpError from 'http-errors';
import type { JwtPayload } from 'jsonwebtoken';
import { UserService } from '../services/UserService.js';
import type { AuthRequest, RegisterUserRequest } from '../types/index.js';
import { loginSchema, registerSchema } from '../validators/auth.js';
import type { TokenService } from '../services/TokenService.js';
import { Config } from './../config/index.js';
import { CredentialService } from './../services/credentialService.js';
import type { User } from '../entities/User.js';

export class AuthController {
    constructor(
        private userService: UserService,
        private tokenService: TokenService,
        private credentialService: CredentialService,
    ) {}
    private async issueTokens(res: Response, user: User) {
        const payload: JwtPayload = { sub: String(user.id), role: user.role };
        const accessToken = this.tokenService.generateAccessToken(payload);
        const { id } = await this.tokenService.persistRefreshToken(user);
        const refreshToken = this.tokenService.generateRefreshToken({
            ...payload,
            id,
        });

        const cookieOptions: {
            domain: string;
            sameSite: 'none' | 'lax' | 'strict';
            httpOnly: boolean;
        } = {
            domain: 'localhost',
            sameSite: 'strict',
            httpOnly: true,
        };
        res.cookie('accessToken', accessToken, {
            ...cookieOptions,
            maxAge: 1000 * 60 * 60,
        });
        res.cookie('refreshToken', refreshToken, {
            ...cookieOptions,
            maxAge: Config.MS_IN_YEAR,
        });
    }
    async register(
        req: RegisterUserRequest,
        res: Response,
        next: NextFunction,
    ) {
        const validationResult = registerSchema.safeParse(req.body);

        if (!validationResult.success) {
            const errors = validationResult.error.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message,
            }));

            return next(
                createHttpError(400, 'Validation failed', {
                    errors,
                }),
            );
        }

        const { firstName, lastName, email, password } = validationResult.data;

        const user = await this.userService.create({
            firstName,
            lastName,
            email,
            password,
        });

        await this.issueTokens(res, user);
        return res.status(201).json({
            message: 'User registered successfully.',
            id: user.id,
        });
    }
    async login(req: Request, res: Response, next: NextFunction) {
        const validationResult = loginSchema.safeParse(req.body);

        if (!validationResult.success) {
            const errors = validationResult.error.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message,
            }));

            return next(
                createHttpError(400, 'Validation failed', {
                    errors,
                }),
            );
        }

        const { email, password } = validationResult.data;

        const user = await this.userService.findByEmail(email);
        if (!user) {
            const error = createHttpError(
                401,
                'Email or password does not match',
            );
            next(error);
            return;
        }

        const isPasswordMatch = await this.credentialService.comparePassword(
            password,
            user.password,
        );

        if (!isPasswordMatch) {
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
    async me(req: AuthRequest, res: Response) {
        const user = await this.userService.findById(Number(req.auth.sub));
        return res.json({ ...user, password: undefined });
    }

    async refresh(req: AuthRequest, res: Response, next: NextFunction) {
        const user = await this.userService.findById(Number(req.auth.sub));
        if (!user) {
            const error = createHttpError(400, 'user not found');
            next(error);
            return;
        }

        await this.tokenService.deleteRefreshToken(Number(req.auth.id));
        await this.issueTokens(res, user);

        res.json({ id: user.id });
    }
}
