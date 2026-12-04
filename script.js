const prices = {
    "Mini Click": 2500,
    "Party Click": 4000,
    "The Full Frame": 6000
};

const KEY = "snapspotBookings";
const form = document.getElementById("bookingForm");
const packageInput = document.getElementById("package");
const priceDisplay = document.getElementById("price");
const bookingList = document.getElementById("bookingList");
const dateInput = document.getElementById("date");

const eventLocation = document.getElementById("eventLocation");
const studioSection = document.getElementById("studioSection");
const homeSection = document.getElementById("homeSection");
const eventAddress = document.getElementById("eventAddress");

const studioMapButton = document.getElementById("studioMapButton");
const findLocationButton = document.getElementById("findLocationButton");

const mapSection = document.getElementById("mapSection");
const mapFrame = document.getElementById("mapFrame");
const openMaps = document.getElementById("openMaps");

function getBookings() {
    return JSON.parse(localStorage.getItem(KEY)) || [];
}

function saveBookings(bookings) {
    localStorage.setItem(KEY, JSON.stringify(bookings));
}

const today = new Date();

dateInput.min = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

function updatePrice() {
    const price = prices[packageInput.value] || 0;

    priceDisplay.textContent =
        "₱" + price.toLocaleString("en-PH");
}

packageInput.addEventListener("change", updatePrice);

function selectPackage(name) {
    if (!prices[name]) return;

    packageInput.value = name;
    updatePrice();

    document.getElementById("booking").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

document.querySelectorAll(".package-card button").forEach(button => {
    button.addEventListener("click", function() {
        const card = this.closest(".package-card");
        const name = card.querySelector("h3").textContent.trim();

        selectPackage(name);
    });
});

eventLocation.addEventListener("change", function() {

    studioSection.classList.add("hidden");
    homeSection.classList.add("hidden");
    mapSection.classList.add("hidden");

    eventAddress.required = false;
    mapFrame.src = "";
    openMaps.href = "#";

    if (this.value === "studio") {
        studioSection.classList.remove("hidden");
        eventAddress.value = "";
    }

    else if (this.value === "home") {
        homeSection.classList.remove("hidden");
        eventAddress.required = true;
    }

});

function showMap(address) {

    if (!address.trim()) {
        alert("Please enter your complete event address.");
        return;
    }

    const encodedAddress = encodeURIComponent(address.trim());

    const mapPreview =
        "https://www.google.com/maps?q=" +
        encodedAddress +
        "&output=embed";

    const googleMapsLink =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodedAddress;

    mapFrame.src = mapPreview;
    openMaps.href = googleMapsLink;

    mapSection.classList.remove("hidden");
}

findLocationButton.addEventListener("click", function() {

    showMap(eventAddress.value + ", Philippines");

});

studioMapButton.addEventListener("click", function() {

    showMap("San Jose, Plaridel, Bulacan, Philippines");

});

eventAddress.addEventListener("input", function() {

    mapSection.classList.add("hidden");
    mapFrame.src = "";
    openMaps.href = "#";

});

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const selectedPackage = packageInput.value;
    const selectedLocation = eventLocation.value;
    const address = eventAddress.value.trim();

    if (!prices[selectedPackage]) {
        alert("Please select a valid package.");
        return;
    }

    if (!selectedLocation) {
        alert("Please select an event location.");
        return;
    }

    if (selectedLocation === "home" && !address) {
        alert("Please enter your complete event address.");
        eventAddress.focus();
        return;
    }

    const bookings = getBookings();
    const date = dateInput.value;
    const time = document.getElementById("time").value;

    const alreadyBooked = bookings.some(booking =>
        booking.date === date &&
        booking.time === time &&
        booking.status !== "Cancelled"
    );

    if (alreadyBooked) {
        alert("This schedule is already booked. Please select another time.");
        return;
    }

    const booking = {
        reference: "CC" + Date.now().toString().slice(-7),

        name: document.getElementById("name").value,
        contact: document.getElementById("contact").value,
        email: document.getElementById("email").value,
        event: document.getElementById("event").value,

        package: selectedPackage,
        date: date,
        time: time,

        guests: document.getElementById("guests").value,

        eventLocation: selectedLocation,
        eventAddress: selectedLocation === "home" ? address : "",

        location: selectedLocation === "home"
            ? address
            : "CherishClick Studio, San Jose, Plaridel, Bulacan",

        requests: document.getElementById("requests").value,
        price: prices[selectedPackage],
        status: "Pending"
    };

    bookings.push(booking);
    saveBookings(bookings);

    alert(
        "Booking submitted successfully!\nReference Number: " +
        booking.reference
    );

    form.reset();

    eventLocation.dispatchEvent(new Event("change"));

    updatePrice();
    showBookings();

});

function showBookings() {

    const bookings = getBookings();

    bookingList.innerHTML = "";

    if (bookings.length === 0) {
        bookingList.innerHTML =
            '<p class="empty-message">No bookings yet.</p>';
        return;
    }

    bookings.forEach((booking, index) => {

        const card = document.createElement("div");
        card.className = "booking-card";

        const title = document.createElement("h3");
        title.textContent = booking.package;
        card.appendChild(title);

        const locationName =
            booking.eventLocation === "studio"
                ? "On the Studio"
                : booking.eventLocation === "home"
                    ? "Home Service"
                    : (booking.location || "Not specified");

        const details = [
            "Reference: " + booking.reference,
            "Name: " + booking.name,
            "Contact: " + booking.contact,
            "Email: " + booking.email,
            "Event: " + booking.event,
            "Date: " + booking.date,
            "Time: " + booking.time,
            "Guests: " + (booking.guests || "Not specified"),
            "Event Location: " + locationName
        ];

        if (booking.eventLocation === "home" && booking.eventAddress) {
            details.push("Event Address: " + booking.eventAddress);
        }

        details.push(
            "Price: ₱" + Number(booking.price).toLocaleString("en-PH"),
            "Status: " + booking.status
        );

        details.forEach(detail => {
            const p = document.createElement("p");
            p.textContent = detail;
            card.appendChild(p);
        });

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.textContent = "Cancel Booking";

        cancelButton.addEventListener("click", function() {

            if (confirm("Are you sure you want to cancel this booking?")) {

                const updated = getBookings();

                updated.splice(index, 1);

                saveBookings(updated);
                showBookings();
            }

        });

        card.appendChild(cancelButton);
        bookingList.appendChild(card);

    });

}

updatePrice();
showBookings();
