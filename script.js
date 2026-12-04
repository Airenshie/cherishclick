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
const homeAddressSection = document.getElementById("homeAddressSection");
const homeAddress = document.getElementById("homeAddress");

const findLocationBtn = document.getElementById("findLocationBtn");
const mapContainer = document.getElementById("mapContainer");
const mapFrame = document.getElementById("mapFrame");
const openGoogleMaps = document.getElementById("openGoogleMaps");
const mapMessage = document.getElementById("mapMessage");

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
    priceDisplay.textContent = "₱" + price.toLocaleString("en-PH");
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

    if (eventLocation.value === "Home Service") {

        homeAddressSection.hidden = false;
        homeAddress.required = true;

    } else {

        homeAddressSection.hidden = true;
        homeAddress.required = false;

        homeAddress.value = "";
        mapContainer.hidden = true;
        mapFrame.src = "";
        openGoogleMaps.href = "#";
        mapMessage.textContent = "";
    }

});

findLocationBtn.addEventListener("click", function() {

    const address = homeAddress.value.trim();

    if (address === "") {
        mapMessage.textContent =
            "Please enter your complete home address first.";
        return;
    }

    const completeAddress = address + ", Philippines";
    const encodedAddress = encodeURIComponent(completeAddress);
    
    mapFrame.src =
        "https://www.google.com/maps?q=" +
        encodedAddress +
        "&output=embed";
    
    openGoogleMaps.href =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodedAddress;

    mapContainer.hidden = false;

    mapMessage.textContent =
        "Map location loaded. Please check if the pin is correct.";

});

homeAddress.addEventListener("input", function() {
    mapContainer.hidden = true;
    mapFrame.src = "";
    openGoogleMaps.href = "#";
    mapMessage.textContent = "";
});

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const selectedPackage = packageInput.value;
    const selectedLocation = eventLocation.value;
    const address = homeAddress.value.trim();

    if (!prices[selectedPackage]) {
        alert("Please select a valid package.");
        return;
    }

    if (!selectedLocation) {
        alert("Please select an event location.");
        return;
    }

    if (selectedLocation === "Home Service" && !address) {
        alert("Please enter your complete home address.");
        homeAddress.focus();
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

        eventLocation: selectedLocation,
        homeAddress: selectedLocation === "Home Service" ? address : "",

        location: selectedLocation === "Home Service"
            ? address
            : selectedLocation,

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

        const details = [
            "Reference: " + booking.reference,
            "Name: " + booking.name,
            "Contact: " + booking.contact,
            "Email: " + booking.email,
            "Event: " + booking.event,
            "Date: " + booking.date,
            "Time: " + booking.time,
            "Event Location: " + (booking.eventLocation || booking.location || "Not specified")
        ];

        if (booking.eventLocation === "Home Service" || (!booking.eventLocation && booking.homeAddress)) {
            details.push("Home / Event Address: " + booking.homeAddress);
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
