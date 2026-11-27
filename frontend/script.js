// ==========================================
// 1.KATEGORI
// ==========================================


// ==========================================
// 4. SIDEBAR RESPONSIVE
// ==========================================

function setupSidebar() {

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    if (!menuToggle || !sidebar || !sidebarOverlay) {
        return;
    }

    function toggleSidebar() {

        sidebar.classList.toggle("-translate-x-full");
        sidebarOverlay.classList.toggle("hidden");

    }

    menuToggle.addEventListener("click", toggleSidebar);
    sidebarOverlay.addEventListener("click", toggleSidebar);

}


// ==========================================
// 5. MEMUAT DATA PRODUK DARI BACKEND
// ==========================================

async function loadalat() {

    const alatList = document.getElementById("alat-list");

    if (!alatList) {
        console.error("Elemen alat-list tidak ditemukan!");
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/api/alat");

        if (!response.ok) {
            throw new Error("Gagal mengambil data alat");
        }

        const result = await response.json();

        console.log("Data alat:", result);

        alatList.innerHTML = "";

        if (Array.isArray(result) && result.length > 0) {

            result.forEach((alat, index) => {

                const row = document.createElement("tr");

                row.className = "hover:bg-gray-50 transition-colors";

                const values = [
                    index + 1,
                    alat.nama_alat,
                    alat.kondisi,
                    alat.stok,
                    alat.lokasi,
                ];

                values.forEach((value, cellIndex) => {

                    const cell = document.createElement("td");

                    cell.className = "py-4 px-4";

                    if (cellIndex === 0 || cellIndex === 2 || cellIndex === 4) {
                        cell.classList.add("text-center");
                    }

                    if (cellIndex === 3) {
                        cell.classList.add("text-right");
                    }

                    cell.textContent = value ?? "-";

                    row.appendChild(cell);

                });

                alatList.appendChild(row);

            });

        } else {

            alatList.innerHTML = `
                <tr>
                    <td colspan="5" class="py-6 text-center text-gray-500">
                        Belum ada data alat.
                    </td>
                </tr>
            `;

        }

    } catch (error) {

        console.error("Gagal memuat produk:", error);

        alatList.innerHTML = `
            <tr>
                <td colspan="5" class="py-6 text-center text-red-500">
                    Gagal memuat data produk. Periksa koneksi backend.
                </td>
            </tr>
        `;

    }

}


// ==========================================
// 6. MEMUAT KATEGORI DARI BACKEND
// ==========================================

async function loadCategories() {

    const kategoriSelect = document.getElementById("id_kategori");

    if (!kategoriSelect) {
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/api/kategori");

        if (!response.ok) {
            throw new Error("Gagal mengambil kategori");
        }

        const result = await response.json();

        kategoriSelect.innerHTML = `
            <option value="">-- Pilih Kategori --</option>
        `;

        result.forEach(kategori => {

            const option = document.createElement("option");

            option.value = kategori.id_kategori;
            option.textContent = kategori.nama_kategori;

            kategoriSelect.appendChild(option);

        });

    } catch (error) {

        console.error("Gagal memuat kategori:", error);

        kategoriSelect.innerHTML = `
            <option value="">Gagal memuat kategori</option>
        `;

    }

}


// ==========================================
// 7. PENGATURAN MODAL
// ==========================================

function setupModal() {

    const modalTambah = document.getElementById("modalTambah");

    const btnBukaModal = document.getElementById("btnBukaModal");
    const btnTutupModal = document.getElementById("btnTutupModal");
    const btnBatal = document.getElementById("btnBatal");

    const formTambahProduk = document.getElementById("formTambahProduk");

    if (!modalTambah || !formTambahProduk) {
        return;
    }

    function bukaModal() {

        modalTambah.classList.remove("hidden");
        modalTambah.classList.add("flex");

    }

    function tutupModal() {

        modalTambah.classList.add("hidden");
        modalTambah.classList.remove("flex");

        formTambahProduk.reset();

        const messageArea = document.getElementById("message-area");

        if (messageArea) {
            messageArea.textContent = "";
        }

    }

    btnBukaModal?.addEventListener("click", bukaModal);
    btnTutupModal?.addEventListener("click", tutupModal);
    btnBatal?.addEventListener("click", tutupModal);

}


// ==========================================
// 8. MENAMBAHKAN PRODUK KE DATABASE
// ==========================================

