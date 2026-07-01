import { Link } from "react-router-dom";

const PlaceCard = ({ place }) => {
  return (
    <div className="card">
      <img
        src={(place.images && place.images.length > 0) ? place.images[0] : "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500"}
        alt={place.title}
      />
      <div className="card-body">
        <h3 className="card-title">{place.title}</h3>
        <p className="card-location">{place.location}, {place.country}</p>
        <p className="card-category">{place.category}</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
          <span style={{ color: "#f39c12", fontWeight: "600" }}>
            {place.averageRating > 0 ? `${place.averageRating.toFixed(1)} / 5` : "No ratings"}
          </span>
          <Link to={`/place/${place._id}`}>
            <button className="btn-primary" style={{ padding: "6px 16px", fontSize: "0.85rem" }}>
              View
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;
