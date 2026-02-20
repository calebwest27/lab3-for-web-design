// Grab elements
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const messageEl = document.getElementById("message");
const tbody = document.getElementById("studentTbody");

const addStudentForm = document.getElementById("addStudentForm");
const nameInput = document.getElementById("nameInput");
const ageInput = document.getElementById("ageInput");
const courseInput = document.getElementById("courseInput");

// State
let students = [];        // full list
let filteredStudents = []; // what we show

// --------- Helpers ----------
function setMessage(text = "") {
  messageEl.textContent = text;
}

function isNameValid(name) {
  // must not contain digits, and not be empty
  return name.trim().length > 0 && !/\d/.test(name);
}

function isAgeValid(ageStr) {
  // required and must be a number
  const age = Number(ageStr);
  return ageStr.trim().length > 0 && Number.isFinite(age);
}

function renderTable(list) {
  // clear old rows
  tbody.innerHTML = "";

  if (!list || list.length === 0) {
    setMessage("No students found.");
    return;
  }

  setMessage("");

  for (const s of list) {
    const tr = document.createElement("tr");

    const tdId = document.createElement("td");
    tdId.textContent = s.id;

    const tdName = document.createElement("td");
    tdName.textContent = s.name;

    const tdAge = document.createElement("td");
    tdAge.textContent = s.age;

    const tdCourse = document.createElement("td");
    tdCourse.textContent = s.course;

    tr.append(tdId, tdName, tdAge, tdCourse);
    tbody.appendChild(tr);
  }
}

function applySearchAndSort() {
  const query = searchInput.value.trim().toLowerCase();

  // filter by name in real time
  filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(query)
  );

  // sort
  const sortMode = sortSelect.value;
  if (sortMode === "name") {
    filteredStudents.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortMode === "age") {
    filteredStudents.sort((a, b) => Number(a.age) - Number(b.age));
  }

  renderTable(filteredStudents);
}

function getNextId() {
  // find max current id and add 1
  const maxId = students.reduce((max, s) => Math.max(max, Number(s.id)), 0);
  return maxId + 1;
}

function addRowHighlightForNewStudent(newId) {
  // Find the row that matches newId in the current render and highlight it
  const rows = tbody.querySelectorAll("tr");
  for (const row of rows) {
    const firstCell = row.querySelector("td");
    if (firstCell && Number(firstCell.textContent) === Number(newId)) {
      row.classList.add("new-row");
      // remove highlight after a bit (optional but nice)
      setTimeout(() => row.classList.remove("new-row"), 1500);
      break;
    }
  }
}

// --------- Load JSON on page load ----------
async function loadStudents() {
  try {
    const res = await fetch("students.json");
    if (!res.ok) throw new Error(`Failed to load students.json (${res.status})`);

    const data = await res.json();

    // basic sanity check: should be an array
    if (!Array.isArray(data)) throw new Error("students.json must contain an array.");

    students = data;
    applySearchAndSort();
  } catch (err) {
    setMessage("Could not load student data. Check your students.json file/location.");
    console.error(err);
  }
}

// --------- Events ----------
searchInput.addEventListener("input", applySearchAndSort);
sortSelect.addEventListener("change", applySearchAndSort);

addStudentForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const ageStr = ageInput.value.trim();
  const course = courseInput.value.trim();

  // Validation: all fields required
  if (!name || !ageStr || !course) {
    setMessage("All fields are required.");
    return;
  }

  // Validation: age must be number
  if (!isAgeValid(ageStr)) {
    setMessage("Age must be a number.");
    return;
  }

  // Validation: name must not contain digits
  if (!isNameValid(name)) {
    setMessage("Name must not contain digits.");
    return;
  }

  // Create new student object
  const newStudent = {
    id: getNextId(),
    name,
    age: Number(ageStr),
    course,
  };

  // Add to master list (no reload)
  students.push(newStudent);

  // Re-apply search/sort and render
  applySearchAndSort();

  // Highlight newly added row
  addRowHighlightForNewStudent(newStudent.id);

  // Clear form after submission
  addStudentForm.reset();

  // Clear message
  setMessage("");
});

// Run
loadStudents();