function setupalatForm() {

    const formTambahProduk = document.getElementById("formTambahProduk");

    if (!formTambahProduk) {
        return;
    }

    formTambahProduk.addEventListener("submit", async function (event) {

        event.preventDefault();

        const messageArea = document.getElementById("message-area");
        const submitButton = document.getElementById("btnSubmitForm");

        const alatData = {

            nama_alat: document.getElementById("namaAlat").value.trim(),

            kondisi: document.getElementById("kondisi").value.trim(),

            stok: Number(document.getElementById("stok").value),

            lokasi: Number(document.getElementById("lokasi").value),

            id_kategori: Number(document.getElementById("id_kategori").value)

        };


        // VALIDASI KATEGORI
        if (!alatData.id_kategori) {

            messageArea.textContent = "Silakan pilih kategori terlebih dahulu.";
            messageArea.className = "text-sm text-red-600";

            return;

        }


        // VALIDASI INPUT
        if (
            !alatData.nama_alat ||
            !alatData.kondisi ||
            alatData.stok < 0 ||
            alatData.lokasi
        ) {

            messageArea.textContent = "Periksa kembali data alat.";
            messageArea.className = "text-sm text-red-600";

            return;

        }


        submitButton.disabled = true;
        submitButton.textContent = "Menyimpan...";


        try {

            const response = await fetch("http://localhost:3000/api/alat", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(alatData)

            });


            const result = await response.json();


            if (!response.ok) {

                throw new Error(result.message || "Gagal menambahkan alat");

            }
            showResponseMessage(result.message || "Produk berhasil ditambahkan!");
            messageArea.textContent = "Produk berhasil ditambahkan!";

            messageArea.className = "text-sm text-green-600";


            // MENGOSONGKAN FORM
            formTambahProduk.reset();


            // MEMPERBARUI TABEL
            await loadalat();


            // MENUTUP MODAL
            setTimeout(() => {

                document.getElementById("modalTambah").classList.add("hidden");

                document.getElementById("modalTambah").classList.remove("flex");

                messageArea.textContent = "";

            }, 1000);


        } catch (error) {

            console.error("Gagal menambahkan produk:", error);

            messageArea.textContent = error.message;

            messageArea.className = "text-sm text-red-600";


        } finally {

            submitButton.disabled = false;

            submitButton.textContent = "Simpan Produk";

        }

    });

}


// ==========================================
// 9. MENJALANKAN SEMUA FUNGSI
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    setupSidebar();

    setupModal();

    setupalatForm();

    loadalat();

    loadCategories();

});

function showResponseMessage(message) {
    const response = document.getElementById("responseMessage");

    response.textContent = message;
    response.className = "mb-4 p-3 rounded-lg bg-green-100 text-green-700";
}

// ==========================================
// 4. SIDEBAR RESPONSIVE
// ==========================================

function setupSidebar() {

    const menuToggle = document.getElementById("menuToggle");
    const sidebar = document.getElementById("sidebar");
    const sidebarOverlay = document.getElementById("sidebarOverlay");

    if (!menuToggle || !sidebar || !sidebarOverlay) {
        return;
    }

    function toggleSidebar() {

        sidebar.classList.toggle("-translate-x-full");
        sidebarOverlay.classList.toggle("hidden");

    }

    menuToggle.addEventListener("click", toggleSidebar);
    sidebarOverlay.addEventListener("click", toggleSidebar);

}


// ==========================================
// 5. MEMUAT DATA PEMINJAMAN DARI BACKEND
// ==========================================

async function loadpeminjaman() {

    const peminjamanList = document.getElementById("peminjaman-list");

    if (!peminjamanList) {
        console.error("Elemen peminjaman-list tidak ditemukan!");
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/api/peminjaman");

        if (!response.ok) {
            throw new Error("Gagal mengambil data peminjaman");
        }

        const result = await response.json();

        console.log("Data peminjaman:", result);

        peminjamanList.innerHTML = "";

        if (Array.isArray(result) && result.length > 0) {

            result.forEach((peminjaman, index) => {

                const row = document.createElement("tr");

                row.className = "hover:bg-gray-50 transition-colors";

                const values = [
                    index + 1,
                    peminjaman.nama_peminjam,
                    peminjaman.kelas,
                    peminjaman.jumlah,
                    peminjaman.status,
                ];

                values.forEach((value, cellIndex) => {

                    const cell = document.createElement("td");

                    cell.className = "py-4 px-4";

                    if (cellIndex === 0 || cellIndex === 2 || cellIndex === 4) {
                        cell.classList.add("text-center");
                    }

                    if (cellIndex === 3) {
                        cell.classList.add("text-right");
                    }

                    cell.textContent = value ?? "-";

                    row.appendChild(cell);

                });

                peminjamanList.appendChild(row);

            });

        } else {

            peminjamanList.innerHTML = `
                <tr>
                    <td colspan="5" class="py-6 text-center text-gray-500">
                        Belum ada peminjam.
                    </td>
                </tr>
            `;

        }

    } catch (error) {

        console.error("Gagal memuat produk:", error);

        peminjamanList.innerHTML = `
            <tr>
                <td colspan="5" class="py-6 text-center text-red-500">
                    Gagal memuat data peminjam. Periksa koneksi backend.
                </td>
            </tr>
        `;

    }

}




