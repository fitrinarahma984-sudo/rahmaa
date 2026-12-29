const $ = id => document.getElementById(id);

let journals = JSON.parse(localStorage.getItem("bloomJournals") || "[]");
let notes = JSON.parse(localStorage.getItem("bloomNotes") || "[]");
let tasks = JSON.parse(localStorage.getItem("bloomTasks") || "[]");

$("date").textContent = new Date().toLocaleDateString("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric"
});

$("menuBtn").onclick = () => {
  $("nav").classList.toggle("active");
};

document.querySelectorAll("#nav a").forEach(link => {
  link.onclick = () => $("nav").classList.remove("active");
});

function saveData() {
  localStorage.setItem("bloomJournals", JSON.stringify(journals));
  localStorage.setItem("bloomNotes", JSON.stringify(notes));
  localStorage.setItem("bloomTasks", JSON.stringify(tasks));
  render();
}

function createEntry(title, content, buttons) {
  const div = document.createElement("div");
  div.className = "entry";

  const heading = document.createElement("h3");
  heading.textContent = title;
  const paragraph = document.createElement("p");
  paragraph.textContent = content;

  div.append(heading, paragraph, buttons);
  return div;
}

$("saveJournal").onclick = () => {
  const title = $("journalTitle").value.trim();
  const content = $("journalText").value.trim();

  if (!title || !content) {
    alert("Isi judul dan cerita jurnal terlebih dahulu.");
    return;
  }

  journals.unshift({ title, content });
  $("journalTitle").value = "";
  $("journalText").value = "";
  saveData();
};

$("saveNote").onclick = () => {
  const value = $("noteInput").value.trim();
  if (!value) return alert("Tulis catatan terlebih dahulu.");

  notes.unshift(value);
  $("noteInput").value = "";
  saveData();
};

$("addTask").onclick = () => {
  const value = $("taskInput").value.trim();
  if (!value) return alert("Tulis kegiatan terlebih dahulu.");

  tasks.unshift({ text: value, done: false });
  $("taskInput").value = "";
  saveData();
};

function render() {
  $("journalList").replaceChildren();
  $("noteList").replaceChildren();
  $("taskList").replaceChildren();

  journals.forEach((item, index) => {
    const buttons = document.createElement("div");
    const del = document.createElement("button");
    del.textContent = "Hapus";
    del.onclick = () => {
      journals.splice(index, 1);
      saveData();
    };
    buttons.append(del);
    $("journalList").append(createEntry(item.title, item.content, buttons));
  });

  notes.forEach((item, index) => {
    const buttons = document.createElement("div");
    const del = document.createElement("button");
    del.textContent = "Hapus";
    del.onclick = () => {
      notes.splice(index, 1);
      saveData();
    };
    buttons.append(del);
    $("noteList").append(createEntry("Catatan", item, buttons));
  });

  tasks.forEach((item, index) => {
    const buttons = document.createElement("div");
    const done = document.createElement("button");
    const del = document.createElement("button");

    done.textContent = item.done ? "Batalkan" : "Selesai";
    del.textContent = "Hapus";

    done.onclick = () => {
      tasks[index].done = !tasks[index].done;
      saveData();
    };

    del.onclick = () => {
      tasks.splice(index, 1);
      saveData();
    };

    buttons.append(done, del);

    const entry = createEntry("To-do", item.text, buttons);
    if (item.done) entry.classList.add("completed");
    $("taskList").append(entry);
  });

  $("journalCount").textContent = journals.length;
  $("noteCount").textContent = notes.length;
  $("doneCount").textContent = tasks.filter(t => t.done).length;
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(console.error);
  });
}

render();
