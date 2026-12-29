"use strict";

// ==========================================
// Gemensam lagring av bokade resor
// ==========================================

const TripStorage = (() => {
  const storageKey = "min-fardtjanst-trips";

  // Hämtar samtliga sparade bokningar
  function getTrips() {
    try {
      const savedTrips = localStorage.getItem(storageKey);

      return savedTrips ? JSON.parse(savedTrips) : [];
    } catch (error) {
      console.warn("Kunde inte läsa sparade resor.", error);

      return [];
    }
  }

  // Sparar samtliga bokningar i webbläsaren
  function saveTrips(trips) {
    localStorage.setItem(storageKey, JSON.stringify(trips));
  }

  // Skapar en ny bokning utan att skriva över tidigare resor
  function addTrip(trip) {
    const trips = getTrips();

    const newTrip = {
      ...trip,

      // Unikt ID för att kunna identifiera rätt resa
      id: crypto.randomUUID(),

      // Skapar ett bokningsnummer som visas för användaren
      bookingNumber: `${new Date().getFullYear()}-${Date.now().toString().slice(-8)}`,

      cancelled: false,
    };

    trips.push(newTrip);

    saveTrips(trips);

    return newTrip;
  }

  // Hämtar en specifik bokning med hjälp av dess ID
  function getTrip(id) {
    return getTrips().find((trip) => trip.id === id);
  }

  // Uppdaterar en befintlig bokning
  function updateTrip(id, updatedDetails) {
    const trips = getTrips();

    const tripIndex = trips.findIndex((trip) => trip.id === id);

    if (tripIndex === -1) {
      return null;
    }

    trips[tripIndex] = {
      ...trips[tripIndex],
      ...updatedDetails,
      id: id,
    };

    saveTrips(trips);

    return trips[tripIndex];
  }

  // Avbokar en specifik resa
  function cancelTrip(id) {
    return updateTrip(id, {
      cancelled: true,
    });
  }

  // Gör funktionerna tillgängliga för övriga JavaScript-filer
  return {
    getTrips,
    addTrip,
    getTrip,
    updateTrip,
    cancelTrip,
  };
})();
