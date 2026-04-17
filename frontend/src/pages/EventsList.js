import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../styles/events.css";

export default function EventsList() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");

  const loadEvents = () => {
    fetch("http://localhost:3000/events")
      .then(res => res.json())
      .then(data => {
        console.log("Fetched events:", data);
        setEvents(data);
      })
      .catch(err => console.error("Fetch error:", err));
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      const res = await fetch(`http://localhost:3000/events/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      console.log(data.message);

      // Remove deleted event from state
      setEvents(events.filter(ev => ev._id !== id));
    } catch (err) {
      console.error("Failed to delete event:", err);
    }
  };

  const filtered = events.filter(ev =>
    ev.eventName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <h1 className="tech-title">Tech Hunt 🖥️🔍</h1>
      <p className="tech-tagline">“Find. Join. Conquer.”</p>

      <Link to="/add" className="add-btn">+ Add New Event</Link>

      <input
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-box"
      />

      <div className="events-grid">
        {filtered.length > 0 ? (
          filtered.map(ev => (
            <div className="card" key={ev._id}>
              {ev.posterURL && (
                <img
                  src={ev.posterURL}
                  alt="event"
                  className="poster-img"
                />
              )}

              <h3>{ev.eventName}</h3>
              <p>{ev.description}</p>
              <p><b>Date:</b> {ev.eventDate}</p>
              <p><b>Register Last Date:</b> {ev.registrationLastDate}</p>

              <div className="card-actions">
                <a href={ev.registrationLink} target="_blank" rel="noreferrer" className="btn-link">
                  Register
                </a>

                {/* Edit Button */}
                <Link to={`/edit/${ev._id}`} className="btn-link">Edit</Link>

                {/* Delete Button */}
                <button
                  onClick={() => handleDelete(ev._id)}
                  className="btn-link"
                  style={{ color: "blue" }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p style={{ marginTop: "20px" }}>No events available.</p>
        )}
      </div>
    </div>
  );
}
