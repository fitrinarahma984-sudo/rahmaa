
const $ = id => document.getElementById(id);

const getData = (key, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem("bloom_" + key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const putData = (key, value) => {
  localStorage.setItem("bloom_" + key, JSON.stringify(value));
};

let wishes = getData("wishes");
let speeches = getData("speeches");
let words = getData("words");
let books = getData("books");
let menus = getData("menus");
let care = getData("care", [
  "Skincare pagi",
  "Skincare malam",
  "Scrub sesuai kebutuhan",
  "Masker sesuai kebutuhan",
  "Keramas"
]);
let achievements = getData("achievements");
let events = getData("events");
let health = getData("health", {});
let careDone = getData("careDone", {});

function openPage(id) {
  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("active", p.id === id);
  });

  document.querySelectorAll(".bottom-nav button").forEach(b => {
    b.classList.toggle("active", b.dataset.page === id);
  });

  render();
  window.scrollTo(0, 0);
}

function addWish() {
  const value = $("wishInput").value.trim();
  if (!value) return alert("Tulis wishlist dahulu ya!");

  wishes.push({
    id: Date.now(),
    text: value,
    date: today(),
    done: false
  });

  putData("wishes", wishes);
  $("wishInput").value = "";
  render();
}

function addSpeech() {
  const topic = $("speechTopic").value.trim();
  if (!topic) return alert("Isi topik latihan dahulu!");

  speeches.push({
    topic,
    note: $("speechNote").value,
    date: today()
  });

  putData("speeches", speeches);
  $("speechTopic").value = "";
  $("speechNote").value = "";
  render();
}

function addWord() {
  const word = $("wordInput").value.trim();
  const meaning = $("meaningInput").value.trim();

  if (!word || !meaning) return alert("Lengkapi kosakata dan artinya!");

  words.push({
    word,
    meaning,
    example: $("exampleInput").value
  });

  putData("words", words);
  $("wordInput").value = "";
  $("meaningInput").value = "";
  $("exampleInput").value = "";
  render();
}

function addBook() {
  const title = $("bookInput").value.trim();
  if (!title) return alert("Masukkan judul buku!");

  books.push({
    title,
    author: $("authorInput").value,
    pages: $("pagesInput").value,
    status: $("bookStatus").value
  });

  putData("books", books);
  $("bookInput").value = "";
  $("authorInput").value = "";
  $("pagesInput").value = "";
  render();
}

function addMenu() {
  const name = $("menuInput").value.trim();
  if (!name) return alert("Masukkan nama menu!");

  menus.push({
    name,
    type: $("mealType").value,
    note: $("menuNote").value
  });

  putData("menus", menus);
  $("menuInput").value = "";
  $("menuNote").value = "";
  render();
}

function addCare() {
  const value = $("careInput").value.trim();
  if (!value) return;

  care.push(value);
  putData("care", care);
  $("careInput").value = "";
  render();
}

function addAchievement() {
  const value = $("achievementInput").value.trim();
  if (!value) return;

  achievements.push({
    text: value,
    date: today()
  });

  putData("achievements", achievements);
  $("achievementInput").value = "";
  render();
}

function addEvent() {
  const date = $("eventDate").value;
  const name = $("eventInput").value.trim();

  if (!date || !name) return alert("Lengkapi tanggal dan agenda!");

  events.push({ date, name });
  putData("events", events);
  $("eventInput").value = "";
  render();
}

function today() {
  const d = new Date();
  return d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");
}

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function removeItem(key, index) {
  const lists = {
    wishes, speeches, words, books, menus, care,
    achievements, events
  };

  lists[key].splice(index, 1);
  putData(key, lists[key]);
  render();
}

function toggleWish(index, checked) {
  wishes[index].done = checked;
  putData("wishes", wishes);
  render();
}

function toggleWishById(id, checked) {
  const item = wishes.find(w => w.id === id);
  if (!item) return;
  item.done = checked;
  putData("wishes", wishes);
  render();
}

function toggleCare(index, checked) {
  careDone[today() + "_" + index] = checked;
  putData("careDone", careDone);
  render();
}

function toggleHealth(index, checked) {
  health[today() + "_" + index] = checked;
  putData("health", health);
}

function makeList(items, key, format) {
  if (!items.length) {
    return "<p class='subtitle'>Belum ada catatan ♡</p>";
  }

  return items.map((item, index) => `
    <div class="entry">
      <div>${format(item)}</div>
      <button onclick="removeItem('${key}',${index})">Hapus</button>
    </div>
  `).join("");
}

