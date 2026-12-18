import type { NextFunction, Request, Response } from 'express';
import createHttpError from 'http-errors';
import type { Roles } from '../constants/index.js';
import type { AuthRequest } from '../types/index.js';

export const canAccess = (roles: Roles[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const _req = req as AuthRequest;
        const roleFromToken = _req.auth.role;

        if (!roles.includes(roleFromToken)) {
            const error = createHttpError(
                403,
                "You don't have enough permission",
            );
            next(error);
            return;
        }
    };
};
