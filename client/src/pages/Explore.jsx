import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import PlaceCard from "../components/PlaceCard";
import { useAuth } from "../context/AuthContext";

const Explore = () => {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    country: "",
    images: [],
    category: "City",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { user, token } = useAuth();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setCategory(cat);
  }, [searchParams]);

  useEffect(() => {
    const fetchPlaces = async () => {
      setLoading(true);
      try {
        let url = "/api/places?";
        if (search) url += `search=${search}&`;
        if (category) url += `category=${category}`;
        const res = await axios.get(url);
        setPlaces(res.data);
      } catch (error) {
        console.error("Error fetching places:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlaces();
  }, [search, category]);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (formData.images.length + files.length > 3) {
      setError("You can upload at most 3 images.");
      return;
    }

    setError("");
    
    files.forEach((file) => {
      if (file.size > 2 * 1024 * 1024) {
        setError(`File "${file.name}" is too large. Max size is 2MB.`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, reader.result],
        }));
      };
      reader.onerror = () => {
        setError("Failed to read image file.");
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== indexToRemove),
    }));
  };

  // Submit place as a request — admin must approve before it goes live
  const handleAddPlace = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await axios.post("/api/place-requests", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccess(
        "Your place has been submitted for review. It will appear publicly once an admin approves it."
      );
      setFormData({
        title: "",
        description: "",
        location: "",
        country: "",
        images: [],
        category: "City",
      });
      setShowAddForm(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit place");
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1a1a2e, #16213e)",
        padding: "40px 20px",
        textAlign: "center",
        color: "white"
      }}>
        <h1 style={{ fontSize: "2rem", marginBottom: "8px" }}>
          Explore Places
        </h1>
        <p style={{ color: "#ccc" }}>
          Discover amazing destinations around the world
        </p>
      </div>

      <div className="section">
        {/* Search and Filter */}
        <div style={{
          display: "flex",
          gap: "16px",
          marginBottom: "24px",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between"
        }}>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <input
              type="text"
              placeholder="Search places..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                padding: "10px 16px",
                borderRadius: "8px",
                border: "1px solid #ddd",
                fontSize: "0.95rem",
                minWidth: "220px",
                outline: "none"
              }}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                padding: "10px 16px",
                borderRadius: "8px",
                border: "1px solid #ddd",
                fontSize: "0.95rem",
                outline: "none"
              }}
            >
              <option value="">All Categories</option>
              <option value="Beach">Beach</option>
              <option value="Mountain">Mountain</option>
              <option value="City">City</option>
              <option value="Forest">Forest</option>
              <option value="Desert">Desert</option>
              <option value="Historical">Historical</option>
            </select>

            {(search || category) && (
              <button
                onClick={() => { setSearch(""); setCategory(""); }}
                className="btn-secondary"
                style={{ padding: "10px 16px" }}
              >
                Clear
              </button>
            )}
          </div>

          {user && (
            <button
              className="btn-primary"
              onClick={() => setShowAddForm(!showAddForm)}
            >
              {showAddForm ? "Cancel" : "+ Submit a Place"}
            </button>
          )}
        </div>

        {/* Success banner (shown after submission) */}
        {success && (
          <div className="success-msg" style={{ marginBottom: "20px" }}>
            {success}
          </div>
        )}

        {/* Add Place Form */}
        {showAddForm && (
          <div style={{
            background: "white",
            padding: "28px",
            borderRadius: "12px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
            marginBottom: "32px"
          }}>
            <h3 style={{ marginBottom: "4px", color: "#1a1a2e" }}>
              Submit a New Place
            </h3>
            <p style={{ color: "#888", fontSize: "0.9rem", marginBottom: "20px" }}>
              Your submission will be reviewed by an admin before it appears publicly.
            </p>

            {error && <div className="error-msg">{error}</div>}

            <form onSubmit={handleAddPlace}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Taj Mahal"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Agra"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    placeholder="e.g. India"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Beach">Beach</option>
                    <option value="Mountain">Mountain</option>
                    <option value="City">City</option>
                    <option value="Forest">Forest</option>
                    <option value="Desert">Desert</option>
                    <option value="Historical">Historical</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Describe this place..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                  required
                />
              </div>

              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label>Upload Photos (Max 3, Max 2MB each)</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  disabled={formData.images.length >= 3}
                  style={{
                    padding: "10px",
                    border: "1px dashed #ddd",
                    borderRadius: "8px",
                    width: "100%",
                    cursor: formData.images.length >= 3 ? "not-allowed" : "pointer",
                  }}
                />
                
                {formData.images.length > 0 && (
                  <div style={{ display: "flex", gap: "12px", marginTop: "12px", flexWrap: "wrap" }}>
                    {formData.images.map((img, idx) => (
                      <div key={idx} style={{ position: "relative", width: "80px", height: "80px" }}>
                        <img
                          src={img}
                          alt={`preview-${idx}`}
                          style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px", border: "1px solid #ddd" }}
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          style={{
                            position: "absolute",
                            top: "-6px",
                            right: "-6px",
                            background: "#e74c3c",
                            color: "white",
                            border: "none",
                            borderRadius: "50%",
                            width: "20px",
                            height: "20px",
                            fontSize: "0.75rem",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 1px 4px rgba(0,0,0,0.3)"
                          }}
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button type="submit" className="btn-primary">
                Submit for Review
              </button>
            </form>
          </div>
        )}

        {/* Results Count */}
        <p style={{ color: "#888", marginBottom: "8px" }}>
          {loading ? "Searching..." : `${places.length} place(s) found`}
        </p>

        {/* Places Grid */}
        {loading ? (
          <div className="loading">Loading places...</div>
        ) : places.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px" }}>
            <p style={{ fontSize: "1.2rem", color: "#888" }}>
              No places found
            </p>
            {user && (
              <button
                className="btn-primary"
                style={{ marginTop: "16px" }}
                onClick={() => setShowAddForm(true)}
              >
                Submit the first place!
              </button>
            )}
          </div>
        ) : (
          <div className="places-grid">
            {places.map((place) => (
              <PlaceCard key={place._id} place={place} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
