import type { Request, Response } from 'express';
import type { UserService } from '../services/UserService.js';
import type { CreateUserRequest } from '../types/index.js';
import { ListUsersSchema } from '../validators/list-users.js';

export class UserController {
    constructor(private userService: UserService) {}
    async create(req: CreateUserRequest, res: Response) {
        const user = await this.userService.create(req.body);
        res.status(201).json({ id: user.id });
    }

    async getAll(req: Request, res: Response) {
        const validateQuery = ListUsersSchema.parse(req.query);
        const [users, count] = await this.userService.getAll(validateQuery);
        const totalPage = Math.ceil(count / validateQuery.perPage);
        res.json({
            currentPage: validateQuery.currentPage,
            perPage: validateQuery.perPage,
            hasPrevPage: validateQuery.currentPage > 1,
            hasNextPage: validateQuery.currentPage < totalPage,
            totalPage,
            total: count,
            data: users,
        });
    }
}
