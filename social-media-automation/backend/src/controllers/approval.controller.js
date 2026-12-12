import { z } from "zod";
import prisma from "../config/prisma.js";

const approvalSchema = z.object({
  action: z.enum(["APPROVED", "REJECTED", "EDITED"]),
  comment: z.string().max(1000).optional(),
  caption: z.string().min(1).optional(),
  hashtags: z.array(z.string()).optional(),
  cta: z.string().optional(),
});

export const reviewContent = async (req, res) => {
  try {
    const { postId } = req.params;

    const validation = approvalSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid approval details.",
        errors: validation.error.issues,
      });
    }

    const { action, comment, caption, hashtags, cta } = validation.data;

    const post = await prisma.contentPost.findFirst({
      where: {
        id: postId,
        createdById: req.user.userId,
      },
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Content post not found.",
      });
    }

    if (post.status !== "DRAFT" && post.status !== "PENDING_APPROVAL") {
      return res.status(400).json({
        success: false,
        message: "This post cannot be reviewed in its current status.",
      });
    }

    if (action === "EDITED" && !caption) {
      return res.status(400).json({
        success: false,
        message: "A caption is required when editing content.",
      });
    }

    if (action === "APPROVED") {
      const result = await prisma.$transaction(async (tx) => {
        const updatedPost = await tx.contentPost.update({
          where: { id: postId },
          data: { status: "APPROVED" },
        });

        await tx.approvalHistory.create({
          data: {
            postId,
            reviewerId: req.user.userId,
            action: "APPROVED",
            comment,
          },
        });

        return updatedPost;
      });

      return res.status(200).json({
        success: true,
        message: "Content approved successfully.",
        post: result,
      });
    }

    if (action === "REJECTED") {
      const result = await prisma.$transaction(async (tx) => {
        const updatedPost = await tx.contentPost.update({
          where: { id: postId },
          data: { status: "REJECTED" },
        });

        await tx.approvalHistory.create({
          data: {
            postId,
            reviewerId: req.user.userId,
            action: "REJECTED",
            comment,
          },
        });

        return updatedPost;
      });

      return res.status(200).json({
        success: true,
        message: "Content rejected successfully.",
        post: result,
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedPost = await tx.contentPost.update({
        where: { id: postId },
        data: {
          caption,
          ...(hashtags !== undefined && { hashtags }),
          ...(cta !== undefined && { cta }),
          status: "DRAFT",
        },
      });

      await tx.approvalHistory.create({
        data: {
          postId,
          reviewerId: req.user.userId,
          action: "EDITED",
          comment,
        },
      });

      return updatedPost;
    });

    return res.status(200).json({
      success: true,
      message: "Content edited and saved as draft.",
      post: result,
    });
  } catch (error) {
    console.error("Approval error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process content review.",
    });
  }
};

export const getApprovalHistory = async (req, res) => {
  try {
    const post = await prisma.contentPost.findFirst({
      where: {
        id: req.params.postId,
        createdById: req.user.userId,
      },
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Content post not found.",
      });
    }

    const history = await prisma.approvalHistory.findMany({
      where: { postId: post.id },
      include: {
        reviewer: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("Approval history error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch approval history.",
    });
  }
};