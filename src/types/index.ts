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

export type { AuthCookie, AuthRequest, RegisterUserRequest, UserData };
