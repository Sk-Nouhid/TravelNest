import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const PlaceDetail = () => {
  const [place, setPlace] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ comment: "", rating: 5 });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [activeImage, setActiveImage] = useState("");

  const { id } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlace = async () => {
      try {
        const [placeRes, reviewRes] = await Promise.all([
          axios.get(`/api/places/${id}`),
          axios.get(`/api/reviews/${id}`),
        ]);
        const placeData = placeRes.data;
        setPlace(placeData);
        setReviews(reviewRes.data);
        if (placeData.images && placeData.images.length > 0) {
          setActiveImage(placeData.images[0]);
        }
      } catch (error) {
        console.error("Error fetching place:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlace();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const res = await axios.post(
        `/api/reviews/${id}`,
        reviewForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess("Review added successfully");
      setReviews([res.data.review, ...reviews]);
      setReviewForm({ comment: "", rating: 5 });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add review");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePlace = async () => {
    if (!window.confirm("Are you sure you want to delete this place?")) return;
    try {
      await axios.delete(`/api/places/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      navigate("/explore");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete");
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await axios.delete(`/api/reviews/${reviewId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReviews(reviews.filter((r) => r._id !== reviewId));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete review");
    }
  };

  if (loading) return <div className="loading">Loading place...</div>;
  if (!place) return <div className="loading">Place not found</div>;

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "30px 20px" }}>

      {/* Place Image Gallery */}
      <div style={{ marginBottom: "24px" }}>
        <img
          src={activeImage || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900"}
          alt={place.title}
          style={{
            width: "100%",
            height: "380px",
            objectFit: "cover",
            borderRadius: "16px",
            marginBottom: "12px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
          }}
        />
        
        {place.images && place.images.length > 1 && (
          <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
            {place.images.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt={`${place.title}-${idx}`}
                onClick={() => setActiveImage(img)}
                style={{
                  width: "80px",
                  height: "60px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  cursor: "pointer",
                  border: activeImage === img ? "3px solid #e94560" : "1px solid #ddd",
                  opacity: activeImage === img ? 1 : 0.7,
                  transition: "all 0.2s"
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Place Info */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ fontSize: "2rem", color: "#1a1a2e", marginBottom: "8px" }}>
            {place.title}
          </h1>
          <p style={{ color: "#888", fontSize: "1rem", marginBottom: "8px" }}>
            {place.location}, {place.country}
          </p>
          <span className="card-category">{place.category}</span>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "1.5rem", color: "#f39c12", fontWeight: "700" }}>
            {place.averageRating > 0 ? `${place.averageRating.toFixed(1)} / 5` : "No ratings"}
          </div>
          <div style={{ color: "#888", fontSize: "0.85rem" }}>
            {reviews.length} review(s)
          </div>
        </div>
      </div>

      {/* Description */}
      <div style={{
        background: "white",
        padding: "24px",
        borderRadius: "12px",
        margin: "24px 0",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
      }}>
        <h3 style={{ marginBottom: "12px", color: "#1a1a2e" }}>About this place</h3>
        <p style={{ color: "#555", lineHeight: "1.7" }}>{place.description}</p>
        <p style={{ color: "#aaa", fontSize: "0.85rem", marginTop: "12px" }}>
          Added by: {place.createdBy?.name}
        </p>
      </div>

      {/* Owner / Admin Actions */}
      {user && (place.createdBy?._id === user.id || user.role === "admin") && (
        <div style={{ marginBottom: "24px" }}>
          <button
            className="btn-secondary"
            onClick={handleDeletePlace}
            style={{ background: "#e74c3c", color: "white", border: "none" }}
          >
            Delete Place
          </button>
        </div>
      )}

      {/* Add Review */}
      <div style={{
        background: "white",
        padding: "24px",
        borderRadius: "12px",
        marginBottom: "24px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
      }}>
        <h3 style={{ marginBottom: "16px", color: "#1a1a2e" }}>Leave a Review</h3>

        {!user ? (
          <p style={{ color: "#888" }}>
            Please <a href="/login" style={{ color: "#e94560" }}>login</a> to leave a review.
          </p>
        ) : (
          <>
            {error && <div className="error-msg">{error}</div>}
            {success && <div className="success-msg">{success}</div>}

            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label>Rating</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                >
                  <option value={5}>5 — Excellent</option>
                  <option value={4}>4 — Good</option>
                  <option value={3}>3 — Average</option>
                  <option value={2}>2 — Poor</option>
                  <option value={1}>1 — Terrible</option>
                </select>
              </div>

              <div className="form-group">
                <label>Comment</label>
                <textarea
                  placeholder="Share your experience..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  rows="3"
                  required
                />
              </div>

              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </>
        )}
      </div>

      {/* Reviews List */}
      <div>
        <h3 style={{ marginBottom: "16px", color: "#1a1a2e" }}>
          Reviews ({reviews.length})
        </h3>

        {reviews.length === 0 ? (
          <p style={{ color: "#888", textAlign: "center", padding: "20px" }}>
            No reviews yet. Be the first to review!
          </p>
        ) : (
          reviews.map((review) => (
            <div
              key={review._id}
              style={{
                background: "white",
                padding: "18px",
                borderRadius: "12px",
                marginBottom: "12px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                  <span style={{ fontWeight: "600", color: "#1a1a2e" }}>
                    {review.user?.name}
                  </span>
                  <span style={{ color: "#f39c12", marginLeft: "10px", fontWeight: "600" }}>
                    {review.rating}/5
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <span style={{ color: "#aaa", fontSize: "0.8rem" }}>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                  {user && review.user?._id === user.id && (
                    <button
                      onClick={() => handleDeleteReview(review._id)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#e74c3c",
                        cursor: "pointer",
                        fontSize: "0.85rem"
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <p style={{ color: "#555", marginTop: "8px", lineHeight: "1.6" }}>
                {review.comment}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PlaceDetail;
