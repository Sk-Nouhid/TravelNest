import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import PlaceCard from "../components/PlaceCard";

const Profile = () => {
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("places");

  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  // Fetch user's submitted place requests
  useEffect(() => {
    const fetchMyRequests = async () => {
      try {
        const res = await axios.get("/api/place-requests/my", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMyRequests(res.data);
      } catch (error) {
        console.error("Error fetching requests:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchMyRequests();
  }, [user, token]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (!user) return null;

  const statusColor = (status) => {
    if (status === "approved") return "#27ae60";
    if (status === "rejected") return "#e74c3c";
    return "#f39c12";
  };

  return (
    <div>
      {/* Profile Header */}
      <div style={{
        background: "linear-gradient(135deg, #1a1a2e, #16213e)",
        padding: "50px 20px",
        textAlign: "center",
        color: "white"
      }}>
        <div style={{
          width: "90px",
          height: "90px",
          borderRadius: "50%",
          background: "#e94560",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "2.2rem",
          fontWeight: "700",
          margin: "0 auto 16px",
          border: "4px solid white"
        }}>
          {user.name?.charAt(0).toUpperCase()}
        </div>

        <h1 style={{ fontSize: "1.8rem", marginBottom: "6px" }}>
          {user.name}
        </h1>
        <p style={{ color: "#aaa", marginBottom: "6px" }}>
          {user.email}
        </p>
        <span style={{
          background: "#e94560",
          padding: "4px 14px",
          borderRadius: "20px",
          fontSize: "0.8rem",
          textTransform: "uppercase",
          letterSpacing: "1px"
        }}>
          {user.role}
        </span>

        <div style={{
          display: "flex",
          justifyContent: "center",
          gap: "40px",
          marginTop: "24px"
        }}>
          <div>
            <div style={{ fontSize: "1.8rem", fontWeight: "700" }}>
              {myRequests.length}
            </div>
            <div style={{ color: "#aaa", fontSize: "0.85rem" }}>
              Places Submitted
            </div>
          </div>
          <div>
            <div style={{ fontSize: "1.8rem", fontWeight: "700" }}>
              {myRequests.filter((r) => r.status === "approved").length}
            </div>
            <div style={{ color: "#aaa", fontSize: "0.85rem" }}>
              Approved
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        background: "white",
        borderBottom: "2px solid #f0f0f0",
        display: "flex",
        justifyContent: "center"
      }}>
        {["places", "settings"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "16px 32px",
              border: "none",
              background: "none",
              fontSize: "1rem",
              fontWeight: "600",
              cursor: "pointer",
              color: activeTab === tab ? "#e94560" : "#888",
              borderBottom: activeTab === tab ? "3px solid #e94560" : "3px solid transparent",
              transition: "all 0.2s",
              textTransform: "capitalize"
            }}
          >
            {tab === "places" ? "My Submissions" : "Settings"}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="section">

        {/* My Submissions Tab */}
        {activeTab === "places" && (
          <div>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px"
            }}>
              <h2 className="section-title">My Submitted Places</h2>
              <Link to="/explore">
                <button className="btn-primary">
                  + Submit New Place
                </button>
              </Link>
            </div>

            {loading ? (
              <div className="loading">Loading your submissions...</div>
            ) : myRequests.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px" }}>
                <p style={{ color: "#888", fontSize: "1.1rem", marginBottom: "16px" }}>
                  You haven't submitted any places yet.
                </p>
                <Link to="/explore">
                  <button className="btn-primary">
                    Submit Your First Place
                  </button>
                </Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {myRequests.map((req) => (
                  <div key={req._id} style={{
                    background: "white",
                    borderRadius: "12px",
                    padding: "20px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                    gap: "12px"
                  }}>
                    <div>
                      <h3 style={{ margin: "0 0 4px", color: "#1a1a2e" }}>{req.title}</h3>
                      <p style={{ color: "#888", fontSize: "0.9rem", margin: "0 0 6px" }}>
                        {req.location}, {req.country} — {req.category}
                      </p>
                      {req.adminNote && (
                        <p style={{ color: "#555", fontSize: "0.85rem", fontStyle: "italic" }}>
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
                      whiteSpace: "nowrap"
                    }}>
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div style={{ maxWidth: "500px", margin: "0 auto" }}>
            <h2 className="section-title" style={{ marginBottom: "24px" }}>
              Account Settings
            </h2>

            <div style={{
              background: "white",
              padding: "24px",
              borderRadius: "12px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
              marginBottom: "16px"
            }}>
              <h3 style={{ marginBottom: "16px", color: "#1a1a2e" }}>
                Account Info
              </h3>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" value={user.name} disabled style={{ background: "#f5f5f5" }} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={user.email} disabled style={{ background: "#f5f5f5" }} />
              </div>
              <div className="form-group">
                <label>Role</label>
                <input
                  type="text"
                  value={user.role}
                  disabled
                  style={{ background: "#f5f5f5", textTransform: "capitalize" }}
                />
              </div>
            </div>

            <div style={{
              background: "white",
              padding: "24px",
              borderRadius: "12px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
            }}>
              <h3 style={{ marginBottom: "12px", color: "#1a1a2e" }}>Danger Zone</h3>
              <p style={{ color: "#888", fontSize: "0.9rem", marginBottom: "16px" }}>
                Once you logout, you will need to login again to access your account.
              </p>
              <button
                onClick={handleLogout}
                style={{
                  background: "#e74c3c",
                  color: "white",
                  border: "none",
                  padding: "10px 24px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "1rem"
                }}
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
