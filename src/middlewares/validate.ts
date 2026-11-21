import type { NextFunction, Request, Response } from 'express';
import createHttpError from 'http-errors';
import type z from 'zod';

export const validate =
    (schema: z.ZodType) =>
    (req: Request, _res: Response, next: NextFunction) => {
        const r = schema.safeParse(req.body);
        if (r.success) {
            req.body = r.data;
            return next();
        }
        next(
            createHttpError(400, 'Validation failed', {
                errors: r.error.issues.map((i) => ({
                    field: i.path.join('.'),
                    message: i.message,
                })),
            }),
        );
    };
