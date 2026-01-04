// src/@types/user.type.ts
export type UserRole = 'client' | 'merchant' | 'admin';

export interface IUser {
    _id: string;
    email: string;
    name: string;
    picture?: string;
    isAdmin: boolean;
    isMerchant: boolean;
    isGoogleAccount: boolean;
    preferences?: {
        notifications: {
            emailNotifications: boolean;
            pushNotifications: boolean;
            marketingEmails: boolean;
        };
        privacy: {
            profileVisibility: 'public' | 'private';
            showEmail: boolean;
        };
    };
    createdAt: Date;
    updatedAt: Date;
    __v: number;
    session: string;
    iat: number;
    exp: number;
}

// Helper pour dÃ©terminer le rÃ´le principal
export function getUserRole(user: IUser | null): UserRole {
    if (!user) return 'client';
    if (user.isAdmin) return 'admin';
    if (user.isMerchant) return 'merchant';
    return 'client';
}

// Permissions par rÃ´le
export const RolePermissions = {
    client: {
        canViewProducts: true,
        canPurchase: true,
        canReview: true,
        canManageProducts: false,
        canViewAllOrders: false,
        canViewStats: false,
        canManageUsers: false,
    },
    merchant: {
        canViewProducts: true,
        canPurchase: true,
        canReview: true,
        canManageProducts: true,
        canViewAllOrders: false,
        canViewStats: true,
        canManageUsers: false,
    },
    admin: {
        canViewProducts: true,
        canPurchase: true,
        canReview: true,
        canManageProducts: true,
        canViewAllOrders: true,
        canViewStats: true,
        canManageUsers: true,
    },
} as const;

export type Permission = keyof typeof RolePermissions.client;

export function hasPermission(user: IUser | null, permission: Permission): boolean {
    const role = getUserRole(user);
    return RolePermissions[role][permission];
}

