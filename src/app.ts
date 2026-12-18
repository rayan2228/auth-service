import cookieParser from 'cookie-parser';
import e from 'express';
import createHttpError from 'http-errors';
import path from 'node:path';
import 'reflect-metadata';
import { errorHandler } from './middlewares/globalErrorHandler.js';
import authRouter from './routes/auth.js';
import tenantRouter from './routes/tenant.js';
import userRouter from './routes/user.js';
const app = e();
app.use(e.json());
app.use(
    e.static(path.join(import.meta.dirname, 'public'), { dotfiles: 'allow' }),
);
app.use(cookieParser());
app.get('/', (req, res, next) => {
    const err = createHttpError(401);
    next(err);
});

app.use('/auth', authRouter);
app.use('/tenants', tenantRouter);
app.use('/users', userRouter);

app.use(errorHandler);

export { app };
