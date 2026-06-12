import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import Layout from "../components/Layout";

const STATUS_OPTIONS = ["NEW", "CONTACTED", "FOLLOW_UP", "CONVERTED", "LOST"];

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  company: "",
  source: "",
  status: "NEW",
  assignedTo: "",
  followUpDate: "",
};

const toDateTimeLocal = (isoString) => {
  if (!isoString) return "";
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(
    d.getMinutes()
  )}`;
};

const LeadFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;

    const fetchLead = async () => {
      try {
        const res = await api.get(`/leads/${id}`);
        const lead = res.data;
        setForm({
          name: lead.name || "",
          email: lead.email || "",
          phone: lead.phone || "",
          company: lead.company || "",
          source: lead.source || "",
          status: lead.status || "NEW",
          assignedTo: lead.assignedTo || "",
          followUpDate: toDateTimeLocal(lead.followUpDate),
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load lead");
      } finally {
        setLoading(false);
      }
    };

    fetchLead();
  }, [id, isEdit]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      ...form,
      assignedTo: form.assignedTo || null,
      followUpDate: form.followUpDate ? new Date(form.followUpDate).toISOString() : null,
    };

    try {
      if (isEdit) {
        await api.put(`/leads/${id}`, payload);
        navigate(`/leads/${id}`);
      } else {
        const res = await api.post("/leads", payload);
        navigate(`/leads/${res.data._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save lead");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <p>Loading...</p>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="page-header">
        <h1>{isEdit ? "Edit Lead" : "Add New Lead"}</h1>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Name *</label>
              <input type="text" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Phone *</label>
              <input type="text" name="phone" value={form.phone} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Company</label>
              <input type="text" name="company" value={form.company} onChange={handleChange} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Source</label>
              <input
                type="text"
                name="source"
                placeholder="e.g. Website, Referral, Cold Call"
                value={form.source}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Assigned To (User ID)</label>
              <input
                type="text"
                name="assignedTo"
                placeholder="e.g. admin"
                value={form.assignedTo}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Follow-up Date</label>
              <input
                type="datetime-local"
                name="followUpDate"
                value={form.followUpDate}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Lead"}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default LeadFormPage;
