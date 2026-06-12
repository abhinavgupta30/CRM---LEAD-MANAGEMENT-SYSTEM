import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";

const STATUS_LABELS = {
  NEW: "New",
  CONTACTED: "Contacted",
  FOLLOW_UP: "Follow Up",
  CONVERTED: "Converted",
  LOST: "Lost",
};

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [followUps, setFollowUps] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, followUpsRes] = await Promise.all([
          api.get("/leads/stats"),
          api.get("/leads/follow-ups"),
        ]);
        setStats(statsRes.data);
        setFollowUps(followUpsRes.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <Layout>
      <div className="page-header">
        <h1>Dashboard</h1>
        <Link to="/leads/new" className="btn btn-primary">
          + Add Lead
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{stats?.total ?? 0}</div>
              <div className="stat-label">Total Leads</div>
            </div>
            {Object.entries(stats?.byStatus || {}).map(([status, count]) => (
              <div className="stat-card" key={status}>
                <div className="stat-value">{count}</div>
                <div className="stat-label">{STATUS_LABELS[status] || status}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Pending Follow-ups</h2>
            {followUps.length === 0 ? (
              <p style={{ color: "var(--gray-500)" }}>No follow-ups due. You're all caught up!</p>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Follow-up Date</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {followUps.map((lead) => (
                      <tr key={lead._id}>
                        <td>{lead.name}</td>
                        <td>{lead.email}</td>
                        <td><StatusBadge status={lead.status} /></td>
                        <td>{new Date(lead.followUpDate).toLocaleString()}</td>
                        <td>
                          <Link to={`/leads/${lead._id}`} className="btn btn-secondary btn-sm">
                            View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
};

export default DashboardPage;
