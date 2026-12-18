import type { Response } from 'express';
import type { TenantService } from '../services/TenantService.js';
import type { CreateTenantRequest } from '../types/index.js';

export class TenantController {
    constructor(private tenantService: TenantService) {}
    async create(req: CreateTenantRequest, res: Response) {
        const { address, name } = req.body;
        await this.tenantService.create({ address, name });
        res.status(201).json({});
    }
}
