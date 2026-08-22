import "dotenv/config";
import connectMongodb from "../services/mongodb";
import redisClient from "../services/redis";
import startTradeBot from "../main";
import { logger } from "../shared/logger";

export async function bootstrap(): Promise<void> {
  try {
    await connectMongodb();
    logger.info("bootstrap", "MongoDB connected");
    await connectRedis();
  } catch (error) {
    logger.error("bootstrap", "Failed to start application", error);
    process.exit(1);
  }
}

function connectRedis(): Promise<void> {
  return new Promise((resolve, reject) => {
    redisClient.on("connect", () => {
      logger.info("bootstrap", "Redis connected");
      startTradeBot();
      resolve();
    });

    redisClient.on("reconnecting", () => {
      logger.warn("bootstrap", "Redis reconnecting");
    });

    redisClient.on("ready", () => {
      logger.info("bootstrap", "Redis ready");
    });

    redisClient.on("error", (err) => {
      logger.error("bootstrap", "Redis error", err);
      reject(err);
    });

    redisClient.on("end", () => {
      logger.warn("bootstrap", "Redis disconnected — shutting down");
      process.exit(1);
    });

    redisClient.connect().catch(reject);
  });
}
