import bcrypt from 'bcryptjs';

export class CredentialService {
    async hashPassword(password: string, saltRound: number) {
        const salt = await bcrypt.genSalt(saltRound);
        const hashPassword = await bcrypt.hash(password, salt);
        return hashPassword;
    }
    async comparePassword(userPassword: string, hashPassword: string) {
        return await bcrypt.compare(userPassword, hashPassword);
    }
}
