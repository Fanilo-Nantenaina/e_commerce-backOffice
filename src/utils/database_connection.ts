
import mongoose from "mongoose"
import config from "config"
import { logError, logInfo } from "./logger.js";

async function connectToDatabase() {
    const DbConfig = {
        type: config.get<string>('database.DB_TYPE'),
        host: config.get<string>('database.DB_HOST'),
        port: config.get<number>('database.DB_PORT'),
        name: config.get<string>('database.DB_NAME'),
    }
    /*  
        const DB_OPTIONS = {
            user: config.get<string>('database.DB_USER'),
            pass: config.get<string>('database.DB_PASSWORD'),
        }   
    */
    try {
        const uri = `${DbConfig.type}://${DbConfig.host}:${DbConfig.port}/${DbConfig.name}`;
        await mongoose.connect(uri)

        logInfo('Database connected successfully')
    } catch (error) {
        logError(`Database connection failed : ${error}`)
        process.exit(1)
    }
}

export default connectToDatabase


