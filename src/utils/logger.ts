
import logger from "pino"
import dayjs from "dayjs"

const log = logger({
    transport: {
        target: "pino-pretty",
        options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname"
        }
    }
})

export const logInfo = (message: string) => {
    log.info({ time: dayjs().format() }, message)
}

export const logError = (message: string) => {
    log.error({ time: dayjs().format() }, message)
}

