const parcelEvents = require("../events/parcelEvents.js");

parcelEvents.on("parcel-booked", (data) => {
  const { trackingId, destinationCity, customerEmail } = data;

  setTimeout(() => {
    try {
      console.log(
        `[NOTIFY] ${new Date().toISOString()}: SMS notification started for parcel ${trackingId} to ${destinationCity}`
      );
      console.log(
        `[NOTIFY] ${new Date().toISOString()}: SMS sent to ${customerEmail} for parcel ${trackingId} to ${destinationCity}`
      );
    } catch (error) {
      console.error("[NOTIFY] Listener error:", error.message);
    }
  }, 2000);
});

module.exports = parcelEvents;