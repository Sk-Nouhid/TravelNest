import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const AdminPanel = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("pending");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [actionMsg, setActionMsg] = useState("");

  const { user, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    if (user.role !== "admin") { navigate("/"); return; }
  }, [user, navigate]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `/api/place-requests${filterStatus ? `?status=${filterStatus}` : ""}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRequests(res.data);
    } catch (err) {
      console.error("Failed to load requests", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") fetchRequests();
  }, [filterStatus, user]);

  const handleApprove = async (id) => {
    try {
      await axios.put(
        `/api/place-requests/${id}/approve`,
        editingId === id ? editForm : {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActionMsg("Place approved and published.");
      setEditingId(null);
      fetchRequests();
    } catch (err) {
      setActionMsg(err.response?.data?.message || "Approval failed");
    }
  };

  const handleReject = async (id, adminNote = "") => {
    try {
      await axios.put(
        `/api/place-requests/${id}/reject`,
        { adminNote },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActionMsg("Request rejected.");
      fetchRequests();
    } catch (err) {
      setActionMsg(err.response?.data?.message || "Rejection failed");
    }
  };

  const startEdit = (req) => {
    setEditingId(req._id);
    setEditForm({
      title: req.title,
      description: req.description,
      location: req.location,
      country: req.country,
      images: req.images || [],
      category: req.category,
      adminNote: req.adminNote || "",
    });
  };

  const statusColor = (s) =>
    s === "approved" ? "#27ae60" : s === "rejected" ? "#e74c3c" : "#f39c12";

  if (!user || user.role !== "admin") return null;

  return (
    <div>
      <div style={{
        background: "linear-gradient(135deg, #1a1a2e, #16213e)",
        padding: "40px 20px",
        textAlign: "center",
        color: "white"
      }}>
        <h1 style={{ fontSize: "2rem", marginBottom: "8px" }}>Admin Panel</h1>
        <p style={{ color: "#ccc" }}>Review and manage place submissions</p>
      </div>

      <div className="section">
        {/* Filter tabs */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
          {["pending", "approved", "rejected", ""].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={filterStatus === s ? "btn-primary" : "btn-secondary"}
              style={{ padding: "8px 20px" }}
            >
              {s === "" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {actionMsg && (
          <div className="success-msg" style={{ marginBottom: "16px" }}>
            {actionMsg}
          </div>
        )}

        {loading ? (
          <div className="loading">Loading submissions...</div>
        ) : requests.length === 0 ? (
          <p style={{ color: "#888", textAlign: "center", padding: "40px" }}>
            No submissions found.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {requests.map((req) => (
              <div key={req._id} style={{
                background: "white",
                borderRadius: "14px",
                padding: "24px",
                boxShadow: "0 2px 10px rgba(0,0,0,0.07)",
                borderLeft: `5px solid ${statusColor(req.status)}`
              }}>
                {editingId === req._id ? (
                  /* Edit Form */
                  <div>
                    <h3 style={{ marginBottom: "16px", color: "#1a1a2e" }}>Edit Submission</h3>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                      {["title", "location", "country"].map((field) => (
                        <div className="form-group" key={field}>
                          <label style={{ textTransform: "capitalize" }}>{field}</label>
                          <input
                            type="text"
                            value={editForm[field]}
                            onChange={(e) => setEditForm({ ...editForm, [field]: e.target.value })}
                          />
                        </div>
                      ))}
                      <div className="form-group">
                        <label>Category</label>
                        <select
                          value={editForm.category}
                          onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                        >
                          {["Beach", "Mountain", "City", "Forest", "Desert", "Historical"].map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        rows="3"
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>Uploaded Photos ({editForm.images ? editForm.images.length : 0})</label>
                      {editForm.images && editForm.images.length > 0 ? (
                        <div style={{ display: "flex", gap: "10px", marginTop: "8px", flexWrap: "wrap" }}>
                          {editForm.images.map((img, idx) => (
                            <div key={idx} style={{ position: "relative", width: "70px", height: "70px" }}>
                              <img
                                src={img}
                                alt={`preview-${idx}`}
                                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "6px", border: "1px solid #ddd" }}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setEditForm({
                                    ...editForm,
                                    images: editForm.images.filter((_, i) => i !== idx)
                                  });
                                }}
                                style={{
                                  position: "absolute",
                                  top: "-4px",
                                  right: "-4px",
                                  background: "#e74c3c",
                                  color: "white",
                                  border: "none",
                                  borderRadius: "50%",
                                  width: "16px",
                                  height: "16px",
                                  fontSize: "0.65rem",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                &times;
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p style={{ color: "#888", fontSize: "0.85rem", margin: "4px 0" }}>No photos uploaded</p>
                      )}
                    </div>
                    <div className="form-group">
                      <label>Admin Note (shown to user)</label>
                      <input
                        type="text"
                        placeholder="Optional note for the submitter"
                        value={editForm.adminNote}
                        onChange={(e) => setEditForm({ ...editForm, adminNote: e.target.value })}
                      />
                    </div>
                    <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                      <button className="btn-primary" onClick={() => handleApprove(req._id)}>
                        Approve with Edits
                      </button>
                      <button
                        className="btn-secondary"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  /* View Mode */
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
                      <div>
                        <h3 style={{ margin: "0 0 4px", color: "#1a1a2e" }}>{req.title}</h3>
                        <p style={{ color: "#888", fontSize: "0.9rem", margin: "0 0 4px" }}>
                          {req.location}, {req.country} — {req.category}
                        </p>
                        <p style={{ color: "#555", fontSize: "0.85rem", margin: "0 0 4px" }}>
                          Submitted by: <strong>{req.submittedBy?.name}</strong> ({req.submittedBy?.email})
                        </p>
                        <p style={{ color: "#555", fontSize: "0.9rem", margin: "0 0 8px", lineHeight: "1.5" }}>
                          {req.description}
                        </p>
                        {req.images && req.images.length > 0 && (
                          <div style={{ display: "flex", gap: "10px", margin: "12px 0", flexWrap: "wrap" }}>
                            {req.images.map((img, idx) => (
                              <img
                                key={idx}
                                src={img}
                                alt={`sub-${idx}`}
                                style={{ width: "90px", height: "70px", objectFit: "cover", borderRadius: "8px", border: "1px solid #eee" }}
                              />
                            ))}
                          </div>
                        )}
                        {req.adminNote && (
                          <p style={{ color: "#777", fontSize: "0.85rem", fontStyle: "italic" }}>
                            Admin note: {req.adminNote}
                          </p>
                        )}
                      </div>
                      <span style={{
                        background: statusColor(req.status),
                        color: "white",
                        padding: "4px 14px",
                        borderRadius: "20px",
                        fontSize: "0.8rem",
                        textTransform: "capitalize",
                        height: "fit-content"
                      }}>
                        {req.status}
                      </span>
                    </div>

                    {req.status === "pending" && (
                      <div style={{ display: "flex", gap: "10px", marginTop: "16px", flexWrap: "wrap" }}>
                        <button
                          className="btn-primary"
                          onClick={() => handleApprove(req._id)}
                          style={{ background: "#27ae60" }}
                        >
                          Approve
                        </button>
                        <button
                          className="btn-secondary"
                          onClick={() => startEdit(req)}
                        >
                          Edit then Approve
                        </button>
                        <button
                          onClick={() => {
                            const note = window.prompt("Reason for rejection (optional):", "");
                            if (note !== null) handleReject(req._id, note);
                          }}
                          style={{
                            background: "#e74c3c",
                            color: "white",
                            border: "none",
                            padding: "8px 20px",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontSize: "0.95rem"
                          }}
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
