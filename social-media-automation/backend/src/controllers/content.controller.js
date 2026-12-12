import { z } from "zod";
import prisma from "../config/prisma.js";
import {
  generateSocialContent,
  validateSocialContentClaims,
} from "../services/ai.service.js";

const generateContentSchema = z.object({
  businessName: z.string().min(2).max(120),
  businessDescription: z.string().min(10).max(1000),
  keyFacts: z.string().max(2000).optional(),
  topic: z.string().min(3).max(200),
  audience: z.string().min(2).max(200),
  tone: z.enum([
    "professional",
    "friendly",
    "casual",
    "humorous",
    "inspirational",
    "promotional",
  ]),
});

export const generateContent = async (req, res) => {
  try {
    const validation = generateContentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid content details.",
        errors: validation.error.issues,
      });
    }

    const {
      businessName,
      businessDescription,
      keyFacts,
      topic,
      audience,
      tone,
    } = validation.data;

    // Generate content using OpenAI
    const generated = await generateSocialContent({
      businessName,
      businessDescription,
      keyFacts,
      topic,
      audience,
      tone,
    });

    const claimValidation = validateSocialContentClaims({
      caption: generated.caption,
      keyFacts,
    });

    if (!claimValidation.valid) {
      return res.status(422).json({
        success: false,
        message: claimValidation.message,
      });
    }

    // Save generated content as a draft
    const post = await prisma.contentPost.create({
      data: {
        topic,
        audience,
        tone,
        caption: generated.caption,
        hashtags: generated.hashtags,
        cta: generated.cta,
        status: "DRAFT",
        createdById: req.user.userId,
      },
    });

    return res.status(201).json({
      success: true,
      message: "AI content generated and saved as draft.",
      post,
    });
  } catch (error) {
    console.error("Content generation error:", error);

    return res.status(502).json({
      success: false,
      message: "Unable to generate content. Please try again.",
    });
  }
};

export const regenerateContent = async (req, res) => {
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

    if (post.status !== "DRAFT") {
      return res.status(400).json({
        success: false,
        message: "Only draft posts can be regenerated.",
      });
    }

    const generated = await generateSocialContent({
      businessName: "Your business",
      businessDescription: post.topic,
      keyFacts: "",
      topic: post.topic,
      audience: post.audience,
      tone: post.tone,
    });

    const claimValidation = validateSocialContentClaims({
      caption: generated.caption,
    });

    if (!claimValidation.valid) {
      return res.status(422).json({ success: false, message: claimValidation.message });
    }

    const updatedPost = await prisma.contentPost.update({
      where: { id: post.id },
      data: {
        caption: generated.caption,
        hashtags: generated.hashtags,
        cta: generated.cta,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Content regenerated successfully.",
      post: updatedPost,
    });
  } catch (error) {
    console.error("Content regeneration error:", error);
    return res.status(502).json({
      success: false,
      message: "Unable to regenerate content.",
    });
  }
};