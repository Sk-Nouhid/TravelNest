import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import PlaceCard from "../components/PlaceCard";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        const res = await axios.get("/api/places");
        setPlaces(res.data.slice(0, 6));
      } catch (error) {
        console.error("Error fetching places:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlaces();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <div className="hero">
        <h1>Discover Amazing Places</h1>
        <p>Explore the world's most beautiful destinations</p>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center" }}>
          <Link to="/explore">
            <button className="btn-primary" style={{ padding: "14px 32px", fontSize: "1.1rem" }}>
              Explore Places
            </button>
          </Link>
          {!user && (
            <Link to="/register">
              <button className="btn-secondary" style={{ padding: "14px 32px", fontSize: "1.1rem" }}>
                Join Now
              </button>
            </Link>
          )}
        </div>
      </div>

      {/* Featured Places */}
      <div className="section">
        <h2 className="section-title">Featured Destinations</h2>
        <p className="section-subtitle">
          Handpicked places from around the world
        </p>

        {loading ? (
          <div className="loading">Loading places...</div>
        ) : places.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <p style={{ color: "#888", fontSize: "1.1rem" }}>
              No places yet. Be the first to add one!
            </p>
            <Link to="/explore">
              <button className="btn-primary" style={{ marginTop: "16px" }}>
                Add a Place
              </button>
            </Link>
          </div>
        ) : (
          <div className="places-grid">
            {places.map((place) => (
              <PlaceCard key={place._id} place={place} />
            ))}
          </div>
        )}

        {places.length > 0 && (
          <div style={{ textAlign: "center", marginTop: "32px" }}>
            <Link to="/explore">
              <button className="btn-secondary">
                View All Places
              </button>
            </Link>
          </div>
        )}
      </div>

      {/* Categories Section */}
      <div style={{ background: "#1a1a2e", padding: "50px 20px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ color: "white", marginBottom: "8px" }}>Browse by Category</h2>
          <p style={{ color: "#888", marginBottom: "32px" }}>Find your perfect destination</p>
          <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
            {["Beach", "Mountain", "City", "Forest", "Desert", "Historical"].map((cat) => (
              <Link to={`/explore?category=${cat}`} key={cat}>
                <div style={{
                  background: "#16213e",
                  color: "white",
                  padding: "14px 24px",
                  borderRadius: "12px",
                  cursor: "pointer",
                  transition: "background 0.2s",
                  border: "1px solid #e94560"
                }}>
                  {cat}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        background: "#0f0f1a",
        color: "#888",
        textAlign: "center",
        padding: "20px",
        fontSize: "0.9rem"
      }}>
        TravelNest &copy; 2024 — Explore the World
      </footer>
    </div>
  );
};

export default Home;
