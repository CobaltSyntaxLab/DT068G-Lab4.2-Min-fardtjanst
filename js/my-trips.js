"use strict";

// ==========================================
// Mina resor - gemensamma reseuppgifter
// ==========================================

(() => {
  // Formaterar datum till svensk text
  function formatDate(value) {
    if (!value) {
      return "–";
    }

    const date = new Date(`${value}T12:00:00`);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString("sv-SE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  // Hämtar texten för vald typ av resa
  function getTripTypeLabel(trip) {
    return trip.tripType === "round-trip" ? "Tur och retur" : "Enkelresa";
  }

  // ==========================================
  // Mina resor - visa och hantera bokningar
  // ==========================================

  const tripList = document.querySelector("#trip-list");
  const tripTemplate = document.querySelector("#trip-card-template");

  if (tripList && tripTemplate) {
    const emptyTrips = document.querySelector("#empty-trips");

    const cancelledMessage = document.querySelector("#cancelled-message");

    const currentBreadcrumb = document.querySelector("#current-breadcrumb");
    const cancelledBreadcrumb = document.querySelector("#cancelled-breadcrumb");

    const cancelDialog = document.querySelector("#cancel-dialog");
    const keepTripButton = document.querySelector("#keep-trip");
    const confirmCancelButton = document.querySelector("#confirm-cancel");

    // Håller reda på vilken resa användaren vill avboka
    let selectedTripId = null;

    // Visar samtliga bokade resor
    function renderTrips() {
      const trips = TripStorage.getTrips().filter((trip) => !trip.cancelled);

      // Rensar tidigare visade resekort
      tripList.replaceChildren();

      // Visar ett meddelande om användaren saknar bokningar
      emptyTrips.hidden = trips.length > 0;

      // Skapar ett resekort för varje bokning
      trips.forEach((trip) => {
        const card = tripTemplate.content.cloneNode(true);

        // Kopplar resans uppgifter till HTML-mallen
        const details = {
          "booking-number": trip.bookingNumber || "–",
          "from-address": trip.fromAddress,
          "to-address": trip.toAddress,
          date: formatDate(trip.date),
          time: trip.time,
          "trip-type": getTripTypeLabel(trip),
          weekdays: trip.weekdays?.length
            ? new Intl.ListFormat("sv-SE").format(trip.weekdays)
            : "–",
        };

        // Fyller resekortet med den aktuella resans uppgifter
        Object.entries(details).forEach(([field, value]) => {
          card.querySelector(`[data-field="${field}"]`).textContent = value;
        });

        const weekdaysRow = card.querySelector('[data-field="weekdays-row"]');

        weekdaysRow.hidden = !trip.recurring;

        // Hämtar resekortets knappar och kryssruta
        const recurringCheckbox = card.querySelector(
          'input[name="recurringTrip"]',
        );

        const cancelButton = card.querySelector(".button-cancel");
        const editLink = card.querySelector(".button-primary");

        // Visar om resan är återkommande
        recurringCheckbox.checked = Boolean(trip.recurring);

        // Länkar till ändring av rätt bokning
        editLink.href = `edit-trip.html?id=${encodeURIComponent(trip.id)}`;

        // Uppdaterar valet att upprepa resan varje vecka
        recurringCheckbox.addEventListener("change", () => {
          let weekdays = trip.weekdays || [];

          // Använder resans veckodag om inga dagar tidigare valts
          if (recurringCheckbox.checked && weekdays.length === 0) {
            const date = new Date(`${trip.date}T12:00:00`);

            const weekday = date.toLocaleDateString("sv-SE", {
              weekday: "long",
            });

            weekdays = [weekday.charAt(0).toUpperCase() + weekday.slice(1)];
          }

          TripStorage.updateTrip(trip.id, {
            recurring: recurringCheckbox.checked,
            weekdays: recurringCheckbox.checked ? weekdays : [],
          });

          renderTrips();
        });

        // Öppnar avbokningsdialogen för den valda resan
        cancelButton.addEventListener("click", () => {
          selectedTripId = trip.id;

          const dateElement = cancelDialog.querySelector("#cancel-trip-date");

          const timeElement = cancelDialog.querySelector("#cancel-trip-time");

          dateElement.dateTime = trip.date;
          dateElement.textContent = formatDate(trip.date);

          timeElement.dateTime = trip.time;
          timeElement.textContent = trip.time;

          cancelDialog.showModal();
        });

        // Lägger till resekortet på sidan
        tripList.appendChild(card);
      });
    }

    // Stänger dialogrutan om användaren behåller resan
    keepTripButton.addEventListener("click", () => {
      cancelDialog.close();
      selectedTripId = null;
    });

    // Avbokar endast den resa användaren har valt
    confirmCancelButton.addEventListener("click", () => {
      if (!selectedTripId) {
        return;
      }

      TripStorage.cancelTrip(selectedTripId);

      selectedTripId = null;

      cancelDialog.close();

      renderTrips();

      // Bekräftar avbokningen oavsett hur många resor som återstår
      cancelledMessage.hidden = false;
      cancelledMessage.textContent = "Din resa har avbokats.";

      // Uppdaterar brödsmulorna när inga bokade resor återstår
      if (TripStorage.getTrips().every((trip) => trip.cancelled)) {
        currentBreadcrumb.removeAttribute("aria-current");
        cancelledBreadcrumb.hidden = false;
      }

      // Flyttar fokus till avbokningsbekräftelsen
      cancelledMessage.focus();
    });

    // Klick utanför dialogrutan stänger den
    cancelDialog.addEventListener("click", (event) => {
      if (event.target === cancelDialog) {
        cancelDialog.close();
        selectedTripId = null;
      }
    });

    // Visar inte avbokningsmeddelandet när sidan öppnas
    cancelledMessage.hidden = true;

    // Visar sparade resor när sidan öppnas
    renderTrips();
  }

  // ==========================================
  // Ändra resa - fyll i och spara uppgifterna
  // ==========================================

  const editForm = document.querySelector("#edit-trip-form");

  if (editForm) {
    // Hämtar bokningens ID från webbadressen
    const params = new URLSearchParams(window.location.search);
    const tripId = params.get("id");

    // Hämtar den specifika resa som ska ändras
    const trip = TripStorage.getTrip(tripId);

    // En saknad eller avbokad resa ska inte kunna ändras
    if (!trip || trip.cancelled) {
      window.location.replace("my-trips.html");
      return;
    }

    // Hämtar formulärfälten
    const fromAddress = editForm.querySelector("#edit-from-address");
    const toAddress = editForm.querySelector("#edit-to-address");

    const travelDate = editForm.querySelector("#edit-travel-date");
    const travelTime = editForm.querySelector("#edit-travel-time");

    // Fyller formuläret med befintliga uppgifter
    fromAddress.value = trip.fromAddress;
    toAddress.value = trip.toAddress;
    travelDate.value = trip.date;
    travelTime.value = trip.time;

    // Markerar rätt typ av resa
    const selectedTripType = editForm.querySelector(
      `input[name="tripType"][value="${trip.tripType}"]`,
    );

    if (selectedTripType) {
      selectedTripType.checked = true;
    }

    // Sparar ändringarna
    editForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!editForm.reportValidity()) {
        return;
      }

      const selectedType = editForm.querySelector(
        'input[name="tripType"]:checked',
      );

      // Samlar de uppdaterade uppgifterna
      const updatedTrip = {
        fromAddress: fromAddress.value.trim(),
        toAddress: toAddress.value.trim(),

        date: travelDate.value,
        time: travelTime.value,

        tripType: selectedType ? selectedType.value : "one-way",
      };

      // Uppdaterar endast den valda bokningen
      TripStorage.updateTrip(tripId, updatedTrip);

      // Återgår till Mina resor
      window.location.href = "my-trips.html";
    });
  }
})();
