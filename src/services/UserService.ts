import createHttpError from 'http-errors';
import type { Repository } from 'typeorm';
import { saltRound } from '../constants/index.js';
import { User } from '../entities/User.js';
import type { UserData } from '../types/index.js';
import { CredentialService } from './credentialService.js';

export class UserService {
    constructor(
        private userRepository: Repository<User>,
        private credentialService: CredentialService,
    ) {}

    async create({ firstName, lastName, email, password }: UserData) {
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
}
