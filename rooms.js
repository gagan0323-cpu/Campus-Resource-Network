// Frontend demo data. Room search and role switching stay in the browser.
const rooms = [
  { id: 1, name: "The Little Study Room", capacity: 4, location: "Library · Level 1", type: "Quiet space", features: ["Whiteboard", "Power outlets"], icon: "📚", scene: "scene-mint", available: true },
  { id: 2, name: "Innovation Studio B", capacity: 8, location: "Innovation Hub · Ground floor", type: "Collaboration", features: ["Projector", "Whiteboard"], icon: "💡", scene: "scene-peach", available: true },
  { id: 3, name: "Sunshine Study Nook", capacity: 2, location: "Main Library · Level 2", type: "Quiet space", features: ["Window seat", "Power outlets"], icon: "🌼", scene: "scene-blue", available: true },
  { id: 4, name: "The Brainstorm Room", capacity: 12, location: "North Block · Level 1", type: "Collaboration", features: ["Display screen", "Whiteboard"], icon: "🎨", scene: "scene-mint", available: true },
  { id: 5, name: "Creative Corner", capacity: 6, location: "Arts Building · Level 2", type: "Collaboration", features: ["Projector", "Flexible seating"], icon: "✨", scene: "scene-peach", available: true },
  { id: 6, name: "The Focus Pod", capacity: 1, location: "Library · Quiet wing", type: "Quiet space", features: ["Silent zone", "Power outlets"], icon: "☁️", scene: "scene-blue", available: true }
];

const roles = {
  student: { name: "Taylor Morgan", short: "Taylor", title: "Student", greeting: "good morning!", subtitle: "A good day to find your focus. What are we looking for?", hero: "Make room for <span>great ideas.</span>", copy: "Find your next study spot, book a space for your group, and keep your campus day in flow.", bookings: "03", spaces: "12", people: "1.2k", peopleLabel: "Students on campus" },
  teacher: { name: "Maya Patel", short: "Maya", title: "Teacher", greeting: "ready to inspire?", subtitle: "Your campus spaces and class plans, all in one place.", hero: "A great class starts <span>right here.</span>", copy: "Find the right room for your next class, meet-up, or office hour. Your campus is ready.", bookings: "05", spaces: "12", people: "48", peopleLabel: "Spaces for your classes" },
  admin: { name: "Jordan Lee", short: "Jordan", title: "Administrator", greeting: "you've got this!", subtitle: "A clearer view of your campus day starts right here.", hero: "Your campus, <span>in good hands.</span>", copy: "Keep spaces moving, get a campus-wide snapshot, and help your community find its place.", bookings: "28", spaces: "12", people: "1.2k", peopleLabel: "Campus community" }
};

const list = document.getElementById("room-list");
const statusText = document.getElementById("status");
const roleSelect = document.getElementById("role-select");
const favoriteRooms = new Set();
const bookedRooms = new Set();
const sceneClasses = ["", "scene-mint", "scene-peach", "scene-blue"];

function addText(parent, tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  parent.appendChild(element);
  return element;
}

function setRole(roleName) {
  const role = roles[roleName] || roles.student;
  const displayName = localStorage.getItem("campusName") || role.name;
  const displayShort = displayName.split(/\s+/)[0];
  document.body.className = `role-${roleName}`;
  document.getElementById("side-name").textContent = displayName;
  document.getElementById("side-role").textContent = `${role.title} account`;
  document.getElementById("top-name").textContent = displayName;
  document.getElementById("top-role").textContent = role.title;
  const initials = displayName.split(" ").map(part => part[0]).join("");
  document.getElementById("side-avatar").textContent = initials;
  document.getElementById("top-avatar").textContent = initials;
  document.getElementById("welcome-title").innerHTML = `Hey ${displayShort}, <span>${role.greeting}</span> ☀️`;
  document.getElementById("welcome-subtitle").textContent = role.subtitle;
  document.getElementById("hero-title").innerHTML = role.hero;
  document.getElementById("hero-copy").textContent = role.copy;
  document.getElementById("stat-bookings").textContent = role.bookings;
  document.getElementById("stat-spaces").textContent = role.spaces;
  document.getElementById("stat-people").textContent = role.people;
  document.getElementById("stat-people-label").textContent = role.peopleLabel;
}