function render() {
  $("wishList").innerHTML = wishes.map((w, i) => `
    <div class="entry">
      <label>
        <input type="checkbox" style="display:inline;width:auto"
          ${w.done ? "checked" : ""}
          onchange="toggleWish(${i},this.checked)">
        ${safe(w.text)}
        <small>${safe(w.date)}</small>
      </label>
      <button onclick="removeItem('wishes',${i})">Hapus</button>
    </div>
  `).join("") || "<p>Belum ada wishlist ♡</p>";

  $("speechList").innerHTML = makeList(speeches, "speeches",
    x => `🎤 ${safe(x.topic)}<small>${safe(x.note)}</small>`);

  $("wordList").innerHTML = makeList(words, "words",
    x => `📖 <b>${safe(x.word)}</b> — ${safe(x.meaning)}<small>${safe(x.example)}</small>`);

  $("bookList").innerHTML = makeList(books, "books",
    x => `📚 ${safe(x.title)}<small>${safe(x.author)} · ${safe(x.pages)} halaman · ${safe(x.status)}</small>`);

  $("menuList").innerHTML = makeList(menus, "menus",
    x => `🍎 ${safe(x.type)}: ${safe(x.name)}<small>${safe(x.note)}</small>`);

  $("achievementList").innerHTML = makeList(achievements, "achievements",
    x => `🏆 ${safe(x.text)}<small>${safe(x.date)}</small>`);

  $("selfcareChecks").innerHTML = care.map((item, i) => `
    <label class="check">
      <input type="checkbox"
        ${careDone[today() + "_" + i] ? "checked" : ""}
        onchange="toggleCare(${i},this.checked)">
      ${safe(item)}
    </label>
  `).join("");

  const habits = [
    "Makan teratur dan beragam",
    "Minum air sesuai kebutuhan",
    "Aktivitas fisik menyenangkan",
    "Istirahat cukup"
  ];

  $("healthyChecks").innerHTML = habits.map((item, i) => `
    <label class="check">
      <input type="checkbox"
        ${health[today() + "_" + i] ? "checked" : ""}
        onchange="toggleHealth(${i},this.checked)">
      ${item}
    </label>
  `).join("");

  $("homeReminder").innerHTML = wishes
    .filter(w => w.date === today())
    .slice(0, 5)
    .map(w => `
      <label class="check">
        <input type="checkbox" ${w.done ? "checked" : ""}
          onchange="toggleWishById(${w.id},this.checked)">
        ${safe(w.text)}
      </label>
    `).join("") || "<p>Tambahkan wishlist harianmu ♡</p>";

  $("totalBooks").textContent = books.length;
  $("finishedBooks").textContent =
    books.filter(b => b.status === "Selesai").length;

  updateProgress();
  renderCalendar();
}

function updateProgress() {
  const completed = wishes.filter(w => w.done).length;
  const total = wishes.length + speeches.length +
    words.length + books.filter(b => b.status === "Selesai").length +
    achievements.length;

  const percent = total ? Math.round(completed / total * 100) : 0;

  $("progressBar").style.width = percent + "%";
  $("progressPercent").textContent = percent + "%";

  $("statWish").textContent = completed;
  $("statSpeech").textContent = speeches.length;
  $("statWord").textContent = words.length;
  $("statBook").textContent =
    books.filter(b => b.status === "Selesai").length;

  const months = [
    "Januari","Februari","Maret","April","Mei","Juni",
    "Juli","Agustus","September","Oktober","November","Desember"
  ];

  const messages = [
    "Awal perjalanan baru. Mulai dari langkah kecil. ♡",
    "Terus bangun kebiasaan baik.",
    "Kamu sedang belajar menjadi lebih berani.",
    "Jangan lupa menghargai prosesmu.",
    "Setiap usaha punya arti.",
    "Setengah tahun perjalananmu sudah terlewati!",
    "Terus kembangkan kemampuanmu.",
    "Semakin dekat dengan targetmu.",
    "Persiapkan dirimu dengan percaya diri.",
    "Kamu sudah sejauh ini. Apresiasi dirimu! ♡",
    "Terus bertumbuh setelah mencapai target.",
    "Rayakan semua perjalanan baikmu tahun ini!"
  ];

  $("monthlyProgress").innerHTML = months.map((name, i) => `
    <div class="month-item ${i === 9 ? "special" : ""}">
      <b>${i + 1}. ${name} 2027 ${i === 9 ? "👑" : ""}</b>
      <small>${messages[i]}</small>
    </div>
  `).join("");
}

function changeMotivation() {
  const quotes = [
    "Kamu lebih kuat daripada rasa takutmu. Terus berusaha! ♡",
    "Satu langkah kecil hari ini tetap berarti. ✨",
    "Tidak harus sempurna untuk terus berkembang.",
    "Percayalah pada proses yang sedang kamu jalani.",
    "Jangan berhenti belajar menjadi lebih baik. 🌷"
  ];

  $("motivationText").textContent =
    quotes[Math.floor(Math.random() * quotes.length)];
}

