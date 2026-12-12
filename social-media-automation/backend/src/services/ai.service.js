
import OpenAI from "openai";
import { z } from "zod";
import { zodTextFormat } from "openai/helpers/zod";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const ContentSchema = z.object({
  caption: z.string(),
  hashtags: z.array(z.string()),
  cta: z.string(),
});

export const validateSocialContentClaims = ({
  caption,
  keyFacts = "",
}) => {
  const unsupportedClaimPatterns = [
    /\b100%\s*(guaranteed|safe|effective|success)\b/i,
    /\b(cures?|guarantees?|eliminates?|proves?)\b/i,
    /\b(best|number one|#1)\b/i,
    /\bovernight\b/i,
  ];

  const text = caption.toLowerCase();
  const suppliedFacts = keyFacts.toLowerCase();

  for (const pattern of unsupportedClaimPatterns) {
    if (pattern.test(text) && !pattern.test(suppliedFacts)) {
      return {
        valid: false,
        message:
          "Generated content contains a potentially unsupported claim. Revise it or provide verified business facts.",
      };
    }
  }

  return { valid: true };
};

export const generateSocialContent = async ({
  businessName,
  businessDescription,
  keyFacts,
  topic,
  audience,
  tone,
}) => {
  const createFallbackContent = () => {
    const facts = keyFacts?.trim();
    return {
      caption: `${businessName} - ${topic}\n\nDesigned for ${audience}, this ${tone} update highlights ${businessDescription.trim().replace(/\s+/g, " ")}. ${facts ? `Key information: ${facts}` : "Learn more and discover how it can support your goals."}`,
      hashtags: [
        `#${businessName.replace(/[^a-zA-Z0-9]/g, "") || "Business"}`,
        "#SocialMedia",
        "#Community",
      ],
      cta: "Learn more and get in touch today.",
    };
  };

  if (!openai) {
    return createFallbackContent();
  }

  try {
    const response = await openai.responses.parse({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",

      input: [
        {
          role: "system",
          content: `
            You are an expert social media content strategist.

            Generate engaging content for Facebook and Instagram.

            Rules:
            1. Write an engaging caption.
            2. Generate relevant hashtags.
            3. Include a clear call-to-action.
            4. Do not invent business facts, offers, prices,
               certifications, or achievements.
            5. Use only the supplied business information.
            6. If information is insufficient, avoid making
               unsupported claims.
            7. Follow the requested tone and target audience.
          `,
        },
        {
          role: "user",
          content: `
            Business name: ${businessName}
            Business description: ${businessDescription}
            Verified business facts: ${keyFacts || "None provided"}
            Topic: ${topic}
            Target audience: ${audience}
            Tone: ${tone}

            Generate the social media content.
          `,
        },
      ],

      text: {
        format: zodTextFormat(ContentSchema, "social_media_content"),
      },
    });

    if (!response.output_parsed) {
      throw new Error("AI could not generate valid social media content.");
    }

    return response.output_parsed;
  } catch (error) {
    console.warn(
      "AI provider unavailable; using the local fallback generator:",
      error.message
    );
    return createFallbackContent();
  }
};
