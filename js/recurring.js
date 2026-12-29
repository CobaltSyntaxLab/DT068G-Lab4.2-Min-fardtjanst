"use strict";

// ==========================================
// Bokning av återkommande resor
// ==========================================

(() => {
  const recurringForm = document.querySelector("#recurring-form");

  if (!recurringForm) {
    return;
  }

  // Hämtar sidans olika delar
  const recurringIntro = document.querySelector("#recurring-intro");
  const recurringBreadcrumbs = document.querySelector("#recurring-breadcrumbs");
  const confirmation = document.querySelector("#recurring-confirmation");
  const weekdayError = document.querySelector("#weekday-error");

  // Hämtar kryssrutorna för veckodagarna
  const weekdayInputs = recurringForm.querySelectorAll(
    'input[name="weekdays"]',
  );

  // Formaterar datum till svensk text
  function formatDate(value) {
    return new Date(`${value}T12:00:00`).toLocaleDateString("sv-SE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  // Hämtar de markerade veckodagarnas svenska namn
  function getSelectedWeekdays() {
    return Array.from(weekdayInputs)
      .filter((input) => input.checked)
      .map((input) =>
        input.closest("label").querySelector("span").textContent.trim(),
      );
  }

  // Döljer felmeddelandet när en veckodag väljs
  weekdayInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (getSelectedWeekdays().length > 0) {
        weekdayError.hidden = true;
      }
    });
  });

  // Öppnar kalendern och tidsväljaren vid klick i fälten
  recurringForm
    .querySelectorAll('input[type="date"], input[type="time"]')
    .forEach((input) => {
      input.addEventListener("click", () => {
        if (typeof input.showPicker === "function") {
          input.showPicker();
        }
      });
    });

  // Hanterar bokningen när formuläret skickas
  recurringForm.addEventListener("submit", (event) => {
    event.preventDefault();

    // Kontrollerar att minst en veckodag har valts
    const weekdays = getSelectedWeekdays();

    if (weekdays.length === 0) {
      weekdayError.hidden = false;
      weekdayInputs[0].focus();

      return;
    }

    // Samlar användarens bokningsuppgifter
    const trip = {
      fromAddress: document
        .querySelector("#recurring-from-address")
        .value.trim(),

      toAddress: document.querySelector("#recurring-to-address").value.trim(),

      date: document.querySelector("#recurring-date").value,

      time: document.querySelector("#recurring-time").value,

      weekdays: weekdays,

      tripType: "one-way",

      recurring: true,

      cancelled: false,
    };

    // Sparar resan och hämtar dess bokningsnummer
    try {
      const savedTrip = TripStorage.addTrip(trip);
      trip.bookingNumber = savedTrip.bookingNumber;
    } catch (error) {
      console.warn("Kunde inte spara den återkommande resan.", error);
      return;
    }

    // Fyller bokningsbekräftelsen med resans uppgifter
    const confirmationDetails = {
      "recurring-confirmation-from": trip.fromAddress,

      "recurring-confirmation-to": trip.toAddress,

      "recurring-confirmation-date": formatDate(trip.date),

      "recurring-confirmation-time": trip.time,

      "recurring-confirmation-days": new Intl.ListFormat("sv-SE").format(
        trip.weekdays,
      ),

      "recurring-booking-number": trip.bookingNumber,
    };

    // Skriver ut uppgifterna i respektive HTML-element
    Object.entries(confirmationDetails).forEach(([id, value]) => {
      document.getElementById(id).textContent = value;
    });

    // Döljer formuläret och dess introduktion
    recurringForm.hidden = true;
    recurringIntro.hidden = true;
    recurringBreadcrumbs.hidden = true;

    // Visar bokningsbekräftelsen
    confirmation.hidden = false;

    // Flyttar fokus till bekräftelsens huvudrubrik
    document.querySelector("#recurring-confirmation-title").focus();
  });
})();
