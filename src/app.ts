
// app.ts - Fixed version
import express, { type Request, type Response } from "express";
import config from "config";
import connectToDatabase from "./utils/database_connection.js";
import { logInfo } from "./utils/logger.js";
import routes from "./routes/routes.js";
import { deserializeUser } from "./middleware/deserializer.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { restResponseTimeHistogram, startMetricsServer } from "./utils/metrics.js";
import responseTime from 'response-time'
import swaggerDocs from "./utils/swagger.js";
import path from "path";
import fs from "fs";
import multer from "multer";

const PORT = config.get<number>("server.port");

export const app = express();

app.use(cors({
    origin: config.get<string>("frontend.origin"),
    credentials: true
}))

export const uploadsDir = path.resolve(process.cwd(), "uploads");

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    logInfo(`Created uploads directory at : ${uploadsDir}`);
}

app.use("/api/uploads", express.static(uploadsDir));

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, `${uniqueSuffix}-${file.originalname}`);
    },
});

export const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"));
        }
    },
    limits: { fileSize: 10 * 1024 * 1024 },
});

app.use(cookieParser());

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(deserializeUser);

app.use(responseTime((req: Request, res: Response, time: number) => {
    if (req?.route?.path) {
        restResponseTimeHistogram.observe({
            method: req.method,
            route: req.route.path,
            status_code: res.statusCode
        }, time)
    }
}))

app.listen(PORT, async () => {
    logInfo(`Server is running on port ${PORT}`);
    logInfo(`Uploads directory: ${uploadsDir}`);

    await connectToDatabase();

    routes(app);

    startMetricsServer()
    swaggerDocs(app, PORT)
});

