import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);

  // Load event data
  useEffect(() => {
    fetch("http://localhost:3000/events")
      .then(res => res.json())
      .then(data => {
        const event = data.find(ev => ev._id === id);
        if (event) setForm(event);
        setLoading(false);
      })
      .catch(err => setLoading(false));
  }, [id]);

  // Handle field changes
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Handle image upload
  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setForm({ ...form, posterBase64: reader.result });
    reader.readAsDataURL(file);
  };

  // Submit updated event
  const submit = async (e) => {
    e.preventDefault();
    try {
      // Only include posterBase64 if user uploaded a new image
      const payload = { ...form };
      if (!form.posterBase64) delete payload.posterBase64;

      const res = await fetch(`http://localhost:3000/events/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      await res.json();
      navigate("/"); // go back to home page
    } catch (err) {
      console.error("Update failed:", err);
    }
  };

  if (loading) return <p>Loading event data...</p>;

  return (
    <div className="page">
      <h2>Edit Event</h2>
      <form onSubmit={submit} className="form">
        <input
          name="eventName"
          placeholder="Event Name"
          value={form.eventName || ""}
          onChange={change}
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          value={form.description || ""}
          onChange={change}
          required
        />
        <input
          type="date"
          name="eventDate"
          value={form.eventDate?.substring(0, 10) || ""}
          onChange={change}
          required
        />
        <input
          name="registrationLink"
          placeholder="Registration Link"
          value={form.registrationLink || ""}
          onChange={change}
          required
        />
        <input
          type="date"
          name="registrationLastDate"
          value={form.registrationLastDate?.substring(0, 10) || ""}
          onChange={change}
          required
        />

        <div>
          <p>Change Poster:</p>
          <input type="file" accept="image/*" onChange={handleImage} />
          {form.posterURL && !form.posterBase64 && (
            <img
              src={form.posterURL}
              alt="current poster"
              style={{ width: "200px", marginTop: "10px", borderRadius: "10px" }}
            />
          )}
        </div>

        <button type="submit" style={{ marginTop: "15px" }}>Update Event</button>
      </form>
    </div>
  );
}
