import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AddEvent() {
  const [eventName, setEventName] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [registrationLink, setRegistrationLink] = useState("");
  const [registrationLastDate, setRegistrationLastDate] = useState("");
  const [posterBase64, setPosterBase64] = useState("");

  const navigate = useNavigate();

  const handleImage = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => setPosterBase64(reader.result);
    reader.readAsDataURL(file);
  };

  const saveEvent = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:3000/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName,
        description,
        eventDate,
        registrationLink,
        registrationLastDate,
        posterBase64
      })
    });

    const data = await res.json();
    console.log("Saved:", data);

    navigate("/");
  };

  return (
    <div className="page">
      <h2>Add Event</h2>

      <form onSubmit={saveEvent} className="form">
        <input placeholder="Event Name" required onChange={(e)=>setEventName(e.target.value)} />
        <textarea placeholder="Description" required onChange={(e)=>setDescription(e.target.value)} />
        <input type="date" required onChange={(e)=>setEventDate(e.target.value)} />
        <input placeholder="Registration Link" required onChange={(e)=>setRegistrationLink(e.target.value)} />
        <input type="date" required onChange={(e)=>setRegistrationLastDate(e.target.value)} />

        <input type="file" accept="image/*" required onChange={handleImage} />

        <button type="submit">Save Event</button>
      </form>
    </div>
  );
}
