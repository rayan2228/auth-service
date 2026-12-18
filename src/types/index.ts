import type { Request } from 'express';
import type { Roles } from '../constants/index.js';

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
        role: Roles;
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

interface ITenant {
    name: string;
    address: string;
}
interface CreateTenantRequest extends Request {
    body: ITenant;
}
export type {
    AuthCookie,
    AuthRequest,
    CookieOptions,
    CreateTenantRequest,
    ITenant,
    LoginUserRequest,
    RegisterUserRequest,
    UserData,
};
