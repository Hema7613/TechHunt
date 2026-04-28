const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const fs = require("fs");

const app = express();

const corsOptions = {
  origin: "http://localhost:3001", // React frontend URL
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type"],
};

app.use(cors(corsOptions));

// Middlewares
app.use(cors());
app.use(express.json({ limit: "50mb" })); // to handle base64 image

// Serve posters folder publicly
app.use("/posters", express.static("./uploads/posters"));

// MongoDB Connect
mongoose.connect("mongodb://127.0.0.1:27017/eventsDB")
  .then(() => console.log(" MongoDB Connected"))
  .catch(err => console.log("MongoDB Error:", err));

// Mongoose Schema
const eventSchema = new mongoose.Schema({
  eventName: String,
  description: String,
  eventDate: String,
  registrationLink: String,
  registrationLastDate: String,
  posterFileName: String
}, { timestamps: true });

const Event = mongoose.model("Event", eventSchema);

// Add Event
app.post("/events", async (req, res) => {
  try {
    const { eventName, description, eventDate, registrationLink, registrationLastDate, posterBase64 } = req.body;

    let posterFileName = "";

    // Convert base64 to real image and save
    if (posterBase64) {
      const base64Data = posterBase64.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");
      posterFileName = `poster_${Date.now()}.png`;
      fs.writeFileSync(`./uploads/posters/${posterFileName}`, buffer);
    }

    const newEvent = await Event.create({
      eventName,
      description,
      eventDate,
      registrationLink,
      registrationLastDate,
      posterFileName
    });

    res.json(newEvent);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to save event" });
  }
});

// Get All Events
app.get("/events", async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });

    // send full image url
    const formatted = events.map(ev => ({
      ...ev._doc,
      posterURL: ev.posterFileName ? `http://localhost:3000/posters/${ev.posterFileName}` : null
    }));

    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch events" });
  }
});

//update event
app.put("/events/:id", async (req, res) => {
  try {
    const id  = req.params.id;
    console.log('id====',req.body._id)
    const { eventName, description, eventDate, registrationLink, registrationLastDate, posterBase64 } = req.body;

    let updatedFields = { eventName, description, eventDate, registrationLink, registrationLastDate };

    if (posterBase64) {
      const base64Data = posterBase64.replace(/^data:image\/\w+;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");
      const posterFileName = `poster_${Date.now()}.png`;
      fs.writeFileSync(`./uploads/posters/${posterFileName}`, buffer);
      updatedFields.posterFileName = posterFileName;
    }
    console.log('updated data===', updatedFields, id);

    const updatedEvent = await Event.findByIdAndUpdate(id, updatedFields, { new: true });
    console.log('updated event===', updatedEvent);
    res.json(updatedEvent);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to update event" });
  }
});

// DELETE /events/:id — Delete an event
app.delete("/events/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Find the event first to remove poster file
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ error: "Event not found" });

    // Delete poster file if exists
    if (event.posterFileName) {
      const posterPath = `./uploads/posters/${event.posterFileName}`;
      if (fs.existsSync(posterPath)) fs.unlinkSync(posterPath);
    }

    // Delete event from DB
    await Event.findByIdAndDelete(id);

    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Failed to delete event" });
  }
});


// Server Start
app.listen(3000, () => {
  console.log(" Backend Running at http://localhost:3000");
});  
