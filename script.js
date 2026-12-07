/* ===== Menu mobile (hamburger) ===== */
const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

menuToggle.addEventListener("click", () => {
  const open = navMenu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", open);
});
// Tutup menu setelah salah satu link diklik
navMenu.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  })
);

/* ===== Navbar: bayangan saat scroll + tombol kembali ke atas ===== */
const toTop = document.getElementById("toTop");
window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 10);
  toTop.classList.toggle("show", window.scrollY > 500);
});
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ===== Penanda menu aktif (scroll spy) ===== */
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".nav-link");
const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((l) =>
          l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id)
        );
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => spy.observe(s));

/* ===== Teks mengetik otomatis ===== */
const roles = [
  "Mahasiswa Teknologi Informasi",
  "UI/UX Designer",
  "Web Developer Pemula",
  "Penyusun Sistem Informasi",
];
const typingEl = document.getElementById("typing");
let roleIndex = 0, charIndex = 0, deleting = false;

function type() {
  const current = roles[roleIndex];
  typingEl.textContent = current.slice(0, charIndex);
  if (!deleting && charIndex < current.length) {
    charIndex++;
    setTimeout(type, 70);
  } else if (!deleting) {
    deleting = true;
    setTimeout(type, 1400);
  } else if (charIndex > 0) {
    charIndex--;
    setTimeout(type, 35);
  } else {
    deleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    setTimeout(type, 300);
  }
}
type();

/* ===== Foto cadangan jika foto.jpeg tidak ditemukan ===== */
const photo = document.getElementById("profilePhoto");
photo.addEventListener("error", () => {
  photo.style.display = "none";
  document.getElementById("photoFallback").style.display = "flex";
});

/* ===== Salin motto ===== */
document.getElementById("copyMotto").addEventListener("click", async () => {
  const info = document.getElementById("copyInfo");
  const text = document.getElementById("motto").textContent.trim();
  try {
    await navigator.clipboard.writeText(text);
    info.textContent = "Motto disalin.";
  } catch (e) {
    info.textContent = "Gagal menyalin. Salin manual dengan menyorot teksnya.";
  }
  setTimeout(() => (info.textContent = ""), 2500);
});

/* ===== Bar keterampilan beranimasi saat terlihat ===== */
const fills = document.querySelectorAll(".fill");
const barObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const fill = entry.target;
      const level = +fill.dataset.level;
      fill.style.width = level + "%";
      // hitung naik angka persen
      const pct = fill.closest(".skill").querySelector(".pct");
      let n = 0;
      const step = setInterval(() => {
        n += 2;
        if (n >= level) { n = level; clearInterval(step); }
        pct.textContent = n + "%";
      }, 20);
      barObserver.unobserve(fill);
    });
  },
  { threshold: 0.6 }
);
fills.forEach((f) => barObserver.observe(f));

/* ===== Filter portofolio ===== */
const filterButtons = document.querySelectorAll(".filter");
const works = document.querySelectorAll(".work");
filterButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const cat = btn.dataset.filter;
    works.forEach((w) => {
      w.hidden = !(cat === "all" || w.dataset.cat === cat);
    });
  })
);

/* ===== Jendela detail portofolio ===== */
const dialog = document.getElementById("workDialog");
const dialogImg = document.getElementById("dialogImg");

/* Penanganan gambar yang tidak ditemukan:
   1) coba cari di folder yang sama dengan index.html (tanpa "images/")
   2) kalau tetap tidak ada, sembunyikan gambarnya supaya tampilan tetap rapi */
function handleImgError(img) {
  const src = img.getAttribute("src") || "";
  if (src.startsWith("images/") && !img.dataset.retry) {
    img.dataset.retry = "1";
    img.src = src.replace("images/", "");
    const link = img.closest("a");
    if (link) link.setAttribute("href", link.getAttribute("href").replace("images/", ""));
    return;
  }
  img.classList.add("missing");
}
document.querySelectorAll(".work-img, .card-img, .cert img").forEach((img) => {
  img.addEventListener("error", () => handleImgError(img));
  // gambar yang sudah gagal dimuat sebelum script ini berjalan
  if (img.complete && img.naturalWidth === 0) handleImgError(img);
});

works.forEach((w) =>
  w.addEventListener("click", () => {
    // Tampilkan gambar di jendela detail (disembunyikan jika file tidak ada)
    dialogImg.hidden = false;
    delete dialogImg.dataset.retry;
    dialogImg.src = w.dataset.img;
    dialogImg.alt = w.dataset.title;
    document.getElementById("dialogTitle").textContent = w.dataset.title;
    document.getElementById("dialogDesc").textContent = w.dataset.desc;
    document.getElementById("dialogTech").textContent = w.dataset.tech;
    dialog.showModal();
  })
);
dialogImg.addEventListener("error", () => {
  const src = dialogImg.getAttribute("src") || "";
  if (src.startsWith("images/") && !dialogImg.dataset.retry) {
    dialogImg.dataset.retry = "1";
    dialogImg.src = src.replace("images/", "");
  } else {
    dialogImg.hidden = true;
  }
});
document.getElementById("dialogClose").addEventListener("click", () => dialog.close());
// Klik di luar kotak dialog untuk menutup
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});

/* ===== Formulir kontak: validasi lalu kirim lewat WhatsApp ===== */
const form = document.getElementById("contactForm");
const fields = ["name", "email", "message"];
const rules = {
  name: (v) => (v.length >= 2 ? "" : "Nama minimal 2 karakter."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Masukkan alamat email yang valid."),
  message: (v) => (v.length >= 10 ? "" : "Pesan minimal 10 karakter."),
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  let valid = true;
  fields.forEach((id) => {
    const input = document.getElementById(id);
    const msg = rules[id](input.value.trim());
    document.getElementById(id + "Error").textContent = msg;
    input.classList.toggle("invalid", !!msg);
    if (msg) valid = false;
  });
  if (!valid) return;

  const text =
    `Halo Istiqa, saya ${form.name.value.trim()} (${form.email.value.trim()}).\n\n${form.message.value.trim()}`;
  window.open("https://wa.me/6285261234919?text=" + encodeURIComponent(text), "_blank");
  document.getElementById("formInfo").textContent = "WhatsApp dibuka. Tekan kirim di sana untuk mengirim pesan.";
  form.reset();
});

/* ===== Tahun otomatis di footer ===== */
document.getElementById("year").textContent = new Date().getFullYear();
