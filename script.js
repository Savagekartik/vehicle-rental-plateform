// Sample vehicle data
let vehicles = [
  { id: 1, name: "Maruti Swift", type: "Car", price: 1500, fuel: "Petrol", status: "Available" },
  { id: 2, name: "Hyundai Creta", type: "Car", price: 2500, fuel: "Diesel", status: "Available" },
  { id: 3, name: "Royal Enfield Classic 350", type: "Bike", price: 900, fuel: "Petrol", status: "Available" },
  { id: 4, name: "Honda Activa 6G", type: "Scooter", price: 450, fuel: "Petrol", status: "Available" },
  { id: 5, name: "Ola S1 Pro", type: "Scooter", price: 550, fuel: "Electric", status: "Maintenance" }
];

let bookings = [];
let currentUser = null;

// Switch between sections
function showSection(sectionId) {
  if (sectionId === "admin" && (!currentUser || currentUser.role !== "Admin")) {
    alert("Please login as Admin to open the Admin Panel.");
    sectionId = "login";
  }

  let sections = document.querySelectorAll(".page-section");
  for (let i = 0; i < sections.length; i++) {
    sections[i].style.display = "none";
  }

  document.getElementById(sectionId).style.display = "block";

  if (sectionId === "home") displayVehicles();
  if (sectionId === "bookings") displayBookings();
  if (sectionId === "admin") displayAdminTable();
}

// Login / Register
function handleLogin(event) {
  event.preventDefault();

  let name = document.getElementById("userName").value;
  let email = document.getElementById("userEmail").value;
  let role = document.getElementById("userRole").value;

  currentUser = { name: name, email: email, role: role };
  document.getElementById("userStatus").innerText = "Logged in as: " + name + " (" + role + ")";
  alert("Welcome, " + name + "!");
  showSection("home");
}

// Display vehicles on Home page
function displayVehicles() {
  let search = document.getElementById("searchInput").value.toLowerCase();
  let type = document.getElementById("typeFilter").value;
  let container = document.getElementById("vehicleList");
  container.innerHTML = "";

  for (let i = 0; i < vehicles.length; i++) {
    let v = vehicles[i];
    let matchName = v.name.toLowerCase().includes(search);
    let matchType = (type === "All" || v.type === type);

    if (matchName && matchType) {
      let disabled = v.status !== "Available" ? "disabled" : "";
      let btnText = v.status === "Available" ? "Book Now" : v.status;

      container.innerHTML += `
        <div class="card">
          <h3>${v.name}</h3>
          <p>Type: ${v.type}</p>
          <p>Fuel: ${v.fuel}</p>
          <p>Price: <strong>₹${v.price}/day</strong></p>
          <span class="status ${v.status}">${v.status}</span><br>
          <button onclick="openBookingBox(${v.id})" ${disabled}>${btnText}</button>
        </div>
      `;
    }
  }
}

// Open booking form
function openBookingBox(vehicleId) {
  if (!currentUser) {
    alert("Please login first to book a vehicle.");
    showSection("login");
    return;
  }

  let v = vehicles.find(item => item.id === vehicleId);
  document.getElementById("selectedVehicleId").value = v.id;
  document.getElementById("selectedVehicleName").innerText = v.name + " (₹" + v.price + "/day)";
  document.getElementById("totalPrice").innerText = "0";
  document.getElementById("bookingBox").style.display = "block";
}

function closeBookingBox() {
  document.getElementById("bookingBox").style.display = "none";
}

// Calculate rental total based on dates
function calculatePrice() {
  let vehicleId = Number(document.getElementById("selectedVehicleId").value);
  let v = vehicles.find(item => item.id === vehicleId);
  let start = document.getElementById("pickupDate").value;
  let end = document.getElementById("returnDate").value;

  if (start && end) {
    let d1 = new Date(start);
    let d2 = new Date(end);
    let days = (d2 - d1) / (1000 * 60 * 60 * 24);

    if (days > 0) {
      document.getElementById("totalPrice").innerText = days * v.price;
    } else {
      document.getElementById("totalPrice").innerText = "0";
    }
  }
}

