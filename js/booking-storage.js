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
            'input[name="tripType"]:checked'
        );


        // Hämtar resans uppgifter
        const trip = {

            fromAddress: bookingForm.querySelector("#from-address").value.trim(),

            toAddress: bookingForm.querySelector("#to-address").value.trim(),

            date: bookingForm.querySelector("#travel-date").value,

            time: bookingForm.querySelector("#travel-time").value,

            tripType: selectedTripType
                ? selectedTripType.value
                : "one-way",

            recurring: false,
            cancelled: false

        };


        // Sparar uppgifterna i webbläsarens localStorage
        try {

            localStorage.setItem(
                "min-fardtjanst-trip",
                JSON.stringify(trip)
            );

        } catch (error) {

            console.warn("Kunde inte spara bokningen.", error);

        }

    });

})();