import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";

const STATUS_OPTIONS = ["NEW", "CONTACTED", "FOLLOW_UP", "CONVERTED", "LOST"];

const LeadsListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Local search input (debounced into URL params)
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");

  const page = parseInt(searchParams.get("page") || "1");
  const status = searchParams.get("status") || "";
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const order = searchParams.get("order") || "desc";
  const search = searchParams.get("search") || "";

  const updateParams = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === "" || value === undefined || value === null) {
        newParams.delete(key);
      } else {
        newParams.set(key, value);
      }
    });
    setSearchParams(newParams);
  };

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = { page, limit: 10, sortBy, order };
      if (status) params.status = status;
      if (search) params.search = search;

      const res = await api.get("/leads", { params });
      setLeads(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch leads");
    } finally {
      setLoading(false);
    }
  }, [page, status, sortBy, order, search]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // Debounce search input -> URL param
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchInput !== search) {
        updateParams({ search: searchInput, page: 1 });
      }
    }, 400);
    return () => clearTimeout(handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleSort = (field) => {
    if (sortBy === field) {
      updateParams({ order: order === "asc" ? "desc" : "asc" });
    } else {
      updateParams({ sortBy: field, order: "asc" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this lead?")) return;
    try {
      await api.delete(`/leads/${id}`);
      fetchLeads();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete lead");
    }
  };

  const sortArrow = (field) => {
    if (sortBy !== field) return "";
    return order === "asc" ? " ▲" : " ▼";
  };

  return (
    <Layout>
      <div className="page-header">
        <h1>Leads</h1>
        <Link to="/leads/new" className="btn btn-primary">
          + Add Lead
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="toolbar">
        <input
          type="text"
          placeholder="Search by name, email, phone, or company..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <select
          value={status}
          onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort("name")}>Name{sortArrow("name")}</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Company</th>
              <th onClick={() => handleSort("status")}>Status{sortArrow("status")}</th>
              <th onClick={() => handleSort("followUpDate")}>Follow-up{sortArrow("followUpDate")}</th>
              <th onClick={() => handleSort("createdAt")}>Created{sortArrow("createdAt")}</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8">Loading...</td>
              </tr>
            ) : leads.length === 0 ? (
              <tr>
                <td colSpan="8">No leads found.</td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead._id}>
                  <td>
                    <Link to={`/leads/${lead._id}`}>{lead.name}</Link>
                  </td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>
                  <td>{lead.company || "-"}</td>
                  <td><StatusBadge status={lead.status} /></td>
                  <td>{lead.followUpDate ? new Date(lead.followUpDate).toLocaleDateString() : "-"}</td>
                  <td>{new Date(lead.createdAt).toLocaleDateString()}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      style={{ marginRight: 6 }}
                      onClick={() => navigate(`/leads/${lead._id}/edit`)}
                    >
                      Edit
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(lead._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => updateParams({ page: page - 1 })}>
            Prev
          </button>
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              className={p === page ? "active" : ""}
              onClick={() => updateParams({ page: p })}
            >
              {p}
            </button>
          ))}
          <button
            disabled={page >= pagination.totalPages}
            onClick={() => updateParams({ page: page + 1 })}
          >
            Next
          </button>
        </div>
      )}
    </Layout>
  );
};

export default LeadsListPage;