// Save booking
function confirmBooking(event) {
  event.preventDefault();

  let vehicleId = Number(document.getElementById("selectedVehicleId").value);
  let v = vehicles.find(item => item.id === vehicleId);
  let start = document.getElementById("pickupDate").value;
  let end = document.getElementById("returnDate").value;
  let payment = document.getElementById("paymentMode").value;
  let total = Number(document.getElementById("totalPrice").innerText);

  if (total <= 0) {
    alert("Return date must be after pickup date.");
    return;
  }

  bookings.push({
    id: "BK" + (bookings.length + 101),
    customer: currentUser.name,
    vehicleId: v.id,
    vehicleName: v.name,
    pickupDate: start,
    returnDate: end,
    payment: payment,
    total: total,
    status: "Confirmed"
  });

  v.status = "Rented";
  alert("Booking Confirmed! Total: ₹" + total);
  closeBookingBox();
  displayVehicles();
}

// Display booking history
function displayBookings() {
  let container = document.getElementById("bookingList");

  if (bookings.length === 0) {
    container.innerHTML = "<p>No bookings yet.</p>";
    return;
  }

  container.innerHTML = "";
  for (let i = 0; i < bookings.length; i++) {
    let b = bookings[i];
    container.innerHTML += `
      <div class="card" style="margin-bottom: 12px;">
        <h3>${b.vehicleName} (${b.id})</h3>
        <p>Customer: ${b.customer}</p>
        <p>Dates: ${b.pickupDate} to ${b.returnDate}</p>
        <p>Payment: ₹${b.total} (${b.payment})</p>
        <p>Status: <strong>${b.status}</strong></p>
        ${b.status === "Confirmed" ? `<button class="cancel-btn" onclick="cancelBooking(${i})">Cancel Booking</button>` : ""}
      </div>
    `;
  }
}

function cancelBooking(index) {
  let b = bookings[index];
  b.status = "Cancelled";

  let v = vehicles.find(item => item.id === b.vehicleId);
  if (v) v.status = "Available";

  alert("Booking cancelled.");
  displayBookings();
}

// Admin: Display fleet table
function displayAdminTable() {
  let tbody = document.getElementById("adminVehicleTable");
  tbody.innerHTML = "";

  for (let i = 0; i < vehicles.length; i++) {
    let v = vehicles[i];
    tbody.innerHTML += `
      <tr>
        <td>${v.name}</td>
        <td>${v.type}</td>
        <td>₹${v.price}</td>
        <td><span class="status ${v.status}">${v.status}</span></td>
        <td>
          <select onchange="changeStatus(${v.id}, this.value)">
            <option value="Available" ${v.status === "Available" ? "selected" : ""}>Available</option>
            <option value="Rented" ${v.status === "Rented" ? "selected" : ""}>Rented</option>
            <option value="Maintenance" ${v.status === "Maintenance" ? "selected" : ""}>Maintenance</option>
          </select>
        </td>
      </tr>
    `;
  }
}

// Admin: Add new vehicle
function addNewVehicle(event) {
  event.preventDefault();

  let newVehicle = {
    id: vehicles.length + 1,
    name: document.getElementById("newName").value,
    type: document.getElementById("newType").value,
    price: Number(document.getElementById("newPrice").value),
    fuel: document.getElementById("newFuel").value,
    status: "Available"
  };

  vehicles.push(newVehicle);
  event.target.reset();
  alert("Vehicle added!");
  displayAdminTable();
}

// Admin: Update availability / maintenance status
function changeStatus(vehicleId, newStatus) {
  let v = vehicles.find(item => item.id === vehicleId);
  if (v) {
    v.status = newStatus;
    displayAdminTable();
  }
}

// Load vehicles when page opens
displayVehicles();