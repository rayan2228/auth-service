import e from 'express';
import { AppDataSource } from '../data-source.js';
import { RefreshToken } from '../entities/RefreshToken.js';
import { User } from '../entities/User.js';
import authenticate from '../middlewares/authenticate.js';
import parseRefreshToken from '../middlewares/parseRefreshToken.js';
import { validate } from '../middlewares/validate.js';
import validateRefreshToken from '../middlewares/validateRefreshToken.js';
import { TokenService } from '../services/TokenService.js';
import { UserService } from '../services/UserService.js';
import { CredentialService } from '../services/credentialService.js';
import type { AuthRequest } from '../types/index.js';
import { loginSchema, registerSchema } from '../validators/auth.js';
import { AuthController } from './../controllers/AuthController.js';

const router = e.Router();
const userRepository = AppDataSource.getRepository(User);
const refreshRepository = AppDataSource.getRepository(RefreshToken);
const credentialService = new CredentialService();
const userService = new UserService(userRepository, credentialService);
const tokenService = new TokenService(refreshRepository);
const authController = new AuthController(
    userService,
    tokenService,
    credentialService,
);

router.post('/register', validate(registerSchema), (req, res) =>
    authController.register(req, res),
);
router.post('/login', validate(loginSchema), (req, res, next) =>
    authController.login(req, res, next),
);
router.get('/me', authenticate, (req, res, next) =>
    authController.me(req as AuthRequest, res, next),
);
router.post('/refresh', validateRefreshToken, (req, res, next) =>
    authController.refresh(req as AuthRequest, res, next),
);
router.post('/logout', authenticate, parseRefreshToken, (req, res) =>
    authController.logout(req as AuthRequest, res),
);

export default router;
