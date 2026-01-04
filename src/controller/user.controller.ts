
import type { Request, Response } from "express"
import { createUser, findAllUsers } from "../service/user.service.js"
import type { CreateUserInput, DeleteUserInput, GetAllUsersInput } from "../schema/user.schema.js"
import _ from "lodash";
import UserModel from "../models/user.model.js";
import { deleteSessionHandler } from "./session.controller.js";
import { sanitizeUser } from "../utils/sanitizeUser.js";

export async function createUserHandler(req: Request<object, object, CreateUserInput["body"]>, res: Response) {
    try {
        const user = await createUser(req.body)
        return res.status(201).send(_.omit(user, ["password"]));
    } catch (error: unknown) {
        return res.status(409).send(error instanceof Error ? error.message : String(error));
    }
}

export async function getCurrentUser(req: Request, res: Response) {
    return res.send(sanitizeUser(res.locals.user))
}

export async function getAllUsersHandler(
    req: Request<object, object, object, GetAllUsersInput["query"]>,
    res: Response
) {
    const { page = 1, limit = 10, search, role } = req.query;

    const filters: Record<string, unknown> = {};

    if (search) {
        filters.$or = [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
        ];
    }

    if (role) {
        filters.role = role;
    }

    const options = {
        page: Number(page),
        limit: Number(limit),
        sort: { createdAt: -1 }
    };

    const result = await findAllUsers(filters, { ...options, sort: { createdAt: -1 as const } });

    return res.status(200).send({
        users: result.users,
        totalUsers: result.totalUsers,
        totalPages: result.totalPages,
        currentPage: result.currentPage,
        hasNextPage: result.hasNextPage,
        hasPrevPage: result.hasPrevPage
    });
}

export async function deleteUserHandler(req: Request<object, object, DeleteUserInput["body"]>, res: Response) {
    try {
        const currentUser = res.locals.user;

        if (!currentUser) {
            return res.status(401).send("You must be logged in to access this resource");
        }

        let userToDelete;

        if (req.body.email) {
            userToDelete = await UserModel.findOne({ email: req.body.email });

            if (!userToDelete) {
                return res.status(404).send("User not found");
            }

            const canDelete = currentUser.isAdmin || (userToDelete._id as string) === (currentUser._id as string);

            if (!canDelete) {
                return res.status(403).send("You do not have permission to delete this user");
            }
        } else {
            userToDelete = currentUser;
        }

        const deleteResult = await UserModel.deleteOne({ _id: userToDelete._id });

        if (deleteResult.deletedCount === 0) {
            return res.status(500).send("Failed to delete user");
        }

        await deleteSessionHandler(req as Request<Record<string, string>>, res);
        return res.status(204).send();

    } catch (error: unknown) {
        return res.status(500).send(error instanceof Error ? error.message : "Internal server error");
    }
}

