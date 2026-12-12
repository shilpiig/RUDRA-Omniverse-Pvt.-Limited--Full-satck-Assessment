import "dotenv/config";
import Redis from "ioredis";

const redisOptions = {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
};

const redis = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL, redisOptions)
  : new Redis({
      ...redisOptions,
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: Number(process.env.REDIS_PORT || 6379),
    });

redis.on("connect", () => {
  console.log("Connecting to Upstash Redis...");
});

redis.on("ready", () => {
  console.log("Upstash Redis connected successfully!");
});

redis.on("error", (error) => {
  console.error("Redis connection error:", error.message);
});

export default redis;