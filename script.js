let notes = JSON.parse(localStorage.getItem("notes")) || [];
let editIndex = -1;
let selectedNoteIndex = -1;

const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const categoryInput = document.getElementById("category");
const searchInput = document.getElementById("search");
const filterCategory = document.getElementById("filterCategory");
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

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function displayNotes(searchFilter = "", categoryFilter = "") {
  const notesDiv = document.getElementById("notes");
  notesDiv.innerHTML = "";

  const visibleNotes = [];
  notes.forEach((note, index) => {
    const searchMatches =
      note.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      note.content.toLowerCase().includes(searchFilter.toLowerCase());

    const categoryMatches = !categoryFilter || note.category === categoryFilter;

    if (searchMatches && categoryMatches) {
      visibleNotes.push({ note, index });
    }
  });

  if (noteCount) {
    if (searchFilter || categoryFilter) {
      noteCount.textContent = `${visibleNotes.length} / ${notes.length} notes`;
    } else {
      noteCount.textContent = `${notes.length} notes`;
    }
  }

  if (visibleNotes.length === 0) {
    notesDiv.innerHTML = '<p class="empty">✨ No notes found. Create one to get started!</p>';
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

    const truncatedContent = note.content.length > 80 
      ? note.content.substring(0, 80) + "..." 
      : note.content;

    div.innerHTML = `
      <h3>${escapeHtml(note.title)}</h3>
      <p>${escapeHtml(truncatedContent)}</p>
      <small>${note.category}</small>
      <div style="margin-top: 10px; color: #9ca3af; font-size: 13px;">⏰ ${formatDate(note.updatedAt)}</div>
      <div class="actions">
        <button onclick="event.stopPropagation(); editNote(${index})">✏️ Edit</button>
        <button class="delete" onclick="event.stopPropagation(); deleteNote(${index})">🗑️ Delete</button>
      </div>
    `;

    notesDiv.appendChild(div);
  });

  updatePreview();
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function addNote() {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  const category = categoryInput.value;

  if (!title || !content) {
    alert("⚠️ Please fill in both title and description!");
    return;
  }

  if (title.length > 100) {
    alert("⚠️ Title must be 100 characters or less!");
    return;
  }

  if (content.length > 5000) {
    alert("⚠️ Content must be 5000 characters or less!");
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
    notes.unshift(note);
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
  displayNotes(searchInput.value, filterCategory.value);
  updateStats();
}

function editNote(index) {
  const note = notes[index];
  titleInput.value = note.title;
  contentInput.value = note.content;
  categoryInput.value = note.category;

  editIndex = index;
  selectedNoteIndex = index;
  saveBtn.textContent = "💾 Update Note";
  cancelBtn.classList.remove("hidden");
  
  // Scroll to form
  document.querySelector(".form-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  titleInput.focus();
  
  updatePreview();
}

function deleteNote(index) {
  const note = notes[index];
  const confirmed = confirm(`Are you sure you want to delete "${note.title}"?`);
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

  displayNotes(searchInput.value, filterCategory.value);
  updateStats();
}

function selectNote(index) {
  selectedNoteIndex = index;
  displayNotes(searchInput.value, filterCategory.value);
}

function updatePreview() {
  if (selectedNoteIndex < 0 || !notes[selectedNoteIndex]) {
    previewPanel.classList.add("hidden");
    previewContent.innerHTML = "";
    return;
  }

  const note = notes[selectedNoteIndex];
  previewPanel.classList.remove("hidden");
  
  const createdDate = new Date(note.createdAt).toLocaleString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
  
  const updatedDate = new Date(note.updatedAt).toLocaleString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  previewContent.innerHTML = `
    <h3>${escapeHtml(note.title)}</h3>
    <p>${escapeHtml(note.content).replace(/\n/g, "<br>")}</p>
    <div class="meta">🏷️ Category: <strong>${note.category}</strong></div>
    <div class="meta">📅 Created: ${createdDate}</div>
    <div class="meta">✏️ Last updated: ${updatedDate}</div>
  `;
}

function cancelEdit() {
  resetForm();
  displayNotes(searchInput.value, filterCategory.value);
}

function resetForm() {
  titleInput.value = "";
  contentInput.value = "";
  categoryInput.value = "Work";
  editIndex = -1;
  selectedNoteIndex = -1;
  saveBtn.textContent = "💾 Save Note";
  cancelBtn.classList.add("hidden");
  updatePreview();
}

// Event listeners
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    displayNotes(e.target.value, filterCategory.value);
  });
}

if (filterCategory) {
  filterCategory.addEventListener("change", (e) => {
    displayNotes(searchInput.value, e.target.value);
  });
}

if (sortOrder) {
  sortOrder.addEventListener("change", () => displayNotes(searchInput.value, filterCategory.value));
}

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "Enter" && !cancelBtn.classList.contains("hidden")) {
    addNote();
  }
});

