import prisma from "../config/prisma.js";

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.userId;

    const [
      totalPosts,
      totalScheduled,
      totalPublished,
      totalFailed,
      totalQueued,
      totalProcessing,
    ] = await Promise.all([
      prisma.contentPost.count({
        where: { createdById: userId },
      }),

      prisma.publishingJob.count({
        where: {
          post: { is: { createdById: userId } },
          status: "SCHEDULED",
        },
      }),

      prisma.publishingJob.count({
        where: {
          post: { is: { createdById: userId } },
          status: "PUBLISHED",
        },
      }),

      prisma.publishingJob.count({
        where: {
          post: { is: { createdById: userId } },
          status: "FAILED",
        },
      }),

      prisma.publishingJob.count({
        where: {
          post: { is: { createdById: userId } },
          status: "QUEUED",
        },
      }),

      prisma.publishingJob.count({
        where: {
          post: { is: { createdById: userId } },
          status: "PROCESSING",
        },
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalPosts,
        totalScheduled,
        totalPublished,
        totalFailed,
        totalQueued,
        totalProcessing,
      },
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics.",
    });
  }
};

// Get publishing history
export const getPublishingHistory = async (req, res) => {
  try {
    const history = await prisma.publishingJob.findMany({
      where: {
        post: {
          is: {
            createdById: req.user.userId,
          },
        },
      },
      include: {
        post: {
          select: {
            id: true,
            topic: true,
            caption: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });

    return res.status(200).json({
      success: true,
      total: history.length,
      history,
    });
  } catch (error) {
    console.error("Publishing history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch publishing history.",
    });
  }
};