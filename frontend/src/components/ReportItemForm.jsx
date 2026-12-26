import { useState, useRef } from "react";

function ReportItemForm({ initialStatus, onItemSubmitted }) {
  const [status, setStatus] = useState(initialStatus);
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState("");
  const [image, setImage] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const imageInputRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();

    setIsSubmitted(false);
    setIsSubmitting(true);

    try {
      // Step 1: Prepare the image for uploading
      const formData = new FormData();
      formData.append("image", image);

      // Step 2: Upload the image to the backend
      const uploadResponse = await fetch("http://localhost:5001/api/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error("Image upload failed.");
      }

      // Step 3: Get the image URL
      const uploadData = await uploadResponse.json();
      const imageUrl = uploadData.image_url;

      // Step 4: Prepare the item details
      const newItem = {
        name: itemName,
        status: status,
        category: category,
        description: description,
        location: location,
        date_lost_or_found: date,
        image_url: imageUrl,
      };

      // Step 5: Save the item in PostgreSQL
      const response = await fetch("http://localhost:5001/api/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(newItem),
      });

      if (!response.ok) {
        throw new Error("Could not submit report.");
      }

      // Step 6: Refresh the homepage items
      await onItemSubmitted();

      // Step 7: Reset the form after successful submission
      setIsSubmitted(true);

      setItemName("");
      setCategory("");
      setDescription("");
      setLocation("");
      setDate("");
      setImage(null);

      imageInputRef.current.value = "";
    } catch (error) {
      alert(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="report-form-container">
      {isSubmitted && (
        <div className="success-message">
          <h3>Report Submitted Successfully!</h3>
          <p>Your item report has been received.</p>
        </div>
      )}

      <h2>Report an Item</h2>

      <p>Help reconnect belongings with their owners.</p>

      <form onSubmit={handleSubmit}>
        {/* Report type */}
        <div className="form-group">
          <label>What would you like to report?</label>

          <div className="report-type-options">
            <label>
              <input
                type="radio"
                name="status"
                value="Lost"
                checked={status === "Lost"}
                onChange={(event) => setStatus(event.target.value)}
              />
              Lost Item
            </label>

            <label>
              <input
                type="radio"
                name="status"
                value="Found"
                checked={status === "Found"}
                onChange={(event) => setStatus(event.target.value)}
              />
              Found Item
            </label>
          </div>
        </div>

        {/* Item name */}
        <div className="form-group">
          <label>Item Name</label>

          <input
            type="text"
            placeholder="e.g. Dell Laptop"
            value={itemName}
            onChange={(event) => setItemName(event.target.value)}
            required
          />
        </div>

        {/* Category */}
        <div className="form-group">
          <label>Category</label>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
          >
            <option value="">Select a category</option>
            <option value="Electronics">Electronics</option>
            <option value="Documents">Documents</option>
            <option value="Personal Belongings">Personal Belongings</option>
            <option value="Clothing">Clothing</option>
            <option value="Books">Books</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Description */}
        <div className="form-group">
          <label>Item Description</label>

          <textarea
            placeholder="Describe the item, its color, brand, and other details..."
            rows="4"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
          />
        </div>

        {/* Location */}
        <div className="form-group">
          <label>Location</label>

          <input
            type="text"
            placeholder="e.g. University Library, Block A"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            required
          />
        </div>

        {/* Date */}
        <div className="form-group">
          <label>Date Lost or Found</label>

          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </div>

        {/* Image Upload */}
        <div className="form-group">
          <label>Upload Item Image</label>

          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp"
            ref={imageInputRef}
            onChange={(event) => setImage(event.target.files[0])}
            required
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="submit-report-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Submit Report"}
        </button>
      </form>
    </div>
  );
}

export default ReportItemForm;
