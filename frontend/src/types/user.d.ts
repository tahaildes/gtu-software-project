export type UserRole = "USER" | "ADMIN";

export interface User {
    userId: number;
    email: string;
    fullName: string;
    role: UserRole;
}