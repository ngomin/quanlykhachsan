/* ================== KHAI BÁO DỮ LIỆU ================== */

let rooms = JSON.parse(localStorage.getItem("rooms")) || [];
let customers = JSON.parse(localStorage.getItem("customers")) || [];
let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

/* ===== GIÁ PHÒNG MẶC ĐỊNH ===== */

const defaultPrices = {
    "Standard": 500000,
    "Deluxe": 1000000,
    "VIP": 2000000
};

function saveData() {
    localStorage.setItem("rooms", JSON.stringify(rooms));
    localStorage.setItem("customers", JSON.stringify(customers));
    localStorage.setItem("bookings", JSON.stringify(bookings));
}

/* ================= ROOMS ================= */

function autoSetRoomPrice() {

    let type = document.getElementById("roomType")?.value;
    let priceInput = document.getElementById("roomPrice");

    if (!type || !priceInput) return;

    priceInput.value = defaultPrices[type] || "";
}

function addRoom() {

    let code = document.getElementById("roomCode").value;
    let type = document.getElementById("roomType").value;
    let status = document.getElementById("roomStatus").value;
    let price = document.getElementById("roomPrice").value;

    if (!code || !type) {
        alert("Nhập đầy đủ thông tin!");
        return;
    }

    // Không cho trùng mã phòng
    if (rooms.some(r => r.code === code)) {
        alert("Mã phòng đã tồn tại!");
        return;
    }

    rooms.push({
        code,
        type,
        status,
        price: Number(price)
    });

    saveData();
    renderRooms();
}

function deleteRoom(index) {
    rooms.splice(index, 1);
    saveData();
    renderRooms();
}

function renderRooms() {

    let table = document.getElementById("roomTable");
    if (!table) return;

    table.innerHTML = "";

    rooms.forEach((room, index) => {

        table.innerHTML += `
        <tr>
            <td>${room.code}</td>
            <td>${room.type}</td>
            <td>${room.status}</td>
            <td>${room.price.toLocaleString()}đ</td>
            <td>
                <button onclick="deleteRoom(${index})">Xóa</button>
            </td>
        </tr>
        `;
    });
}

/* ================= CUSTOMERS ================= */

function addCustomer() {

    let name = document.getElementById("cusName").value;
    let phone = document.getElementById("cusPhone").value;
    let email = document.getElementById("cusEmail").value;

    if (!name) {
        alert("Nhập tên khách!");
        return;
    }

    customers.push({ name, phone, email });

    saveData();
    renderCustomers();
}

function deleteCustomer(index) {

    if (confirm("Bạn có chắc muốn xóa khách hàng này?")) {
        customers.splice(index, 1);
        saveData();
        renderCustomers();
    }
}

function renderCustomers() {

    let table = document.getElementById("customerTable");
    if (!table) return;

    table.innerHTML = "";

    customers.forEach((c, index) => {

        table.innerHTML += `
        <tr>
            <td>${c.name}</td>
            <td>${c.phone}</td>
            <td>${c.email}</td>
            <td>
                <button onclick="deleteCustomer(${index})">Xóa</button>
            </td>
        </tr>
        `;
    });
}

/* ================= BOOKING ================= */

function addBooking() {

    let name = document.getElementById("bookingName").value;
    let checkin = document.getElementById("checkinDate").value;
    let checkout = document.getElementById("checkoutDate").value;
    let room = document.getElementById("bookingRoom").value;

    if (!name || !room) {
        alert("Nhập đầy đủ thông tin!");
        return;
    }

    bookings.push({
        name,
        checkin,
        checkout,
        room,
        status: "Booked"
    });

    saveData();
    alert("Đặt phòng thành công!");
}

/* ================= CHECK IN OUT ================= */

function renderCheckin() {

    let table = document.getElementById("checkinTable");
    if (!table) return;

    table.innerHTML = "";

    bookings.forEach((b, index) => {

        table.innerHTML += `
        <tr>
            <td>${b.name}</td>
            <td>${b.room}</td>
            <td>${b.checkin}</td>
            <td>${b.status}</td>
            <td>
                <button onclick="checkIn(${index})">Check-in</button>
                <button onclick="checkOut(${index})">Check-out</button>
            </td>
        </tr>
        `;
    });
}

function checkIn(index) {
    bookings[index].status = "Checked-in";
    saveData();
    renderCheckin();
}

function checkOut(index) {
    bookings[index].status = "Completed";
    saveData();
    renderCheckin();
    window.location.href = "invoice.html";
}

/* ================= HÓA ĐƠN ================= */

function loadInvoiceRooms() {

    let select = document.getElementById("invoiceRoom");
    if (!select) return;

    select.innerHTML = `<option value="">-- Chọn phòng --</option>`;

    rooms.forEach(room => {
        select.innerHTML += `
            <option value="${room.code}">
                ${room.code} - ${room.type}
            </option>
        `;
    });
}

function updateRoomPrice() {

    let roomCode = document.getElementById("invoiceRoom").value;
    let priceInput = document.getElementById("price");

    if (!roomCode) {
        priceInput.value = "";
        return;
    }

    let room = rooms.find(r => r.code === roomCode);
    if (!room) return;

    priceInput.value = room.price;
}

function calculateInvoice() {

    let nights = Number(document.getElementById("nights").value);
    let price = Number(document.getElementById("price").value);
    let service = Number(document.getElementById("service").value) || 0;
    let discount = Number(document.getElementById("discount").value) || 0;

    if (nights <= 0) {
        alert("Số đêm phải lớn hơn 0!");
        return;
    }

    if (!price) {
        alert("Vui lòng chọn phòng!");
        return;
    }

    let totalRoom = nights * price;

    let tax = (totalRoom + service) * 0.1; // VAT 10%

    let final = totalRoom + service + tax - discount;

    if (final < 0) final = 0;

    document.getElementById("invoiceResult").innerHTML = `
        <tr>
            <td>${totalRoom.toLocaleString()}đ</td>
            <td>${service.toLocaleString()}đ</td>
            <td>${tax.toLocaleString()}đ</td>
            <td>${discount.toLocaleString()}đ</td>
            <td><b>${final.toLocaleString()}đ</b></td>
        </tr>
    `;
}

/* ================= DASHBOARD ================= */

function renderDashboard() {

    if (!document.getElementById("totalRooms")) return;

    document.getElementById("totalRooms").innerText = rooms.length;
    document.getElementById("totalBookings").innerText = bookings.length;

    let totalCustomers = document.getElementById("totalCustomers");
    if (totalCustomers) {
        totalCustomers.innerText = customers.length;
    }
}

/* ================= AUTO LOAD ================= */

renderRooms();
renderCustomers();
renderCheckin();
renderDashboard();

if (document.getElementById("invoiceRoom")) {
    loadInvoiceRooms();
}