// ==========================================
// 7. PENGATURAN MODAL
// ==========================================

function setupModalP() {

    const modalPeminjaman = document.getElementById("modalPeminjaman");

    const btnBukaModalP = document.getElementById("btnBukaModalP");
    const btnTutupModalP = document.getElementById("btnTutupModalP");
    const btnBatalP = document.getElementById("btnBatalP");

    const formTambahPeminjaman = document.getElementById("formTambahPeminjaman");

    if (!modalPeminjaman || !formTambahPeminjaman) {
        return;
    }

    function bukaModalP() {

        modalPeminjaman.classList.remove("hidden");
        modalPeminjaman.classList.add("flex");

    }

    function tutupModalP() {

        modalPeminjaman.classList.add("hidden");
        modalPeminjaman.classList.remove("flex");

        formTambahPeminjaman.reset();

        const messageArea = document.getElementById("message-area");

        if (messageArea) {
            messageArea.textContent = "";
        }

    }

    btnBukaModalP?.addEventListener("click", bukaModalP);
    btnTutupModalP?.addEventListener("click", tutupModalP);
    btnBatalP?.addEventListener("click", tutupModalP);

}


// ==========================================
// 8. MENAMBAHKAN PEMINJAMAN KE DATABASE
// ==========================================

function setuppeminjamanForm() {

    const formTambahPeminjaman = document.getElementById("formTambahPeminjaman");

    if (!formTambahPeminjaman) {
        return;
    }

    formTambahPeminjaman.addEventListener("submit", async function (event) {

        event.preventDefault();

        const messageArea = document.getElementById("message-area");
        const submitButton = document.getElementById("btnSubmitForm");

        const peminjamanData = {

            nama_peminjam: document.getElementById("namaPeminjam").value.trim(),

            kelas: document.getElementById("kelas").value.trim(),

            jumlah: Number(document.getElementById("jumlah").value),

            status: Number(document.getElementById("status").value),

            id_alat: Number(document.getElementById("id_alat").value)

        };


        // VALIDASI KATEGORI
        if (!peminjamanData.id_alat) {

            messageArea.textContent = "Silakan pilih kategori terlebih dahulu.";
            messageArea.className = "text-sm text-red-600";

            return;

        }


        // VALIDASI INPUT
        if (
            !peminjamanData.nama_peminjam ||
            !peminjamanData.kelas ||
            peminjamanData.jumlah < 0 ||
            peminjamanData.status
        ) {

            messageArea.textContent = "Periksa kembali data peminjaman.";
            messageArea.className = "text-sm text-red-600";

            return;

        }


        submitButton.disabled = true;
        submitButton.textContent = "Menyimpan...";


        try {

            const response = await fetch("http://localhost:3000/api/peminjaman", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(peminjamanData)

            });


            const result = await response.json();


            if (!response.ok) {

                throw new Error(result.message || "Gagal menambahkan data peminjaman");

            }
            showResponseMessage(result.message || "Peminjam berhasil ditambahkan!");
            messageArea.textContent = "Peminjaman berhasil ditambahkan!";

            messageArea.className = "text-sm text-green-600";


            // MENGOSONGKAN FORM
            formTambahPeminjaman.reset();


            // MEMPERBARUI TABEL
            await loadpeminjaman();


            // MENUTUP MODAL
            setTimeout(() => {

                document.getElementById("modalPeminjaman").classList.add("hidden");

                document.getElementById("modalPeminjaman").classList.remove("flex");

                messageArea.textContent = "";

            }, 1000);


        } catch (error) {

            console.error("Gagal menambahkan peminjaman:", error);

            messageArea.textContent = error.message;

            messageArea.className = "text-sm text-red-600";


        } finally {

            submitButton.disabled = false;

            submitButton.textContent = "Simpan Produk";

        }

    });

}

// ==========================================
// 9. MENJALANKAN SEMUA FUNGSI
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    setupSidebar();

    setupModalP();

    setuppeminjamanForm();

    loadpeminjaman();

    loadalat();

});

function showResponseMessage(message) {
    const response = document.getElementById("responseMessage");

    response.textContent = message;
    response.className = "mb-4 p-3 rounded-lg bg-green-100 text-green-700";
}