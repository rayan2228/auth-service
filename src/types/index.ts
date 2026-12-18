import type { Request } from 'express';
import type { Roles } from '../constants/index.js';

interface UserData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: Roles;
    tenantId?: number;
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
interface CreateUserRequest extends Request {
    body: UserData;
}
interface UserQueryParams {
    perPage: number;
    currentPage: number;
    q: string;
    role: string;
}
export type {
    AuthCookie,
    AuthRequest,
    CookieOptions,
    CreateTenantRequest,
    CreateUserRequest,
    ITenant,
    LoginUserRequest,
    RegisterUserRequest,
    UserData,
    UserQueryParams,
};
