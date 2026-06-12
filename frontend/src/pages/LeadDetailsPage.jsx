import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";

const STATUS_OPTIONS = ["NEW", "CONTACTED", "FOLLOW_UP", "CONVERTED", "LOST"];

const LeadDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [lead, setLead] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [addingNote, setAddingNote] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const fetchLead = async () => {
    try {
      const res = await api.get(`/leads/${id}`);
      setLead(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load lead");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleStatusChange = async (newStatus) => {
    setStatusUpdating(true);
    setError("");
    try {
      const res = await api.patch(`/leads/${id}/status`, { status: newStatus });
      setLead(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    setAddingNote(true);
    setError("");
    try {
      const res = await api.post(`/leads/${id}/notes`, { text: noteText });
      setLead(res.data);
      setNoteText("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add note");
    } finally {
      setAddingNote(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this lead?")) return;
    try {
      await api.delete(`/leads/${id}`);
      navigate("/leads");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete lead");
    }
  };

  if (loading) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  if (!lead) {
    return (
      <Layout>
        <div className="alert alert-error">{error || "Lead not found"}</div>
        <Link to="/leads" className="btn btn-secondary">
          Back to Leads
        </Link>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <h1>{lead.name}</h1>
        <div style={{ display: "flex", gap: 10 }}>
          <Link to={`/leads/${id}/edit`} className="btn btn-secondary">
            Edit
          </Link>
          <button className="btn btn-danger" onClick={handleDelete}>
            Delete
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="detail-grid">
          <div className="detail-item">
            <label>Email</label>
            <div className="value">{lead.email}</div>
          </div>
          <div className="detail-item">
            <label>Phone</label>
            <div className="value">{lead.phone}</div>
          </div>
          <div className="detail-item">
            <label>Company</label>
            <div className="value">{lead.company || "-"}</div>
          </div>
          <div className="detail-item">
            <label>Source</label>
            <div className="value">{lead.source || "-"}</div>
          </div>
          <div className="detail-item">
            <label>Assigned To</label>
            <div className="value">{lead.assignedTo || "-"}</div>
          </div>
          <div className="detail-item">
            <label>Follow-up Date</label>
            <div className="value">
              {lead.followUpDate ? new Date(lead.followUpDate).toLocaleString() : "-"}
            </div>
          </div>
          <div className="detail-item">
            <label>Created At</label>
            <div className="value">{new Date(lead.createdAt).toLocaleString()}</div>
          </div>
          <div className="detail-item">
            <label>Last Updated</label>
            <div className="value">{new Date(lead.updatedAt).toLocaleString()}</div>
          </div>
        </div>

        <div className="form-group" style={{ maxWidth: 280 }}>
          <label>Status</label>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <select
              value={lead.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              disabled={statusUpdating}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
            <StatusBadge status={lead.status} />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Notes & Follow-ups</h2>

        <form onSubmit={handleAddNote} style={{ marginBottom: 16 }}>
          <div className="form-group">
            <textarea
              rows={3}
              placeholder="Add a note about this lead..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={addingNote}>
            {addingNote ? "Adding..." : "Add Note"}
          </button>
        </form>

        {(!lead.notes || lead.notes.length === 0) ? (
          <p style={{ color: "var(--gray-500)" }}>No notes yet.</p>
        ) : (
          [...lead.notes].reverse().map((note) => (
            <div className="note-item" key={note._id}>
              <div>{note.text}</div>
              <div className="note-meta">
                By {note.createdBy} • {new Date(note.createdAt).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
};

export default LeadDetailsPage;
