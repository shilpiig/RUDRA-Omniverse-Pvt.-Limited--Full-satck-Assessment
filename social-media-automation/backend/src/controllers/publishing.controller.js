import { z } from "zod";
import { createHash } from "crypto";
import prisma from "../config/prisma.js";
import { publishingQueue } from "../queues/publishing.queue.js";

const publishSchema = z.object({
  platform: z.enum(["FACEBOOK", "INSTAGRAM"]),
  scheduledAt: z.string().datetime().optional(),
  idempotencyKey: z.string().min(8).max(200).optional(),
});

export const schedulePublishing = async (req, res) => {
  let publishingJob;
  let idempotencyKey;

  try {
    const { postId } = req.params;

    const validation = publishSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid publishing details.",
        errors: validation.error.issues,
      });
    }

    const { platform, scheduledAt } = validation.data;
    const requestedKey =
      validation.data.idempotencyKey ||
      req.headers["idempotency-key"];

    const post = await prisma.contentPost.findFirst({
      where: {
        id: postId,
        createdById: req.user.userId,
      },
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found.",
      });
    }

    if (post.status !== "APPROVED") {
      return res.status(400).json({
        success: false,
        message: "Only approved posts can be published.",
      });
    }

    const publishTime = scheduledAt ? new Date(scheduledAt) : new Date();

    if (scheduledAt && publishTime <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Scheduled time must be in the future.",
      });
    }

    idempotencyKey =
      requestedKey ||
      createHash("sha256")
        .update(`${postId}:${platform}:${scheduledAt || "immediate"}`)
        .digest("hex");

    const existingJob = await prisma.publishingJob.findUnique({
      where: { idempotencyKey },
    });

    if (existingJob) {
      return res.status(200).json({
        success: true,
        message: "Publishing request was already submitted.",
        publishingJob: existingJob,
        duplicate: true,
      });
    }

    publishingJob = await prisma.publishingJob.create({
      data: {
        postId,
        platform,
        status: scheduledAt ? "SCHEDULED" : "QUEUED",
        scheduledAt: scheduledAt ? publishTime : null,
        idempotencyKey,
      },
    });

    const delay = scheduledAt
      ? publishTime.getTime() - Date.now()
      : 0;

    await publishingQueue.add(
      "publish-post",
      { publishingJobId: publishingJob.id },
      {
        jobId: publishingJob.id,
        delay,
      }
    );

    return res.status(201).json({
      success: true,
      message: scheduledAt
        ? "Post scheduled successfully."
        : "Post added to publishing queue.",
      publishingJob,
    });
  } catch (error) {
    console.error("Publishing scheduling error:", error);

    if (error?.code === "P2002") {
      const existingJob = await prisma.publishingJob.findUnique({
        where: { idempotencyKey },
      }).catch(() => null);

      if (existingJob) {
        return res.status(200).json({
          success: true,
          message: "Publishing request was already submitted.",
          publishingJob: existingJob,
          duplicate: true,
        });
      }
    }

    if (publishingJob) {
      await prisma.publishingJob.update({
        where: { id: publishingJob.id },
        data: {
          status: "FAILED",
          lastError: "Unable to add job to publishing queue.",
        },
      }).catch(() => {});
    }

    return res.status(500).json({
      success: false,
      message: "Unable to schedule publishing.",
    });
  }
};