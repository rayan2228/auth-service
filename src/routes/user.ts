import e from 'express';
import { Roles } from '../constants/index.js';
import { UserController } from '../controllers/UserController.js';
import { AppDataSource } from '../data-source.js';
import { User } from '../entities/User.js';
import authenticate from '../middlewares/authenticate.js';
import { canAccess } from '../middlewares/canAccess.js';
import { validate } from '../middlewares/validate.js';
import { CredentialService } from '../services/credentialService.js';
import { UserService } from '../services/UserService.js';
import { CreateUserSchema } from '../validators/user.js';
const router = e.Router();
const userRepository = AppDataSource.getRepository(User);
const credentialService = new CredentialService();
const userService = new UserService(userRepository, credentialService);
const userController = new UserController(userService);

router.post(
    '/',
    authenticate,
    canAccess([Roles.ADMIN]),
    validate(CreateUserSchema),
    (req, res) => userController.create(req, res),
);

router.get('/', authenticate, canAccess([Roles.ADMIN]), (req, res) =>
    userController.getAll(req, res),
);

export default router;
