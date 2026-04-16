let notes = JSON.parse(localStorage.getItem("notes")) || [];
let editIndex = -1;
let selectedNoteIndex = -1;

const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const categoryInput = document.getElementById("category");
const searchInput = document.getElementById("search");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const previewPanel = document.getElementById("previewPanel");
const previewContent = document.getElementById("previewContent");
const noteCount = document.getElementById("noteCount");
const sortOrder = document.getElementById("sortOrder");

normalizeNotes();

function parseDateOrTimestamp(value) {
  if (typeof value === "number") return value;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

function normalizeNotes() {
  notes = notes.map((note) => ({
    title: note.title || "",
    content: note.content || "",
    category: note.category || "Work",
    createdAt:
      typeof note.createdAt === "number"
        ? note.createdAt
        : parseDateOrTimestamp(note.createdAt || note.updatedAt),
    updatedAt:
      typeof note.updatedAt === "number"
        ? note.updatedAt
        : parseDateOrTimestamp(note.updatedAt || note.createdAt),
  }));
}

function displayNotes(filter = "") {
  const notesDiv = document.getElementById("notes");
  notesDiv.innerHTML = "";

  const visibleNotes = [];
  notes.forEach((note, index) => {
    const matches =
      note.title.toLowerCase().includes(filter.toLowerCase()) ||
      note.content.toLowerCase().includes(filter.toLowerCase()) ||
      note.category.toLowerCase().includes(filter.toLowerCase());

    if (matches) {
      visibleNotes.push({ note, index });
    }
  });

  if (noteCount) {
    noteCount.textContent = filter
      ? `${visibleNotes.length} / ${notes.length} notes`
      : `${notes.length} notes`;
  }

  if (visibleNotes.length === 0) {
    notesDiv.innerHTML = '<p class="empty">No notes found.</p>';
    updatePreview();
    return;
  }

  const sortedNotes = visibleNotes.sort((a, b) => {
    if (sortOrder && sortOrder.value === "oldest") {
      return a.note.updatedAt - b.note.updatedAt;
    }
    return b.note.updatedAt - a.note.updatedAt;
  });

  sortedNotes.forEach(({ note, index }) => {
    const div = document.createElement("div");
    div.className = "note" + (index === selectedNoteIndex ? " selected" : "");
    div.onclick = () => selectNote(index);

    div.innerHTML = `
      <h3>${note.title}</h3>
      <p>${note.content}</p>
      <small>${note.category}</small>
      <div class="actions">
        <button onclick="event.stopPropagation(); editNote(${index})">Edit</button>
        <button class="delete" onclick="event.stopPropagation(); deleteNote(${index})">Delete</button>
      </div>
    `;

    notesDiv.appendChild(div);
  });

  updatePreview();
}

function addNote() {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  const category = categoryInput.value;

  if (!title || !content) {
    alert("Please fill all fields");
    return;
  }

  const timestamp = Date.now();
  const note = {
    title,
    content,
    category,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  if (editIndex === -1) {
    notes.push(note);
  } else {
    notes[editIndex] = {
      ...notes[editIndex],
      title,
      content,
      category,
      updatedAt: timestamp,
    };
    editIndex = -1;
  }

  localStorage.setItem("notes", JSON.stringify(notes));
  resetForm();
  displayNotes(searchInput.value);
}

function editNote(index) {
  const note = notes[index];
  titleInput.value = note.title;
  contentInput.value = note.content;
  categoryInput.value = note.category;

  editIndex = index;
  selectedNoteIndex = index;
  saveBtn.textContent = "Update Note";
  cancelBtn.classList.remove("hidden");
  updatePreview();
}

function deleteNote(index) {
  const confirmed = confirm("Are you sure you want to delete this note?");
  if (!confirmed) {
    return;
  }

  notes.splice(index, 1);
  localStorage.setItem("notes", JSON.stringify(notes));

  if (selectedNoteIndex === index) {
    selectedNoteIndex = -1;
  } else if (selectedNoteIndex > index) {
    selectedNoteIndex -= 1;
  }

  displayNotes(searchInput.value);
}

function selectNote(index) {
  selectedNoteIndex = index;
  displayNotes(searchInput.value);
}

function updatePreview() {
  if (selectedNoteIndex < 0 || !notes[selectedNoteIndex]) {
    previewPanel.classList.add("hidden");
    previewContent.innerHTML = "";
    return;
  }

  const note = notes[selectedNoteIndex];
  previewPanel.classList.remove("hidden");
  previewContent.innerHTML = `
    <h3>${note.title}</h3>
    <p>${note.content}</p>
    <div class="meta">Category: ${note.category}</div>
    <div class="meta">Last updated: ${new Date(note.updatedAt).toLocaleString()}</div>
  `;
}

function cancelEdit() {
  resetForm();
  displayNotes(searchInput.value);
}

function resetForm() {
  titleInput.value = "";
  contentInput.value = "";
  categoryInput.value = "Work";
  editIndex = -1;
  selectedNoteIndex = -1;
  saveBtn.textContent = "Save Note";
  cancelBtn.classList.add("hidden");
  updatePreview();
}

if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    displayNotes(e.target.value);
  });
}

if (sortOrder) {
  sortOrder.addEventListener("change", () => displayNotes(searchInput.value));
}

resetForm();
displayNotes();