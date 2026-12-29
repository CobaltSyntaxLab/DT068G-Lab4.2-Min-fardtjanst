"use strict";

// ==========================================
// Sparar bokningen till Mina resor
// ==========================================

(() => {
  const bookingForm = document.querySelector("#booking-form");
  const confirmBooking = document.querySelector("#confirm-booking");

  // Kontrollerar att bokningsformuläret finns
  if (!bookingForm || !confirmBooking) {
    return;
  }

  // Sparar bokningen när användaren bekräftar
  confirmBooking.addEventListener("click", () => {
    // Hämtar vald typ av resa
    const selectedTripType = bookingForm.querySelector(
      'input[name="tripType"]:checked',
    );

    // Hämtar resans uppgifter
    const trip = {
      fromAddress: bookingForm.querySelector("#from-address").value.trim(),

      toAddress: bookingForm.querySelector("#to-address").value.trim(),

      date: bookingForm.querySelector("#travel-date").value,

      time: bookingForm.querySelector("#travel-time").value,

      tripType: selectedTripType ? selectedTripType.value : "one-way",

      // Sparar om användaren vill upprepa resan varje vecka
      recurring: bookingForm.querySelector("#booking-recurring").checked,

      // Sparar valda veckodagar för återkommande resor
      weekdays: bookingForm.querySelector("#booking-recurring").checked
        ? Array.from(
            bookingForm.querySelectorAll('input[name="weekdays"]:checked'),
          ).map((input) =>
            input.closest("label").querySelector("span").textContent.trim(),
          )
        : [],
      cancelled: false,
    };

    // Sparar bokningen och hämtar dess bokningsnummer
    try {
      const savedTrip = TripStorage.addTrip(trip);

      const bookingNumberElement = document.querySelector(
        "#confirmation-booking-number",
      );

      if (bookingNumberElement) {
        bookingNumberElement.textContent = savedTrip.bookingNumber;
      }
    } catch (error) {
      console.warn("Kunde inte spara bokningen.", error);
    }
  });
})();
