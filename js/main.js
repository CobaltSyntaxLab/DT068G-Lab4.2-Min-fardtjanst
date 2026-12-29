// ==========================================
// Mobilmeny
// ==========================================

const menuToggle = document.querySelector(".menu-toggle");
const mainNavigation = document.querySelector("#main-navigation");

if (menuToggle && mainNavigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    mainNavigation.classList.toggle("is-open", !isOpen);
  });
}

// ==========================================
// Bokningsflöde - steg 1, 2 och 3
// ==========================================

const bookingForm = document.querySelector("#booking-form");

if (bookingForm) {
  // ==========================================
  // Val av återkommande resa och veckodagar
  // ==========================================

  const recurringCheckbox = bookingForm.querySelector("#booking-recurring");
  const bookingWeekdays = bookingForm.querySelector("#booking-weekdays");
  const bookingWeekdayError = bookingForm.querySelector(
    "#booking-weekday-error",
  );

  const bookingWeekdayInputs = bookingWeekdays.querySelectorAll(
    'input[name="weekdays"]',
  );

  // Visar eller döljer veckodagsväljaren
  function toggleBookingWeekdays() {
    bookingWeekdays.hidden = !recurringCheckbox.checked;
    bookingWeekdays.disabled = !recurringCheckbox.checked;

    // Döljer felmeddelandet om återkommande resa avmarkeras
    if (!recurringCheckbox.checked) {
      bookingWeekdayError.hidden = true;
    }
  }

  // Uppdaterar veckodagsväljaren när kryssrutan ändras
  recurringCheckbox.addEventListener("change", toggleBookingWeekdays);

  // Döljer felmeddelandet när en veckodag väljs
  bookingWeekdayInputs.forEach((input) => {
    input.addEventListener("change", () => {
      const hasSelectedWeekdays = Array.from(bookingWeekdayInputs).some(
        (weekday) => weekday.checked,
      );

      if (hasSelectedWeekdays) {
        bookingWeekdayError.hidden = true;
      }
    });
  });

  // Anpassar veckodagsväljaren när sidan öppnas
  toggleBookingWeekdays();

  // Öppnar kalendern eller tidsväljaren vid klick var som helst i fältet
  bookingForm
    .querySelectorAll('input[type="date"], input[type="time"]')
    .forEach((pickerInput) => {
      pickerInput.addEventListener("click", () => {
        if (typeof pickerInput.showPicker === "function") {
          pickerInput.showPicker();
        }
      });
    });

  // Hämtar bokningsstegen
  const stepTwo = bookingForm.querySelector("#booking-step-two");
  const stepThree = bookingForm.querySelector("#booking-step-three");

  // Hämtar knapparna
  const continueButton = bookingForm.querySelector("#continue-booking");
  const backButton = bookingForm.querySelector("#back-to-step-one");
  const backToStepTwo = bookingForm.querySelector("#back-to-step-two");

  const editTripButton = bookingForm.querySelector("#edit-trip-details");
  const editNeedsButton = bookingForm.querySelector("#edit-needs-details");

  const confirmButton = bookingForm.querySelector("#confirm-booking");

  // Hämtar den vanliga knappraden under steg 1 och 2
  const stepActions = bookingForm.querySelector("#step-actions");

  // Hämtar sidans olika delar
  const progressSection = document.querySelector(".booking-progress");
  const bookingIntro = document.querySelector(".booking-intro");
  const bookingBreadcrumbs = document.querySelector("#booking-breadcrumbs");
  const confirmationSection = document.querySelector("#booking-confirmation");

  // Kontrollerar att alla nödvändiga element finns
  if (
    stepTwo &&
    stepThree &&
    continueButton &&
    backButton &&
    backToStepTwo &&
    editTripButton &&
    editNeedsButton &&
    confirmButton &&
    stepActions &&
    progressSection &&
    confirmationSection
  ) {
    // Hämtar alla delar som tillhör steg 1
    const stepOneElements = bookingForm.querySelectorAll(
      ":scope > h2, :scope > .form-group, :scope > .trip-type",
    );

    // Hämtar stegindikatorn
    const stepCount = progressSection.querySelector(".step-count");
    const progressHeading = progressSection.querySelector("h2");
    const progressSteps = progressSection.querySelectorAll(".booking-step");
    const progressTrack = progressSection.querySelector(".progress-track");
    const progressFill = progressSection.querySelector(".progress-fill");

    // ==========================================
    // Formaterar datum till svensk text
    // ==========================================

    function formatDate(value) {
      if (!value) {
        return "–";
      }

      // Använder lunch som tid för att undvika problem med tidszoner
      const date = new Date(`${value}T12:00:00`);

      return date.toLocaleDateString("sv-SE", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }

    // ==========================================
    // Hämtar texten för markerade alternativ
    // ==========================================

    function getSelectedLabels(name) {
      const selectedInputs = bookingForm.querySelectorAll(
        `input[name="${name}"]:checked`,
      );

      return Array.from(selectedInputs).map((input) => {
        const labelText = input
          .closest("label")
          ?.querySelector("span")
          ?.textContent.trim();

        return labelText || input.value;
      });
    }

    // ==========================================
    // Hämtar vald typ av resa
    // ==========================================

    function getTripType() {
      const selectedTrip = bookingForm.querySelector(
        'input[name="tripType"]:checked',
      );

      if (!selectedTrip) {
        return "–";
      }

      return (
        selectedTrip
          .closest("label")
          ?.querySelector("span")
          ?.textContent.trim() || selectedTrip.value
      );
    }

    // ==========================================
    // Uppdaterar sammanställningen i steg 3
    // ==========================================

    function updateBookingSummary() {
      // Hämtar valda veckodagar för den återkommande resan
      const selectedWeekdays = recurringCheckbox.checked
        ? getSelectedLabels("weekdays")
        : [];

      // Visar veckodagarna endast vid återkommande resa
      bookingForm.querySelector("#summary-weekdays-row").hidden =
        !recurringCheckbox.checked;

      // Hämtar uppgifterna från steg 1
      const fromAddress = bookingForm
        .querySelector("#from-address")
        .value.trim();

      const toAddress = bookingForm.querySelector("#to-address").value.trim();

      const travelDate = formatDate(
        bookingForm.querySelector("#travel-date").value,
      );

      const travelTime = bookingForm.querySelector("#travel-time").value;
      const tripType = getTripType();

      // Hämtar valen från steg 2
      const equipment = getSelectedLabels("equipment");
      const travelHelp = getSelectedLabels("travelHelp");
      const companions = getSelectedLabels("companion");

      const otherNeeds = bookingForm.querySelector("#other-needs").value.trim();

      // Kopplar varje uppgift till rätt plats i sammanställningen
      const summary = {
        "summary-from-address": fromAddress || "–",
        "summary-to-address": toAddress || "–",
        "summary-travel-date": travelDate,
        "summary-travel-time": travelTime || "–",
        "summary-trip-type": tripType,

        // Visar om användaren valt att upprepa resan varje vecka
        "summary-recurring": recurringCheckbox.checked
          ? "Ja, varje vecka"
          : "Nej",

        // Visar användarens valda veckodagar
        "summary-weekdays": selectedWeekdays.length
          ? new Intl.ListFormat("sv-SE").format(selectedWeekdays)
          : "–",

        "summary-equipment": equipment.length
          ? equipment.join(", ")
          : "Inga hjälpmedel",

        "summary-travel-help": travelHelp.length
          ? travelHelp.join(", ")
          : "Ingen hjälp angiven",

        "summary-companion": companions.length
          ? companions.join(", ")
          : "Ingen",

        "summary-other-needs": otherNeeds || "Inga",
      };

      // Skriver in uppgifterna i HTML-elementen
      Object.entries(summary).forEach(([id, value]) => {
        const element = bookingForm.querySelector(`#${id}`);

        if (element) {
          element.textContent = value;
        }
      });
    }

    // ==========================================
    // Växlar mellan bokningsstegen
    // ==========================================

    function showBookingStep(step) {
      const isStepOne = step === 1;
      const isStepTwo = step === 2;
      const isStepThree = step === 3;

      // Visar och döljer innehållet i respektive steg
      stepOneElements.forEach((element) => {
        element.hidden = !isStepOne;
      });

      stepTwo.hidden = !isStepTwo;
      stepThree.hidden = !isStepThree;

      // Den vanliga knappraden används inte i steg 3
      stepActions.hidden = isStepThree;

      // Tillbakaknappen visas först i steg 2
      backButton.hidden = !isStepTwo;

      // Uppdaterar stegindikatorns texter
      const headings = {
        1: "Resuppgifter",
        2: "Hjälpmedel och behov",
        3: "Granska och boka",
      };

      stepCount.textContent = `Steg ${step} av 3`;
      progressHeading.textContent = headings[step];

      // Markerar aktuellt och genomförda steg
      progressSteps.forEach((element, index) => {
        const isCurrent = index === step - 1;
        const isComplete = index < step - 1;

        element.classList.toggle("is-current", isCurrent);
        element.classList.toggle("is-complete", isComplete);

        if (isCurrent) {
          element.setAttribute("aria-current", "step");
        } else {
          element.removeAttribute("aria-current");
        }
      });

      // Uppdaterar förloppsindikatorn
      progressTrack.setAttribute("aria-valuenow", step);
      progressTrack.setAttribute("aria-valuetext", `Steg ${step} av 3`);

      progressFill.style.width = `${(step / 3) * 100}%`;
    }

    // ==========================================
    // Validerar uppgifterna i steg 1
    // ==========================================

    function validateStepOne() {
      const fields = [];

      // Kontrollerar att minst en veckodag har valts vid återkommande resa
      if (recurringCheckbox.checked) {
        const hasSelectedWeekdays = Array.from(bookingWeekdayInputs).some(
          (input) => input.checked,
        );

        if (!hasSelectedWeekdays) {
          bookingWeekdayError.hidden = false;
          bookingWeekdayInputs[0].focus();

          return false;
        }
      }

      stepOneElements.forEach((element) => {
        fields.push(...element.querySelectorAll("input, select, textarea"));
      });

      const invalidField = fields.find((field) => !field.checkValidity());

      if (invalidField) {
        invalidField.reportValidity();
        invalidField.focus();
        return false;
      }

      return true;
    }

    // ==========================================
    // Fortsätt till nästa steg
    // ==========================================

    continueButton.addEventListener("click", () => {
      // Från steg 1 till steg 2
      if (stepTwo.hidden) {
        if (!validateStepOne()) {
          return;
        }

        showBookingStep(2);

        stepTwo.querySelector('input[type="checkbox"]')?.focus();

        return;
      }

      // Från steg 2 till steg 3
      updateBookingSummary();

      showBookingStep(3);

      stepThree.querySelector(".review-section-heading h2")?.focus();
    });

    // ==========================================
    // Tillbaka från steg 2 till steg 1
    // ==========================================

    backButton.addEventListener("click", () => {
      showBookingStep(1);

      bookingForm.querySelector("#from-address").focus();
    });

    // ==========================================
    // Tillbaka från steg 3 till steg 2
    // ==========================================

    function returnToStepTwo() {
      showBookingStep(2);

      stepTwo.querySelector('input[type="checkbox"]')?.focus();
    }

    backToStepTwo.addEventListener("click", returnToStepTwo);

    editNeedsButton.addEventListener("click", returnToStepTwo);

    // ==========================================
    // Ändra reseuppgifter från steg 3
    // ==========================================

    editTripButton.addEventListener("click", () => {
      showBookingStep(1);

      bookingForm.querySelector("#from-address").focus();
    });

    // ==========================================
    // Bekräfta bokningen
    // ==========================================

    confirmButton.addEventListener("click", () => {
      // Uppdaterar sammanställningen en sista gång
      updateBookingSummary();

      // Kopierar resuppgifterna till bekräftelsesidan
      const confirmationFields = [
        ["summary-from-address", "confirmation-from-address"],
        ["summary-to-address", "confirmation-to-address"],
        ["summary-travel-date", "confirmation-travel-date"],
        ["summary-travel-time", "confirmation-travel-time"],
        ["summary-trip-type", "confirmation-trip-type"],
        ["summary-recurring", "confirmation-recurring"],
        ["summary-weekdays", "confirmation-weekdays"],
      ];

      confirmationFields.forEach(([sourceId, targetId]) => {
        const source = bookingForm.querySelector(`#${sourceId}`);
        const target = confirmationSection.querySelector(`#${targetId}`);

        if (source && target) {
          target.textContent = source.textContent;
        }
      });

      // Döljer bokningsformuläret och stegindikatorn
      bookingForm.hidden = true;
      progressSection.hidden = true;

      if (bookingIntro) {
        bookingIntro.hidden = true;
      }

      if (bookingBreadcrumbs) {
        bookingBreadcrumbs.hidden = true;
      }

      // Visar veckodagarna i bekräftelsen vid återkommande resa
      confirmationSection.querySelector("#confirmation-weekdays-row").hidden =
        !recurringCheckbox.checked;

      // Visar bekräftelsesidan
      confirmationSection.hidden = false;

      confirmationSection.querySelector("#confirmation-title").focus();
    });

    // Förhindrar att formuläret skickas och laddar om sidan
    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
    });

    // Visar alltid steg 1 när sidan öppnas
    showBookingStep(1);
  }
}
