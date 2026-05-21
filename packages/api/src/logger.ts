import pino from "pino";

export function createLogger() {
  return pino({
    transport: {
      target: "pino-pretty",
      options: {
        colorize: true,
        translateTime: "SYS:standard",
        ignore: "pid,hostname",
      },
    },
  });
}

export type Logger = ReturnType<typeof createLogger>;
