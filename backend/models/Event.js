const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  eventName: String,
  description: String,
  eventDate: String,
  registrationLink: String,
  registrationLastDate: String,
  posterFileName: String   // store only filename, not URL
});

module.exports = mongoose.model("Event", eventSchema);
