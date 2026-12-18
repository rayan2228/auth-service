import type { Repository } from 'typeorm';
import type { Tenant } from '../entities/Tenants.js';
import type { ITenant } from '../types/index.js';

export class TenantService {
    constructor(private tenantRepository: Repository<Tenant>) {}

    async create(tenantData: ITenant) {
        return await this.tenantRepository.save(tenantData);
    }
}
