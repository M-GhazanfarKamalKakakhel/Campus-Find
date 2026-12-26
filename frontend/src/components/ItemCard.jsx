import { useState } from "react";

function ItemCard(props) {
  const [showDetails, setShowDetails] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: props.name,
    status: props.status,
    category: props.category,
    description: props.description,
    location: props.location,
    date_lost_or_found: props.date,
    image_url: props.image_url || null,
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch(
        `http://localhost:5001/api/items/${props.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(formData),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update item");
      }

      alert("Item updated successfully!");
      setShowEdit(false);
      await props.onItemUpdated();
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this item?",
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5001/api/items/${props.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete item");
      }

      alert("Item deleted successfully!");
      await props.onItemUpdated();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <>
      <div className="item-card">
        <div className="item-card-image">
          {props.image_url ? (
            <img src={props.image_url} alt={props.name} />
          ) : (
            <span>Item Image</span>
          )}
        </div>

        <div className="item-card-content">
          <span className="item-status">{props.status}</span>

          <h3>{props.name}</h3>

          <p>Category: {props.category}</p>
          <p>Location: {props.location}</p>

          <button
            className="view-details-btn"
            onClick={() => setShowDetails(true)}
          >
            View Details
          </button>

          {props.isOwner && (
            <div className="item-actions">
              <button
                className="edit-item-btn"
                onClick={() => setShowEdit(true)}
              >
                Edit
              </button>

              <button className="delete-item-btn" onClick={handleDelete}>
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {showDetails && (
        <div className="details-overlay">
          <div className="details-modal">
            <button
              className="close-details-btn"
              onClick={() => setShowDetails(false)}
            >
              &times;
            </button>

            <h2>{props.name}</h2>

            {props.image_url && (
              <img
                className="details-image"
                src={props.image_url}
                alt={props.name}
              />
            )}

            <p>
              <strong>Status:</strong> {props.status}
            </p>
            <p>
              <strong>Category:</strong> {props.category}
            </p>
            <p>
              <strong>Description:</strong> {props.description}
            </p>
            <p>
              <strong>Location:</strong> {props.location}
            </p>
            <p>
              <strong>Date:</strong> {props.date}
            </p>
          </div>
        </div>
      )}

      {showEdit && (
        <div className="details-overlay">
          <div className="details-modal">
            <button
              className="close-details-btn"
              onClick={() => setShowEdit(false)}
            >
              &times;
            </button>

            <h2>Edit Item</h2>

            <form onSubmit={handleUpdate}>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Item name"
                required
              />

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
              >
                <option value="Lost">Lost</option>
                <option value="Found">Found</option>
              </select>

              <input
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Category"
                required
              />

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Description"
                required
              />

              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Location"
                required
              />

              <input
                type="date"
                name="date_lost_or_found"
                value={formData.date_lost_or_found?.slice(0, 10)}
                onChange={handleChange}
                required
              />

              <button type="submit" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default ItemCard;
