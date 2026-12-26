import { useState, useEffect, useCallback } from "react";
import ItemCard from "../components/ItemCard";
import ReportItemForm from "../components/ReportItemForm";

function Home({ onLogin }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showMyReports, setShowMyReports] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportStatus, setReportStatus] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get logged-in user
  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  // Fetch items from backend
  const fetchItems = useCallback(async () => {
    try {
      const response = await fetch("http://localhost:5001/api/items");

      if (!response.ok) {
        throw new Error("Could not load items.");
      }

      const data = await response.json();

      setItems(data);
      setError("");
    } catch (error) {
      console.error("Error fetching items:", error);
      setError("Could not load items. Please check the backend server.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch items when homepage loads
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchItems();
  }, [fetchItems]);

  // Search and filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    const matchesOwner =
      !showMyReports ||
      (currentUser && String(currentUser.id) === String(item.user_id));

    return matchesSearch && matchesStatus && matchesOwner;
  });

  // Display items
  function displayItems() {
    if (loading) {
      return <p>Loading items...</p>;
    }

    if (error) {
      return <p>{error}</p>;
    }

    if (filteredItems.length > 0) {
      return filteredItems.map((item) => (
        <ItemCard
          key={item.id}
          id={item.id}
          name={item.name}
          status={item.status}
          category={item.category}
          location={item.location}
          description={item.description}
          date={item.date_lost_or_found}
          image_url={item.image_url}
          isOwner={
            currentUser && String(currentUser.id) === String(item.user_id)
          }
          onItemUpdated={fetchItems}
        />
      ));
    }

    return <p>No matching items found.</p>;
  }

  return (
    <main className="home">
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">Smart University Lost & Found</span>

          <h1>
            Lost something?
            <br />
            <span>Let's help you find it.</span>
          </h1>

          <p>
            CampusFind makes it easier to report lost belongings, discover found
            items and reconnect people with the things that matter.
          </p>

          <div className="hero-buttons">
            <button
              className="hero-lost-btn"
              onClick={() => {
                if (!currentUser) {
                  onLogin();
                  return;
                }

                setReportStatus("Lost");
                setShowReportForm(true);
              }}
            >
              Report Lost Item
            </button>

            <button
              className="hero-found-btn"
              onClick={() => {
                if (!currentUser) {
                  onLogin();
                  return;
                }

                setReportStatus("Found");
                setShowReportForm(true);
              }}
            >
              Report Found Item
            </button>
          </div>
        </div>
      </section>

      {showReportForm && (
        <ReportItemForm
          key={reportStatus}
          initialStatus={reportStatus}
          onItemSubmitted={fetchItems}
        />
      )}

      <section className="search-section">
        <div className="search-content">
          <h2>Find Your Lost Belongings</h2>

          <p>
            Search through reported lost and found items across your university.
          </p>

          <div className="search-box">
            <input
              type="text"
              placeholder="Search for an item..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <button>Search Items</button>
          </div>
        </div>
      </section>

      <section className="recent-items">
        <div className="recent-items-heading">
          <h2>Recently Reported Items</h2>
          <p>Explore some of the belongings reported on campus.</p>

          <div className="status-filters">
            <button
              className={statusFilter === "All" ? "active" : ""}
              onClick={() => setStatusFilter("All")}
            >
              All Items
            </button>

            <button
              className={statusFilter === "Lost" ? "active" : ""}
              onClick={() => setStatusFilter("Lost")}
            >
              Lost Items
            </button>

            <button
              className={statusFilter === "Found" ? "active" : ""}
              onClick={() => setStatusFilter("Found")}
            >
              Found Items
            </button>

            <button
              className={showMyReports ? "active" : ""}
              onClick={() => setShowMyReports(!showMyReports)}
            >
              My Reports
            </button>
          </div>
        </div>

        <div className="items-container">{displayItems()}</div>
      </section>
    </main>
  );
}

export default Home;
