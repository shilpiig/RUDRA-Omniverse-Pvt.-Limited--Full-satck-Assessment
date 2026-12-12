
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/authStore";
import api from "../services/api";
import {
  LayoutDashboard,
  FileText,
  CalendarClock,
  CheckCircle,
  XCircle,
  Clock,
  LogOut,
} from "lucide-react";

function Dashboard() {
  const { user, logout } = useAuth();

  const [stats, setStats] = useState({
    totalPosts: 0,
    totalScheduled: 0,
    totalPublished: 0,
    totalFailed: 0,
    totalQueued: 0,
    totalProcessing: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [statsResponse, historyResponse] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/dashboard/history"),
        ]);
        setStats(statsResponse.data.stats || statsResponse.data);
        setHistory(historyResponse.data.history || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Posts",
      value: stats.totalPosts,
      icon: FileText,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Scheduled",
      value: stats.totalScheduled,
      icon: CalendarClock,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Published",
      value: stats.totalPublished,
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Failed",
      value: stats.totalFailed,
      icon: XCircle,
      color: "bg-red-100 text-red-600",
    },
    {
      title: "Queued",
      value: stats.totalQueued,
      icon: Clock,
      color: "bg-yellow-100 text-yellow-700",
    },
    {
      title: "Processing",
      value: stats.totalProcessing,
      icon: LayoutDashboard,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="flex items-center justify-between border-b bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            SocialPilot AI
          </h1>
          <p className="text-sm text-slate-500">
            Social Media Automation Platform
          </p>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/create-content"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Create Content
          </Link>
          <span className="text-sm text-slate-600">
            {user?.name}
          </span>

          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <h2 className="text-2xl font-bold text-slate-800">
          Dashboard Overview
        </h2>

        <p className="mt-1 text-slate-500">
          Monitor your social media content and publishing activity.
        </p>

        {error && (
          <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="mt-8 text-slate-500">Loading statistics...</p>
        ) : (
          <>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {statCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-slate-500">
                        {card.title}
                      </p>

                      <div className={`rounded-lg p-3 ${card.color}`}>
                        <Icon size={22} />
                      </div>
                    </div>

                    <p className="mt-5 text-3xl font-bold text-slate-800">
                      {card.value ?? 0}
                    </p>
                  </div>
                );
              })}
            </div>

            <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b px-6 py-4">
                <h3 className="font-semibold text-slate-800">
                  Publishing History
                </h3>
              </div>

              {history.length === 0 ? (
                <p className="p-6 text-sm text-slate-500">
                  No publishing jobs yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500">
                      <tr>
                        <th className="px-6 py-3">Topic</th>
                        <th className="px-6 py-3">Platform</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Attempts</th>
                        <th className="px-6 py-3">Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((job) => (
                        <tr key={job.id} className="border-t">
                          <td className="max-w-xs px-6 py-4 text-slate-700">
                            {job.post?.topic || "Untitled post"}
                          </td>
                          <td className="px-6 py-4">{job.platform}</td>
                          <td className="px-6 py-4">
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">
                              {job.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">{job.attempts}</td>
                          <td className="px-6 py-4 text-slate-500">
                            {new Date(job.updatedAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
