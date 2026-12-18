import z from 'zod';

export const CreateTenantSchema = z.object({
    name: z
        .string({ message: 'Name is required' })
        .trim()
        .min(1)
        .max(100, { message: 'Name must be under 100 Characters ' }),
    address: z
        .string({ message: 'Address is required' })
        .trim()
        .min(1)
        .max(250, { message: 'Address must be under 250 Characters ' }),
});
