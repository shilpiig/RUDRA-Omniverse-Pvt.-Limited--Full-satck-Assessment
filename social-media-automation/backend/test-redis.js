import redis from "./src/config/redis.js";

async function testRedis() {
  try {
    const result = await redis.ping();

    console.log("Redis connection successful!");
    console.log("Ping response:", result);
  } catch (error) {
    console.error("Redis connection failed:", error.message);
  } finally {
    await redis.quit();
  }
}

testRedis();