import z from 'zod';
import { Roles } from '../constants/index.js';

export const ListUsersSchema = z.object({
    q: z.string().trim().default(''),

    currentPage: z.coerce.number().int().min(1).default(1),

    perPage: z.coerce.number().int().min(1).max(100).default(10),

    role: z.enum(Roles).default(Roles.CUSTOMER),
});

export type UserQueryParams = z.infer<typeof ListUsersSchema>;
