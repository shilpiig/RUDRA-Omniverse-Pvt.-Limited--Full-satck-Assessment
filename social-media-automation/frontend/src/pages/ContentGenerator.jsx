
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import {
  Sparkles,
  Copy,
  RefreshCw,
  FileText,
  Pencil,
  CheckCircle,
  XCircle,
} from "lucide-react";

function ContentGenerator() {
  const [form, setForm] = useState({
    businessName: "",
    businessDescription: "",
    keyFacts: "",
    topic: "",
    audience: "",
    tone: "professional",
  });

  const [post, setPost] = useState(null);

  const [loading, setLoading] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [editedCaption, setEditedCaption] = useState("");
  const [editedHashtags, setEditedHashtags] = useState("");
  const [editedCta, setEditedCta] = useState("");
  const [publishPlatform, setPublishPlatform] = useState("INSTAGRAM");
  const [scheduledAt, setScheduledAt] = useState("");
  const [publishingResult, setPublishingResult] = useState(null);

  const tones = [
    "professional",
    "friendly",
    "casual",
    "humorous",
    "inspirational",
    "promotional",
  ];

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Generate AI content
  const handleGenerate = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");
    setPost(null);
    setIsEditing(false);
    setPublishingResult(null);

    try {
      const response = await api.post("/content/generate", form);

      setPost(response.data.post);
      setMessage("AI content generated and saved as a draft!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to generate content. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Copy generated content
  const copyContent = async () => {
    if (!post) return;

    const content = [
      post.caption,
      (post.hashtags || []).join(" "),
      post.cta,
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(content);
      setMessage("Content copied successfully!");
      setError("");
    } catch {
      setError("Unable to copy content.");
    }
  };

  // Start editing
  const startEditing = () => {
    setEditedCaption(post.caption);
    setEditedHashtags((post.hashtags || []).join(" "));
    setEditedCta(post.cta || "");
    setIsEditing(true);
    setError("");
    setMessage("");
  };

  // Save edited content
  const saveEdits = async () => {
    if (!editedCaption.trim()) {
      setError("Caption cannot be empty.");
      return;
    }

    setReviewLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/approvals/${post.id}/review`,
        {
          action: "EDITED",
          caption: editedCaption,
          hashtags: editedHashtags
            .split(/\s+/)
            .filter(Boolean),
          cta: editedCta,
          comment: "Content edited by user.",
        }
      );

      setPost(response.data.post);
      setIsEditing(false);
      setMessage("Your changes have been saved successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your changes."
      );
    } finally {
      setReviewLoading(false);
    }
  };

  // Approve or reject content
  const reviewContent = async (action) => {
    const confirmed = window.confirm(
      action === "APPROVED"
        ? "Are you sure you want to approve this content?"
        : "Are you sure you want to reject this content?"
    );

    if (!confirmed) return;

    setReviewLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/approvals/${post.id}/review`,
        {
          action,
          comment:
            action === "APPROVED"
              ? "Content reviewed and approved."
              : "Content rejected. Please revise it.",
        }
      );

      setPost(response.data.post);

      setMessage(
        action === "APPROVED"
          ? "Content approved successfully!"
          : "Content rejected successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update content approval status."
      );
    } finally {
      setReviewLoading(false);
    }
  };

  const regenerateContent = async () => {
    if (!post) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post(`/content/${post.id}/regenerate`);
      setPost(response.data.post);
      setMessage("Content regenerated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to regenerate content."
      );
    } finally {
      setLoading(false);
    }
  };

  const publishContent = async () => {
    if (!post) return;

    setReviewLoading(true);
    setError("");
    setMessage("");
    setPublishingResult(null);

    try {
      const response = await api.post(
        `/publishing/${post.id}/publish`,
        {
          platform: publishPlatform,
          ...(scheduledAt
            ? { scheduledAt: new Date(scheduledAt).toISOString() }
            : {}),
        }
      );

      setPublishingResult(response.data.publishingJob);
      setMessage(
        scheduledAt
          ? "Post scheduled successfully."
          : "Post queued for mock publishing."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit the publishing job."
      );
    } finally {
      setReviewLoading(false);
    }
  };

  // Create another post
  const createAnother = () => {
    setPost(null);
    setIsEditing(false);
    setError("");
    setMessage("");
    setPublishingResult(null);
  };

  return (
    <div className="min-h-screen bg-slate-100 px-6 py-8">
      <div className="mx-auto max-w-5xl">

        {/* Page Heading */}
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
            <Sparkles size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              AI Content Generator
            </h1>
            <p className="text-sm text-slate-500">
              Create engaging social media content with AI.
            </p>
          </div>
        </div>

        {/* Content Generation Form */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-lg font-semibold text-slate-800">
            Business and Content Details
          </h2>

          <form onSubmit={handleGenerate} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Business Name
              </label>

              <input
                name="businessName"
                value={form.businessName}
                onChange={handleChange}
                placeholder="Enter your business name"
                required
                minLength={2}
                maxLength={120}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Business Description
              </label>

              <textarea
                name="businessDescription"
                value={form.businessDescription}
                onChange={handleChange}
                placeholder="Describe your business, products or services..."
                required
                minLength={10}
                maxLength={1000}
                rows={3}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Verified Business Facts (Optional)
              </label>

              <textarea
                name="keyFacts"
                value={form.keyFacts}
                onChange={handleChange}
                placeholder="Add verified prices, offers, certifications or other facts..."
                maxLength={2000}
                rows={2}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />

              <p className="mt-1 text-xs text-slate-400">
                Provide verified information to help AI avoid unsupported claims.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Content Topic
              </label>

              <input
                name="topic"
                value={form.topic}
                onChange={handleChange}
                placeholder="Example: New product launch"
                required
                minLength={3}
                maxLength={200}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Target Audience
              </label>

              <input
                name="audience"
                value={form.audience}
                onChange={handleChange}
                placeholder="Example: Young professionals"
                required
                minLength={2}
                maxLength={200}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Content Tone
              </label>

              <select
                name="tone"
                value={form.tone}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              >
                {tones.map((tone) => (
                  <option key={tone} value={tone}>
                    {tone.charAt(0).toUpperCase() + tone.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-purple-600 py-3 font-semibold text-white hover:bg-purple-700 disabled:opacity-60"
            >
              <Sparkles size={18} />
              {loading ? "Generating..." : "Generate AI Content"}
            </button>
          </form>
        </div>

        {/* Error and Success Messages */}
        {error && (
          <div className="mt-5 rounded-lg bg-red-100 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-5 rounded-lg bg-green-100 p-4 text-sm text-green-700">
            {message}
            {publishingResult && (
              <Link
                to="/dashboard"
                className="ml-2 font-semibold underline underline-offset-2"
              >
                View in Dashboard
              </Link>
            )}
          </div>
        )}

        {/* Generated Content */}
        {post && (
          <div className="mt-8 rounded-xl border bg-white p-6 shadow-sm">

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Generated Content
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  <FileText size={14} className="mr-1 inline" />
                  Review your generated content before publishing.
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  post.status === "APPROVED"
                    ? "bg-green-100 text-green-700"
                    : post.status === "REJECTED"
                    ? "bg-red-100 text-red-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {post.status}
              </span>
            </div>

            <div className="space-y-5">

              {/* Caption */}
              <div>
                <h3 className="mb-2 font-semibold text-slate-700">
                  Caption
                </h3>

                {isEditing ? (
                  <textarea
                    value={editedCaption}
                    onChange={(e) => setEditedCaption(e.target.value)}
                    rows={5}
                    className="w-full rounded-lg border border-slate-300 p-4 outline-none focus:border-blue-500"
                  />
                ) : (
                  <p className="whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-slate-700">
                    {post.caption}
                  </p>
                )}
              </div>

              {/* Hashtags */}
              <div>
                <h3 className="mb-2 font-semibold text-slate-700">
                  Hashtags
                </h3>

                {isEditing ? (
                  <input
                    value={editedHashtags}
                    onChange={(e) => setEditedHashtags(e.target.value)}
                    placeholder="#business #marketing"
                    className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
                  />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {(post.hashtags || []).map((tag, index) => (
                      <span
                        key={index}
                        className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Call to Action */}
              <div>
                <h3 className="mb-2 font-semibold text-slate-700">
                  Call to Action
                </h3>

                {isEditing ? (
                  <textarea
                    value={editedCta}
                    onChange={(e) => setEditedCta(e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-blue-500"
                  />
                ) : (
                  <p className="rounded-lg bg-slate-50 p-4 text-slate-700">
                    {post.cta || "No CTA provided."}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 border-t pt-5">

                {isEditing ? (
                  <>
                    <button
                      onClick={saveEdits}
                      disabled={reviewLoading}
                      className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:opacity-60"
                    >
                      {reviewLoading ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      onClick={() => setIsEditing(false)}
                      disabled={reviewLoading}
                      className="rounded-lg border px-5 py-2 text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    {post.status === "DRAFT" && (
                      <>
                        <button
                          onClick={startEditing}
                          className="flex items-center gap-2 rounded-lg border border-blue-600 px-5 py-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={16} />
                          Edit Content
                        </button>

                        <button
                          onClick={() => reviewContent("APPROVED")}
                          disabled={reviewLoading}
                          className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2 text-white hover:bg-green-700 disabled:opacity-60"
                        >
                          <CheckCircle size={16} />
                          {reviewLoading ? "Please wait..." : "Approve"}
                        </button>

                        <button
                          onClick={() => reviewContent("REJECTED")}
                          disabled={reviewLoading}
                          className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2 text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          <XCircle size={16} />
                          {reviewLoading ? "Please wait..." : "Reject"}
                        </button>

                        <button
                          onClick={regenerateContent}
                          disabled={loading}
                          className="flex items-center gap-2 rounded-lg border px-5 py-2 text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                        >
                          <RefreshCw size={16} />
                          {loading ? "Regenerating..." : "Regenerate"}
                        </button>
                      </>
                    )}

                    <button
                      onClick={copyContent}
                      className="flex items-center gap-2 rounded-lg border px-5 py-2 text-slate-700 hover:bg-slate-50"
                    >
                      <Copy size={16} />
                      Copy Content
                    </button>
                  </>
                )}
              </div>
            </div>

            {!isEditing && post.status === "APPROVED" && (
              <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-5">
                <h3 className="font-semibold text-slate-800">
                  Publish Approved Content
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Publishing uses a clearly labelled mock provider.
                </p>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Platform
                    </label>
                    <select
                      value={publishPlatform}
                      onChange={(e) => setPublishPlatform(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white p-3"
                    >
                      <option value="INSTAGRAM">Instagram</option>
                      <option value="FACEBOOK">Facebook</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Schedule (leave empty for immediate)
                    </label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 p-3"
                    />
                  </div>
                </div>

                <button
                  onClick={publishContent}
                  disabled={reviewLoading}
                  className="mt-4 rounded-lg bg-green-600 px-5 py-2 font-medium text-white hover:bg-green-700 disabled:opacity-60"
                >
                  {reviewLoading
                    ? "Submitting..."
                    : scheduledAt
                      ? "Schedule Post"
                      : "Publish Now"}
                </button>
              </div>
            )}

            {/* Create Another Post */}
            {!isEditing && (
              <div className="mt-6 border-t pt-5">
                <button
                  onClick={createAnother}
                  className="flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-800"
                >
                  <RefreshCw size={16} />
                  Create Another Post
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ContentGenerator;
