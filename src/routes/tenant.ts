import e from 'express';
import { Roles } from '../constants/index.js';
import { AppDataSource } from '../data-source.js';
import { Tenant } from '../entities/Tenants.js';
import authenticate from '../middlewares/authenticate.js';
import { canAccess } from '../middlewares/canAccess.js';
import { validate } from '../middlewares/validate.js';
import { CreateTenantSchema } from '../validators/tenant.js';
import { TenantController } from './../controllers/TenantController.js';
import { TenantService } from './../services/TenantService.js';
const router = e.Router();

const tenantRepository = AppDataSource.getRepository(Tenant);
const tenantService = new TenantService(tenantRepository);
const tenantController = new TenantController(tenantService);

router.post(
    '/',
    authenticate,
    canAccess([Roles.ADMIN]),
    validate(CreateTenantSchema),
    (req, res) => tenantController.create(req, res),
);

export default router;
