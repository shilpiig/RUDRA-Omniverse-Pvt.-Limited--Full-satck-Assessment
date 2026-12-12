export const publishToSocialPlatform = async ({
  platform,
  caption,
  hashtags,
  cta,
}) => {
  console.log("--------------------------------");
  console.log("Mock Social Media Publishing");
  console.log("Platform:", platform);
  console.log("Caption:", caption);
  console.log("Hashtags:", hashtags.join(" "));
  console.log("CTA:", cta);
  console.log("--------------------------------");

  // Simulate an external publishing API call
  await new Promise((resolve) => setTimeout(resolve, 2000));

  // Simulated successful publishing response
  return {
    success: true,
    providerPostId: `mock-${platform.toLowerCase()}-${Date.now()}`,
    platform,
    publishedAt: new Date().toISOString(),
    message: `Successfully published to ${platform} (mock provider).`,
  };
};