function makeRoomCard(room, index) {
  const card = document.createElement("li");
  card.className = "room-card";
  const visual = addText(card, "div", "", `room-visual ${room.scene}`);
  addText(visual, "span", room.icon, "room-emoji");
  addText(visual, "span", `👥 ${room.capacity} seats`, "room-capacity");
  const body = addText(card, "div", "", "room-card-body");
  const title = addText(body, "div", "", "room-card-title");
  addText(title, "h3", room.name);
  const favorite = addText(title, "button", favoriteRooms.has(room.id) ? "♥" : "♡", `room-favorite${favoriteRooms.has(room.id) ? " saved" : ""}`);
  favorite.type = "button";
  favorite.setAttribute("aria-label", `${favoriteRooms.has(room.id) ? "Remove" : "Save"} ${room.name} ${favoriteRooms.has(room.id) ? "from" : "to"} favorites`);
  favorite.addEventListener("click", () => {
    if (favoriteRooms.has(room.id)) favoriteRooms.delete(room.id);
    else favoriteRooms.add(room.id);
    showRooms();
  });
  addText(body, "div", `📍 ${room.location}`, "room-location");
  const features = addText(body, "div", "", "room-feature-list");
  room.features.slice(0, 2).forEach(feature => addText(features, "span", feature));
  const footer = addText(body, "div", "", "room-card-footer");
  addText(footer, "span", bookedRooms.has(room.id) ? "● Reserved for you" : "● Available now", "room-availability");
  const book = addText(footer, "button", bookedRooms.has(room.id) ? "Booked ✓" : "Book space", "room-book-button");
  book.type = "button";
  book.disabled = bookedRooms.has(room.id);
  if (bookedRooms.has(room.id)) book.classList.add("booked");
  book.addEventListener("click", () => {
    bookedRooms.add(room.id);
    showRooms();
  });
  card.style.setProperty("--card-index", index);
  return card;
}

function showRooms() {
  const query = document.getElementById("room-search").value.trim().toLowerCase();
  const minCapacity = Number(document.getElementById("people").value) || 1;
  const quietOnly = document.getElementById("quiet").value === "yes";
  const matches = rooms.filter(room => {
    const searchable = `${room.name} ${room.location} ${room.features.join(" ")}`.toLowerCase();
    return room.capacity >= minCapacity && (!quietOnly || room.type === "Quiet space") && searchable.includes(query);
  });
  list.replaceChildren();
  statusText.textContent = `${matches.length} ${matches.length === 1 ? "space" : "spaces"} ready to discover`;
  if (!matches.length) {
    const empty = addText(list, "li", "", "empty-state");
    addText(empty, "div", "🌱");
    addText(empty, "strong", "No spaces found just yet.");
    addText(empty, "p", "Try a different search or clear a filter to explore more spaces.");
    return;
  }
  matches.slice(0, 4).forEach((room, index) => list.appendChild(makeRoomCard(room, index)));
}

document.getElementById("today-label").textContent = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(new Date());
roleSelect.addEventListener("change", () => {
  localStorage.setItem("campusRole", roleSelect.value);
  setRole(roleSelect.value);
});
document.getElementById("room-search").addEventListener("input", showRooms);
document.getElementById("quiet").addEventListener("change", showRooms);
document.getElementById("people").addEventListener("change", showRooms);
document.getElementById("filter-reset").addEventListener("click", () => {
  document.getElementById("room-search").value = "";
  document.getElementById("quiet").value = "";
  document.getElementById("people").value = "1";
  showRooms();
});

document.querySelectorAll("[data-go]").forEach(link => link.addEventListener("click", () => {
  const target = document.getElementById(link.dataset.go);
  if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
}));
document.querySelectorAll("[data-nav]").forEach(link => link.addEventListener("click", event => {
  const section = link.dataset.nav;
  const targetId = section === "calendar" ? "bookings" : section;
  const target = document.getElementById(targetId);
  if (target) {
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  document.querySelectorAll("[data-nav]").forEach(item => item.classList.toggle("active", item === link));
  document.getElementById("sidebar").classList.remove("open");
}));
document.getElementById("menu-toggle").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
document.addEventListener("click", event => {
  const sidebar = document.getElementById("sidebar");
  if (sidebar.classList.contains("open") && !sidebar.contains(event.target) && !event.target.closest("#menu-toggle")) sidebar.classList.remove("open");
});

const savedRole = localStorage.getItem("campusRole");
if (savedRole && roles[savedRole]) roleSelect.value = savedRole;
setRole(roleSelect.value);
showRooms();