let currentMonth = 0;

function renderCalendar() {
  const names = [
    "Januari","Februari","Maret","April","Mei","Juni",
    "Juli","Agustus","September","Oktober","November","Desember"
  ];

  const year = 2027;
  const first = new Date(year, currentMonth, 1).getDay();
  const totalDays = new Date(year, currentMonth + 1, 0).getDate();

  $("calendarMonth").textContent = names[currentMonth] + " " + year;

  let html = ["Min","Sen","Sel","Rab","Kam","Jum","Sab"]
    .map(day => `<b>${day}</b>`).join("");

  for (let i = 0; i < first; i++) html += "<span></span>";

  for (let day = 1; day <= totalDays; day++) {
    const date = `${year}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const hasEvent = events.some(e => e.date === date);

    html += `<span onclick="selectDate('${date}')"
      class="${hasEvent ? "today" : ""}">${day}${hasEvent ? " ♡" : ""}</span>`;
  }

  $("calendarGrid").innerHTML = html;

  $("eventList").innerHTML = makeList(events, "events",
    x => `🗓️ ${safe(x.name)}<small>${safe(x.date)}</small>`);
}

function selectDate(date) {
  $("eventDate").value = date;
}

function moveMonth(amount) {
  currentMonth = Math.max(0, Math.min(11, currentMonth + amount));
  renderCalendar();
}

function saveCareJournal() {
  putData("careJournal", $("careJournal").value);
  alert("Catatan tersimpan ♡");
}

function saveProfile() {
  putData("profile", {
    name: $("profileName").value,
    goal: $("profileGoal").value
  });
  alert("Profil tersimpan ♡");
}

function saveReflection() {
  putData("reflection", $("reflection").value);
  alert("Refleksi tersimpan ♡");
}

function saveReminder() {
  putData("reminderTime", $("reminderTime").value);
  alert("Jam pengingat tersimpan ♡");
}

async function enableNotification() {
  if (!("Notification" in window)) {
    alert("Browser belum mendukung notifikasi.");
    return;
  }

  const result = await Notification.requestPermission();

  $("notificationStatus").textContent =
    result === "granted"
      ? "Notifikasi berhasil diizinkan ♡"
      : "Izin notifikasi belum diberikan.";
}

function backupData() {
  const data = {
    wishes, speeches, words, books, menus,
    care, achievements, events, health, careDone
  };

  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    {type: "application/json"}
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Bloom-Jurnal-Backup.json";
  a.click();
  URL.revokeObjectURL(url);
}

function loadProfile() {
  const profile = getData("profile", {});
  $("profileName").value = profile.name || "";
  $("profileGoal").value = profile.goal || "";
  $("careJournal").value = getData("careJournal", "");
  $("reflection").value = getData("reflection", "");
  $("reminderTime").value = getData("reminderTime", "19:00");

  $("greeting").textContent =
    "Hello, " + (profile.name || "Bestie") + "! ♡";
}

function checkReminder() {
  if (!("Notification" in window) ||
      Notification.permission !== "granted") return;

  const time = getData("reminderTime", "19:00");
  const now = new Date().toTimeString().slice(0, 5);
  const key = "bloom_notified_" + today();

  if (now === time && !localStorage.getItem(key)) {
    new Notification("Bloom Jurnal 🌷", {
      body: "Jangan lupa wishlist dan langkah baikmu hari ini! ♡"
    });
    localStorage.setItem(key, "yes");
  }
}

loadProfile();
render();

setInterval(checkReminder, 30000);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}

// Hubungkan fungsi dengan tombol HTML
Object.assign(window, {
  openPage, addWish, addSpeech, addWord, addBook,
  addMenu, addCare, addAchievement, addEvent,
  removeItem, toggleWish, toggleWishById,
  toggleCare, toggleHealth, changeMotivation,
  moveMonth, selectDate, saveCareJournal,
  saveProfile, saveReflection, saveReminder,
  enableNotification, backupData
});

window.openPage = openPage;
window.addWish = addWish;
window.addSpeech = addSpeech;
window.addWord = addWord;
window.addBook = addBook;
window.addMenu = addMenu;
window.addCare = addCare;
window.addAchievement = addAchievement;
window.addEvent = addEvent;
window.removeItem = removeItem;
window.toggleWish = toggleWish;
window.toggleWishById = toggleWishById;
window.toggleCare = toggleCare;
window.toggleHealth = toggleHealth;
window.changeMotivation = changeMotivation;
window.moveMonth = moveMonth;
window.selectDate = selectDate;
window.saveCareJournal = saveCareJournal;
window.saveProfile = saveProfile;
window.saveReflection = saveReflection;
window.saveReminder = saveReminder;
window.enableNotification = enableNotification;
window.backupData = backupData;
