import { Worker } from "bullmq";
import redis from "../config/redis.js";
import prisma from "../config/prisma.js";
import { publishToSocialPlatform } from "../services/publishing.service.js";

const publishingWorker = new Worker(
  "social-media-publishing",
  async (job) => {
    const { publishingJobId } = job.data;

    const publishingJob = await prisma.publishingJob.findUnique({
      where: { id: publishingJobId },
      include: { post: true },
    });

    if (!publishingJob) {
      throw new Error("Publishing job not found.");
    }

    if (publishingJob.status === "PUBLISHED") {
      return { success: true, message: "Already published." };
    }

    if (publishingJob.post.status !== "APPROVED") {
      await prisma.publishingJob.update({
        where: { id: publishingJobId },
        data: {
          status: "FAILED",
          lastError: "Post must be approved before publishing.",
        },
      });

      return { success: false, message: "Post is not approved." };
    }

    await prisma.publishingJob.update({
      where: { id: publishingJobId },
      data: {
        status: "PROCESSING",
        attempts: { increment: 1 },
        lastError: null,
      },
    });

    try {
      const result = await publishToSocialPlatform({
        platform: publishingJob.platform,
        caption: publishingJob.post.caption,
        hashtags: publishingJob.post.hashtags,
        cta: publishingJob.post.cta,
      });

      await prisma.publishingJob.update({
        where: { id: publishingJobId },
        data: {
          status: "PUBLISHED",
          providerPostId: result.providerPostId,
          publishedAt: new Date(result.publishedAt),
          lastError: null,
        },
      });

      console.log(result.message);

      return result;
    } catch (error) {
      const maxAttempts = job.opts.attempts ?? 3;
      const finalAttempt = job.attemptsMade + 1 >= maxAttempts;

      await prisma.publishingJob.update({
        where: { id: publishingJobId },
        data: {
          status: finalAttempt ? "FAILED" : "QUEUED",
          lastError: error.message,
        },
      });

      throw error;
    }
  },
  {
    connection: redis,
    concurrency: 5,
  }
);

publishingWorker.on("completed", (job) => {
  console.log(`Publishing job ${job.id} completed.`);
});

publishingWorker.on("failed", (job, error) => {
  console.error(`Publishing job ${job?.id} failed:`, error.message);
});

publishingWorker.on("error", (error) => {
  console.error("Publishing worker error:", error.message);
});

console.log("Social media publishing worker started.");

export default publishingWorker;