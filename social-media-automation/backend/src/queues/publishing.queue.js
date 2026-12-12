import { Queue } from "bullmq";
import redis from "../config/redis.js";

export const publishingQueue = new Queue("social-media-publishing", {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 5000,
    },
    removeOnComplete: {
      age: 86400,
    },
    removeOnFail: false,
  },
});

publishingQueue.on("error", (error) => {
  console.error("Publishing queue error:", error.message);
});

console.log("Social media publishing queue initialized.");