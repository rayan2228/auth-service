import type { Request } from 'express';

interface UserData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
}

interface RegisterUserRequest extends Request {
    body: UserData;
}
interface LoginUserRequest extends Request {
    body: Omit<UserData, 'firstName' | 'lastName'>;
}
interface AuthRequest extends Request {
    auth: {
        sub: string;
        role: string;
        id?: string;
    };
}

type AuthCookie = {
    accessToken: string;
    refreshToken: string;
};
type CookieOptions = {
    domain: string;
    sameSite: 'none' | 'lax' | 'strict';
    httpOnly: boolean;
    secure: boolean;
};
export type {
    AuthCookie,
    AuthRequest,
    CookieOptions,
    LoginUserRequest,
    RegisterUserRequest,
    UserData,
};
