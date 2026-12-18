import createHttpError from 'http-errors';
import { Brackets, type Repository } from 'typeorm';
import { saltRound } from '../constants/index.js';
import { User } from '../entities/User.js';
import type { UserData, UserQueryParams } from '../types/index.js';
import { CredentialService } from './credentialService.js';

export class UserService {
    constructor(
        private userRepository: Repository<User>,
        private credentialService: CredentialService,
    ) {}

    async create({
        firstName,
        lastName,
        email,
        password,
        role,
        tenantId,
    }: UserData) {
        const user = await this.userRepository.findOne({ where: { email } });

        if (user) {
            const err = createHttpError(400, 'Email is already exists ');
            throw err;
        }
        const hashPassword = await this.credentialService.hashPassword(
            password,
            saltRound,
        );
        try {
            const createdUser = await this.userRepository.save({
                firstName,
                lastName,
                email,
                password: hashPassword,
                role,
                tenantId,
            });
            return createdUser;
        } catch (error) {
            if ((error as { code?: string }).code === '23505') {
                throw createHttpError(400, 'Email is already exists');
            }
            throw error;
        }
    }
    async findByEmail(email: string) {
        const user = await this.userRepository.findOne({
            where: {
                email,
            },
        });
        return user;
    }
    async findById(id: number) {
        const user = await this.userRepository.findOne({
            where: {
                id,
            },
        });
        return user;
    }

    async getAll(validateQuery: UserQueryParams) {
        const queryBuilder = this.userRepository.createQueryBuilder('user');
        if (validateQuery.q) {
            const searchTerm = `%${validateQuery.q}%`;
            queryBuilder.where(
                new Brackets((qb) => {
                    qb.where(
                        "CONCAT(user.firstName,' ',user.lastName) ILike :q",
                        { q: searchTerm },
                    ).orWhere('user.email ILike :q', { q: searchTerm });
                }),
            );
        }
        if (validateQuery.role) {
            queryBuilder.andWhere('user.role = :role', {
                role: validateQuery.role,
            });
        }

        const result = await queryBuilder
            .leftJoinAndSelect('user.tenant', 'tenant')
            .skip((validateQuery.currentPage - 1) * validateQuery.perPage)
            .take(validateQuery.perPage)
            .orderBy('user.id', 'DESC')
            .getManyAndCount();
        return result;
    }
}
