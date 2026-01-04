
import jwt from "jsonwebtoken"

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { logError } from "./logger.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const privateKey = fs.readFileSync(path.resolve(__dirname, "../utils/keys/private.pem"), "utf8");
const publicKey = fs.readFileSync(path.resolve(__dirname, "../utils/keys/public.pem"), "utf8");


export function signJwt(object: object, options?: jwt.SignOptions | undefined) {
    try {
        return jwt.sign(object, privateKey, {
            ...(options && options),
            algorithm: "RS256"
        })
    } catch (error) {
        logError(`Error signing JWT : ${error}`)
        throw new Error(error instanceof Error ? error.message : String(error))
    }
}

export function verifyJwt(token: string) {
    try {
        const decoded = jwt.verify(token, publicKey);
        return {
            valid: true,
            expired: false,
            decoded
        };

    } catch (error: unknown) {
        if (error instanceof jwt.TokenExpiredError) {
            return {
                valid: false,
                expired: true,
                decoded: null
            };
        }
        return {
            valid: false,
            expired: true,
            decoded: null
        };
    }
}


