"use strict";

// ==========================================
// Mina resor - gemensamma reseuppgifter
// ==========================================

(() => {

    const storageKey = "min-fardtjanst-trip";


    // Exempelresa som visas första gången sidan öppnas
    const defaultTrip = {

        fromAddress: "Storgatan 10, Skillingaryd",
        toAddress: "Biblioteket, Vaggeryd",
        date: "2026-12-10",
        time: "10:00",
        tripType: "one-way",
        recurring: false,
        cancelled: false

    };


    // Hämtar sparade uppgifter eller använder exempelresan
    function loadTrip() {

        try {

            const savedTrip = localStorage.getItem(storageKey);

            if (savedTrip) {

                return {
                    ...defaultTrip,
                    ...JSON.parse(savedTrip)
                };

            }

        } catch (error) {

            console.warn("Kunde inte läsa den sparade resan.", error);

        }

        return { ...defaultTrip };

    }


    // Sparar resans uppgifter i webbläsaren
    function saveTrip(trip) {

        try {

            localStorage.setItem(storageKey, JSON.stringify(trip));

        } catch (error) {

            console.warn("Kunde inte spara resans uppgifter.", error);

        }

    }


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
            year: "numeric"

        });

    }


    // Hämtar texten för vald typ av resa
    function getTripTypeLabel(trip) {

        return trip.tripType === "round-trip"
            ? "Tur och retur"
            : "Enkelresa";

    }


    // ==========================================
    // Mina resor - visa och hantera bokningen
    // ==========================================

    const tripCard = document.querySelector("#trip-card");

    if (tripCard) {

        let trip = loadTrip();

        const fromAddress = document.querySelector("#trip-from-address");
        const toAddress = document.querySelector("#trip-to-address");

        const travelDate = document.querySelector("#trip-date");
        const travelTime = document.querySelector("#trip-time");

        const tripType = document.querySelector("#trip-type");

        const recurringCheckbox = document.querySelector("#recurring-trip");
        const recurringLink = document.querySelector("#recurring-link-wrap");

        const emptyTrips = document.querySelector("#empty-trips");

        const currentBreadcrumb = document.querySelector("#current-breadcrumb");
        const cancelledBreadcrumb = document.querySelector("#cancelled-breadcrumb");

        const cancelDialog = document.querySelector("#cancel-dialog");

        const cancelButton = document.querySelector("#cancel-trip");
        const keepTripButton = document.querySelector("#keep-trip");
        const confirmCancelButton = document.querySelector("#confirm-cancel");


        // Uppdaterar sidan med resans uppgifter
        function renderTrip() {

            // Visar avbokningsläget om resan redan är avbokad
            if (trip.cancelled) {

                tripCard.hidden = true;

                if (recurringLink) {
                    recurringLink.hidden = true;
                }

                if (emptyTrips) {
                    emptyTrips.hidden = false;
                }

                if (currentBreadcrumb) {
                    currentBreadcrumb.removeAttribute("aria-current");
                }

                if (cancelledBreadcrumb) {
                    cancelledBreadcrumb.hidden = false;
                }

                return;

            }


            // Visar resans adresser
            if (fromAddress) {
                fromAddress.textContent = trip.fromAddress;
            }

            if (toAddress) {
                toAddress.textContent = trip.toAddress;
            }


            // Visar datum och tid
            if (travelDate) {
                travelDate.textContent = formatDate(trip.date);
            }

            if (travelTime) {
                travelTime.textContent = trip.time;
            }


            // Visar typ av resa
            if (tripType) {
                tripType.textContent = getTripTypeLabel(trip);
            }


            // Uppdaterar kryssrutan för återkommande resa
            if (recurringCheckbox) {
                recurringCheckbox.checked = Boolean(trip.recurring);
            }

        }


        // Uppdaterar datum och tid i avbokningsdialogen
        function updateCancelDialog() {

            if (!cancelDialog) {
                return;
            }

            const dateElement = cancelDialog.querySelector("#cancel-trip-date");
            const timeElement = cancelDialog.querySelector("#cancel-trip-time");

            if (dateElement) {

                dateElement.dateTime = trip.date;
                dateElement.textContent = formatDate(trip.date);

            }

            if (timeElement) {

                timeElement.dateTime = trip.time;
                timeElement.textContent = trip.time;

            }

        }


        // Öppnar dialogrutan när användaren väljer Avboka resa
        if (cancelButton && cancelDialog) {

            cancelButton.addEventListener("click", () => {

                updateCancelDialog();
                cancelDialog.showModal();

            });

        }


        // Stänger dialogrutan om användaren behåller resan
        if (keepTripButton && cancelDialog) {

            keepTripButton.addEventListener("click", () => {

                cancelDialog.close();

            });

        }


        // Avbokar resan efter att användaren bekräftat sitt val
        if (confirmCancelButton && cancelDialog) {

            confirmCancelButton.addEventListener("click", () => {

                trip.cancelled = true;

                saveTrip(trip);

                cancelDialog.close();

                renderTrip();

                emptyTrips?.focus();

            });

        }


        // Klick utanför dialogrutan stänger den
        if (cancelDialog) {

            cancelDialog.addEventListener("click", event => {

                if (event.target === cancelDialog) {

                    cancelDialog.close();

                }

            });

        }


        // Hanterar valet att upprepa resan varje vecka
        if (recurringCheckbox) {

            recurringCheckbox.addEventListener("change", () => {

                trip.recurring = recurringCheckbox.checked;

                saveTrip(trip);

            });

        }


        // Visar resan när sidan öppnas
        renderTrip();

    }


    // ==========================================
    // Ändra resa - fyll i och spara uppgifterna
    // ==========================================

    const editForm = document.querySelector("#edit-trip-form");

    if (editForm) {

        const trip = loadTrip();


        // En avbokad resa ska inte kunna ändras
        if (trip.cancelled) {

            window.location.replace("my-trips.html");
            return;

        }


        // Hämtar formulärfälten
        const fromAddress = editForm.querySelector("#edit-from-address");
        const toAddress = editForm.querySelector("#edit-to-address");

        const travelDate = editForm.querySelector("#edit-travel-date");
        const travelTime = editForm.querySelector("#edit-travel-time");


        // Fyller formuläret med befintliga uppgifter
        if (fromAddress) {
            fromAddress.value = trip.fromAddress;
        }

        if (toAddress) {
            toAddress.value = trip.toAddress;
        }

        if (travelDate) {
            travelDate.value = trip.date;
        }

        if (travelTime) {
            travelTime.value = trip.time;
        }


        // Markerar rätt typ av resa
        const selectedTripType = editForm.querySelector(
            `input[name="tripType"][value="${trip.tripType}"]`
        );

        if (selectedTripType) {
            selectedTripType.checked = true;
        }


        // Sparar ändringarna
        editForm.addEventListener("submit", event => {

            event.preventDefault();

            if (!editForm.reportValidity()) {
                return;
            }

            const selectedType = editForm.querySelector(
                'input[name="tripType"]:checked'
            );


            // Samlar de uppdaterade uppgifterna
            const updatedTrip = {

                ...trip,

                fromAddress: fromAddress.value.trim(),
                toAddress: toAddress.value.trim(),

                date: travelDate.value,
                time: travelTime.value,

                tripType: selectedType
                    ? selectedType.value
                    : "one-way"

            };


            // Sparar och återgår till Mina resor
            saveTrip(updatedTrip);

            window.location.href = "my-trips.html";

        });

    }

})();