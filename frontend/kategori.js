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
// 5. MEMUAT DATA KATEGORI DARI BACKEND
// ==========================================

async function loadkategori() {

    const kategoriList = document.getElementById("kategori-list");

    if (!kategoriList) {
        console.error("Elemen kategori-list tidak ditemukan!");
        return;
    }

    try {

        const response = await fetch("http://localhost:3000/api/kategori_alat");

        if (!response.ok) {
            throw new Error("Gagal mengambil data kategori");
        }

        const result = await response.json();

        console.log("Data kategori:", result);

        kategoriList.innerHTML = "";

        if (Array.isArray(result) && result.length > 0) {

            result.forEach((kategori, index) => {

                const row = document.createElement("tr");

                row.className = "hover:bg-gray-50 transition-colors";

                const values = [
                    index + 1,
                    kategori.nama_kategori,
                    kategori.deskripsi,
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

                kategoriList.appendChild(row);

            });

        } else {

            kategoriList.innerHTML = `
                <tr>
                    <td colspan="5" class="py-6 text-center text-gray-500">
                        Belum ada data kategori.
                    </td>
                </tr>
            `;

        }

    } catch (error) {

        console.error("Gagal memuat produk:", error);

        kategoriList.innerHTML = `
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
// 8. MENAMBAHKAN KATEGORI KE DATABASE
// ==========================================

function setupkategoriForm() {

    const formTambahProduk = document.getElementById("formTambahProduk");

    if (!formTambahProduk) {
        return;
    }

    formTambahProduk.addEventListener("submit", async function (event) {

        event.preventDefault();

        const messageArea = document.getElementById("message-area");
        const submitButton = document.getElementById("btnSubmitForm");

        const kategoriData = {

            nama_kategori: document.getElementById("namaKategori").value.trim(),

            deskripsi: document.getElementById("deskripsi").value.trim()
        };


        // VALIDASI KATEGORI
        if (!kategoriData.id_kategori) {

            messageArea.textContent = "Silakan pilih kategori terlebih dahulu.";
            messageArea.className = "text-sm text-red-600";

            return;

        }


        // VALIDASI INPUT
        if (
            !kategoriData.nama_kategori ||
            !kategoriData.deskripsi 
        ) {

            messageArea.textContent = "Periksa kembali data kategori.";
            messageArea.className = "text-sm text-red-600";

            return;

        }


        submitButton.disabled = true;
        submitButton.textContent = "Menyimpan...";


        try {

            const response = await fetch("http://localhost:3000/api/kategori_alat", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(kategoriData)

            });


            const result = await response.json();


            if (!response.ok) {

                throw new Error(result.message || "Gagal menambahkan kategori");

            }
            showResponseMessage(result.message || "Produk berhasil ditambahkan!");
            messageArea.textContent = "Produk berhasil ditambahkan!";

            messageArea.className = "text-sm text-green-600";


            // MENGOSONGKAN FORM
            formTambahProduk.reset();


            // MEMPERBARUI TABEL
            await loadkategori();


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

    setupkategoriForm();

    loadkategori();

    loadCategories();

});

function showResponseMessage(message) {
    const response = document.getElementById("responseMessage");

    response.textContent = message;
    response.className = "mb-4 p-3 rounded-lg bg-green-100 text-green-700";
}