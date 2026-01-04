
import config from "config"
import type { UserDocument, UserInput } from "../models/user.model.js"
import UserModel from "../models/user.model.js"
import type { FilterQuery, QueryOptions, UpdateQuery } from "mongoose"
import axios from "axios"
import qs from "querystring"
import { GoogleAccountError, InvalidCredentialsError } from "../utils/error_handlers.js"
import { sanitizeUser } from "../utils/sanitizeUser.js"

interface GoogleUser {
    id: string;
    email: string;
    verified_email: boolean;
    name: string;
    given_name: string;
    family_name: string;
    picture: string;
    locale: string;
}

interface GoogleTokens {
    access_token: string;
    expires_in: number;
    refresh_token: string;
    scope: string;
    id_token: string;
}

//export async function createUser(input: Partial<UserDocument>) {
export async function createUser(input: UserInput) {
    try {
        const user = await UserModel.create(input)
        return sanitizeUser(user)
    } catch (error: unknown) {
        throw new Error(error instanceof Error ? error.message : String(error))
    }
}

export async function validatePassword({ email, password }: { email: string; password: string }) {
    const user = await UserModel.findOne({ email }).select("+password +isGoogleAccount");

    if (!user) {
        throw new InvalidCredentialsError("EMAIL_NOT_FOUND", "Adresse e-mail incorrecte");
    }

    if (user.isGoogleAccount) {
        throw new GoogleAccountError(
            "GOOGLE_ACCOUNT_LOGIN_REQUIRED",
            "This account is linked to Google. Please sign in with Google to access your account."
        );
    }

    if (!user.password) {
        throw new GoogleAccountError(
            "NO_PASSWORD_SET",
            "No password is associated with this account. Please sign in with Google."
        );
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
        throw new InvalidCredentialsError("INVALID_PASSWORD", "Mot de passe incorrect");
    }

    return sanitizeUser(user);
}


export async function findUser(query: FilterQuery<UserDocument>) {
    return await UserModel.findOne(query).lean();
}

export async function findAllUsers(
    query: FilterQuery<UserDocument>,
    options: { page: number; limit: number; sort?: Record<string, 1 | -1> } = { page: 1, limit: 10 }
) {
    const { page, limit, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    try {
        const users = await UserModel
            .find(query)
            .select('-password -__v')
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .lean();

        const totalUsers = await UserModel.countDocuments(query);
        const totalPages = Math.ceil(totalUsers / limit);

        return {
            users,
            totalUsers,
            totalPages,
            currentPage: page,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1
        };
    } catch (error) {
        throw new Error(`Failed to get users : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function getGoogleOAuthTokens({ code }: { code: string }): Promise<GoogleTokens> {
    const url = "https://oauth2.googleapis.com/token";

    const values = {
        code,
        client_id: config.get<string>("GOOGLE_CREDENTIALS.CLIENT_ID"),
        client_secret: config.get<string>("GOOGLE_CREDENTIALS.CLIENT_SECRET"),
        redirect_uri: config.get<string>("GOOGLE_CREDENTIALS.REDIRECT_URI_LOGIN"),
        grant_type: "authorization_code",
    };

    try {
        const response = await axios.post<GoogleTokens>(url, qs.stringify(values), {
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
            },
        });
        return response.data;
    } catch (error) {
        throw new Error(`Failed to get Google OAuth tokens : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function getGoogleUser({ id_token, access_token }: { id_token: string; access_token: string }): Promise<GoogleUser> {
    try {
        const response = await axios.get<GoogleUser>(`https://www.googleapis.com/oauth2/v2/userinfo?alt=json&access_token=${access_token}`, {
            headers: {
                Authorization: `Bearer ${id_token}`,
            },
        });
        return response.data;
    } catch (error) {
        throw new Error(`Failed to get Google user info : ${error instanceof Error ? error.message : String(error)}`);
    }
}

export async function findAndUpdateUser(query: FilterQuery<UserDocument>, update: UpdateQuery<UserDocument>, options: QueryOptions = {}) {
    const user = await UserModel.findOneAndUpdate(query, update, options);
    return user ? sanitizeUser(user) : null;
}