// Statistics update
function updateStats() {
  const total = notes.length;
  const work = notes.filter(n => n.category === "Work").length;
  const study = notes.filter(n => n.category === "Study").length;
  const personal = notes.filter(n => n.category === "Personal").length;
  
  document.getElementById("statTotal").textContent = total;
  document.getElementById("statWork").textContent = work;
  document.getElementById("statStudy").textContent = study;
  document.getElementById("statPersonal").textContent = personal;
}

// Export notes as JSON
function exportNotes() {
  if (notes.length === 0) {
    alert("⚠️ No notes to export!");
    return;
  }
  
  const dataStr = JSON.stringify(notes, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `notes-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  alert("✅ Notes exported successfully!");
}

// Import notes from JSON
function importNotes(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const importedNotes = JSON.parse(e.target.result);
      
      if (!Array.isArray(importedNotes)) {
        alert("❌ Invalid file format!");
        return;
      }
      
      const confirmImport = confirm(`📋 Found ${importedNotes.length} notes. Merge with existing notes? Click Cancel to replace.`);
      
      if (confirmImport) {
        notes = [...notes, ...importedNotes];
      } else {
        notes = importedNotes;
      }
      
      normalizeNotes();
      localStorage.setItem("notes", JSON.stringify(notes));
      displayNotes(searchInput.value, filterCategory.value);
      updateStats();
      alert(`✅ ${importedNotes.length} notes imported successfully!`);
    } catch (error) {
      alert("❌ Error reading file!");
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// Load sample notes
function loadSampleNotes() {
  const sampleNotes = [
    {
      title: "JavaScript Tips & Tricks",
      content: "1. Use const by default, let if you need to reassign, avoid var\\n2. Arrow functions preserve 'this' context\\n3. Destructuring simplifies object access\\n4. Template literals for clean string formatting\\n5. Async/await simplifies promise handling",
      category: "Study",
      createdAt: Date.now() - 86400000 * 5,
      updatedAt: Date.now() - 86400000 * 5
    },
    {
      title: "Project Deadline - Q2 Launch",
      content: "Key milestones:\\n✓ Design phase: Complete\\n⧖ Development: In progress (70%)\\n⧗ Testing: Scheduled for next week\\n⧗ Deployment: Final week of month\\n\\nTeam lead: John Smith\\nStatus: On track",
      category: "Work",
      createdAt: Date.now() - 86400000 * 3,
      updatedAt: Date.now() - 86400000 * 1
    },
    {
      title: "Weekend Plans",
      content: "Saturday:\\n- Morning: Grocery shopping at 9 AM\\n- Afternoon: Meet friends at cafe\\n- Evening: Movie night\\n\\nSunday:\\n- Gym session\\n- Cook meal prep for week\\n- Rest and relaxation",
      category: "Personal",
      createdAt: Date.now() - 86400000 * 2,
      updatedAt: Date.now() - 86400000 * 2
    },
    {
      title: "React Hooks Tutorial",
      content: "useState: Manage component state\\nuseEffect: Handle side effects\\nuseContext: Access context without prop drilling\\nuseReducer: Complex state management\\nuseCallback: Memoize functions\\nuseMemo: Memoize values\\n\\nBest practice: Custom hooks for reusable logic",
      category: "Study",
      createdAt: Date.now() - 86400000 * 4,
      updatedAt: Date.now() - 86400000 * 4
    },
    {
      title: "Client Meeting Notes",
      content: "Date: April 16, 2026\\nParticipants: Client team + Dev team\\n\\nDiscussed:\\n- New feature request for dashboard\\n- Timeline: 3 weeks\\n- Budget approved: $50,000\\n- Next meeting: April 23\\n\\nAction items:\\n☐ Prepare technical proposal\\n☐ Set up development environment\\n☐ Create project timeline",
      category: "Work",
      createdAt: Date.now() - 86400000 * 1,
      updatedAt: Date.now() - 86400000 * 1
    },
    {
      title: "Fitness Goals 2026",
      content: "Short term (3 months):\\n- Run 5K without stopping\\n- Do 20 push-ups\\n- Lose 5 kg\\n\\nLong term (12 months):\\n- Complete a marathon\\n- Build lean muscle\\n- Maintain consistency\\n\\nCurrent progress: Week 2 of gym routine",
      category: "Personal",
      createdAt: Date.now() - 86400000 * 6,
      updatedAt: Date.now() - 86400000 * 6
    }
  ];
  
  const confirmAdd = confirm(`⭐ Add ${sampleNotes.length} sample notes? This will not delete your existing notes.`);
  if (!confirmAdd) return;
  
  notes = [...notes, ...sampleNotes];
  localStorage.setItem("notes", JSON.stringify(notes));
  displayNotes(searchInput.value, filterCategory.value);
  updateStats();
  alert(`✅ ${sampleNotes.length} sample notes added successfully!`);
}

resetForm();
displayNotes();
updateStats();