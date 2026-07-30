import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// Initialize Gemini SDK with custom user agent telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ limit: "100mb", extended: true }));

// Setup file-based simple database
const isVercel = !!process.env.VERCEL;
const DATA_DIR = isVercel ? "/tmp/data" : path.join(process.cwd(), "data");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Copy seed files if running on Vercel
if (isVercel) {
  const seedDir = path.join(process.cwd(), "data");
  const filesToCopy = [
    "users.json",
    "lessons.json",
    "sessions.json",
    "tickets.json",
    "activities.json",
    "messages.json",
    "exhibitions.json"
  ];
  for (const file of filesToCopy) {
    const srcPath = path.join(seedDir, file);
    const destPath = path.join(DATA_DIR, file);
    if (!fs.existsSync(destPath)) {
      try {
        if (fs.existsSync(srcPath)) {
          fs.copyFileSync(srcPath, destPath);
        } else {
          fs.writeFileSync(destPath, "[]");
        }
      } catch (err) {
        console.error(`Failed to copy seed file ${file}:`, err);
      }
    }
  }
}

const USERS_FILE = path.join(DATA_DIR, "users.json");
const LESSONS_FILE = path.join(DATA_DIR, "lessons.json");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");
const TICKETS_FILE = path.join(DATA_DIR, "tickets.json");
const ACTIVITIES_FILE = path.join(DATA_DIR, "activities.json");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");
const EXHIBITIONS_FILE = path.join(DATA_DIR, "exhibitions.json");

// Default lists
const DEFAULT_LESSONS = [
  {
    id: "html-1",
    title: "Quantum Teleportation Pads (HTML Tags)",
    module: "HTML & Structure",
    difficulty: "Beginner" as const,
    shortDesc: "Learn the core digital blueprints to structure your galactic holograms.",
    fullContent: `## Landing on HTML Planet!

Welcome, Galactic Cadet! 🚀

HTML (**HyperText Markup Language**) is the core structural blueprint of all futuristic holograms (webpages). Imagine it as building the physical hull and walls of an interplanetary starship. 

Every element is formed using **Tags** like \`<h1>\` for display monitors or \`<button>\` for weapon triggers.

### Core Structures:
- \`<h1>\` to \`<h6>\`: Core navigation console headings.
- \`<p>\`: Informational telemetry paragraphs.
- \`<button>\`: Interstellar control thrusters.
- \`<div>\`: Secure partition bulkheads to group elements together.

Let's code our first quantum terminal display!`,
    codeTemplate: `<!-- Build your quantum teleporter console structure -->
<h1>QUANTUM TELEPORTER CONSOLE</h1>
<p>Status: Pad is currently charging...</p>
<button id="warp-btn">Engage Warp Speed</button>`,
    codeLanguage: "html",
    points: 100,
    quiz: [
      {
        id: "q-html-1",
        question: "What does HTML stand for in our programming mission?",
        options: [
          "HyperText Markup Language",
          "High Tech Modular Logistics",
          "Hybrid Terminal Modern Loop",
          "Helium Thrust Matrix Link"
        ],
        correctAnswer: 0,
        explanation: "HTML stands for HyperText Markup Language, which builds the structural skeleton of our digital pages."
      },
      {
        id: "q-html-2",
        question: "Which tag would you use to place a clickable operational action button?",
        options: [
          "&lt;click&gt;",
          "&lt;button&gt;",
          "&lt;trigger&gt;",
          "&lt;input&gt;"
        ],
        correctAnswer: 1,
        explanation: "The <button> tag is the standard HTML tag for clickable action items."
      }
    ]
  },
  {
    id: "css-1",
    title: "Forcefield Styling (CSS Energy Shields)",
    module: "CSS & Visuals",
    difficulty: "Beginner" as const,
    shortDesc: "Inject energy shielding, futuristic colors, and particle glows into your ship.",
    fullContent: `## Energizing CSS Forcefields!

Great work, Cadet! Now that your ship has structure, it's time to coat it with beautiful colors and energy shielding. 

We use **CSS** (**Cascading Style Sheets**) to decorate our space hulls. We target our HTML tags and declare style rules like **color**, **background-color**, and **neon text-shadows**.

### Key Forcefield Properties:
- \`color\`: Changes the text energy spectrum (e.g. \`#00f0ff\` for hyper-blue).
- \`background-color\`: Fills container bulkheads.
- \`border-radius\`: Rounds the corners of your controls so they look sleek.
- \`text-shadow\`: Creates awesome futuristic neon glows!

Let's turn this grey grey pad into a glowing cyber-station!`,
    codeTemplate: `/* Give your console a sleek cyberpunk glow */
h1 {
  color: #00f0ff;
  text-shadow: 0 0 10px #00f0ff, 0 0 20px #00f0ff;
  font-family: 'Space Grotesk', sans-serif;
}

button {
  background-color: #ff007f;
  color: white;
  border: 2px solid #ff007f;
  border-radius: 8px;
  padding: 12px 24px;
  box-shadow: 0 0 15px #ff007f;
  cursor: pointer;
  transition: all 0.3s ease;
}

button:hover {
  background-color: transparent;
  color: #ff007f;
  box-shadow: 0 0 25px #ff007f;
}`,
    codeLanguage: "css",
    points: 150,
    quiz: [
      {
        id: "q-css-1",
        question: "Which CSS property is utilized to create that cybernetic neon glow effect?",
        options: [
          "text-glow",
          "color-shield",
          "text-shadow",
          "radiation-level"
        ],
        correctAnswer: 2,
        explanation: "The text-shadow property can be stacked with multiple values to simulate brilliant neon glows."
      }
    ]
  },
  {
    id: "js-1",
    title: "Plasma Engines & Variables (JS Ignition)",
    module: "JavaScript Basics",
    difficulty: "Intermediate" as const,
    shortDesc: "Ignite the ship controllers using JavaScript variables and computation logic.",
    fullContent: `## Powering the JavaScript Engines!

Power levels at 100%! We are ready for **JavaScript**!

JavaScript is the operational brain logic of your starship. If HTML is the ship frame, and CSS is the shield hull, JavaScript is the primary navigational computer.

### Quantum Storage (Variables):
We store variables of power or names inside containers:
- \`let fuel = 100;\` - A mutable value that can burn down.
- \`const systemName = \"Quantum-IX\";\` - A constant that never changes.

Let's trigger a console notification inside our navigation system!`,
    codeTemplate: `// Initialize navigational computer variables
let pilotName = "Benjamin";
let warpFactor = 9.8;
let systemOnline = true;

function calculateEngineStatus() {
  if (systemOnline) {
    console.log("Welcome Pilot " + pilotName + "! Warping at factor " + warpFactor);
  } else {
    console.log("Warning: Engines offline.");
  }
}

calculateEngineStatus();`,
    codeLanguage: "javascript",
    points: 200,
    quiz: [
      {
        id: "q-js-1",
        question: "How do you declare a variable in JavaScript that can be reassigned later?",
        options: [
          "constant",
          "let",
          "store",
          "quantum-box"
        ],
        correctAnswer: 1,
        explanation: "We use 'let' to declare reassignable variables, whereas 'const' is for unchangeable values."
      }
    ]
  }
];

// Helper database loaders
function readUsers() {
  if (!fs.existsSync(USERS_FILE)) {
    // Generate default admin account: 'David' and password 'sunny@'
    const initialUsers = [
      {
        id: "admin-super",
        username: "David",
        role: "superadmin",
        createdAt: new Date().toISOString(),
        completedLessons: [],
        exp: 9999,
        level: 99,
        password: "sunny@", 
      }
    ];
    fs.writeFileSync(USERS_FILE, JSON.stringify(initialUsers, null, 2));
    return initialUsers;
  }
  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
  // Auto-migrate or force admin-super to the updated credentials
  let updated = false;
  const adminSuper = users.find((u: any) => u.id === "admin-super");
  if (adminSuper) {
    if (adminSuper.username !== "David" || adminSuper.password !== "sunny@") {
      adminSuper.username = "David";
      adminSuper.password = "sunny@";
      updated = true;
    }
  } else {
    // If somehow admin-super is missing, re-create it
    users.unshift({
      id: "admin-super",
      username: "David",
      role: "superadmin",
      createdAt: new Date().toISOString(),
      completedLessons: [],
      exp: 9999,
      level: 99,
      password: "sunny@",
    });
    updated = true;
  }
  if (updated) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  }
  return users;
}

function writeUsers(users: any[]) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

function readLessons() {
  if (!fs.existsSync(LESSONS_FILE)) {
    fs.writeFileSync(LESSONS_FILE, JSON.stringify(DEFAULT_LESSONS, null, 2));
    return DEFAULT_LESSONS;
  }
  return JSON.parse(fs.readFileSync(LESSONS_FILE, "utf-8"));
}

function writeLessons(lessons: any[]) {
  fs.writeFileSync(LESSONS_FILE, JSON.stringify(lessons, null, 2));
}

function readSessions() {
  if (!fs.existsSync(SESSIONS_FILE)) {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify({}, null, 2));
    return {};
  }
  return JSON.parse(fs.readFileSync(SESSIONS_FILE, "utf-8"));
}

function writeSessions(sessions: any) {
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2));
}

function readTickets() {
  if (!fs.existsSync(TICKETS_FILE)) {
    const defaultTickets: any[] = [];
    fs.writeFileSync(TICKETS_FILE, JSON.stringify(defaultTickets, null, 2));
    return defaultTickets;
  }
  return JSON.parse(fs.readFileSync(TICKETS_FILE, "utf-8"));
}

function writeTickets(tickets: any[]) {
  fs.writeFileSync(TICKETS_FILE, JSON.stringify(tickets, null, 2));
}

function readActivities() {
  if (!fs.existsSync(ACTIVITIES_FILE)) {
    const defaultActivities: any[] = [];
    fs.writeFileSync(ACTIVITIES_FILE, JSON.stringify(defaultActivities, null, 2));
    return defaultActivities;
  }
  return JSON.parse(fs.readFileSync(ACTIVITIES_FILE, "utf-8"));
}

function writeActivities(activities: any[]) {
  fs.writeFileSync(ACTIVITIES_FILE, JSON.stringify(activities.slice(0, 100), null, 2));
}

function readMessages() {
  if (!fs.existsSync(MESSAGES_FILE)) {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify([], null, 2));
    return [];
  }
  try {
    return JSON.parse(fs.readFileSync(MESSAGES_FILE, "utf-8"));
  } catch (err) {
    return [];
  }
}

function writeMessages(messages: any[]) {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
}

function readExhibitions() {
  if (!fs.existsSync(EXHIBITIONS_FILE)) {
    const defaults: any[] = [];
    fs.writeFileSync(EXHIBITIONS_FILE, JSON.stringify(defaults, null, 2));
    return defaults;
  }
  try {
    return JSON.parse(fs.readFileSync(EXHIBITIONS_FILE, "utf-8"));
  } catch (err) {
    return [];
  }
}

function writeExhibitions(exhibitions: any[]) {
  fs.writeFileSync(EXHIBITIONS_FILE, JSON.stringify(exhibitions, null, 2));
}

function logActivity(type: string, message: string, username?: string) {
  try {
    const activities = readActivities();
    const newAct = {
      id: "act-" + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      type,
      message,
      username: username || "System"
    };
    activities.unshift(newAct);
    writeActivities(activities);
  } catch (err) {
    console.error("Error logging activity:", err);
  }
}

// Ensure database folders are fully prepped
readUsers();
readLessons();
readSessions();
readTickets();
readActivities();
readMessages();
readExhibitions();

// Middlewares for authentication
function authenticateToken(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token missing" });
  }

  const sessions = readSessions();
  const userId = sessions[token];

  if (!userId) {
    return res.status(403).json({ error: "Invalid session token" });
  }

  const users = readUsers();
  const user = users.find((u: any) => u.id === userId);

  if (!user) {
    return res.status(403).json({ error: "User not found" });
  }

  (req as any).user = user;
  next();
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const user = (req as any).user;
  if (user.role !== "admin" && user.role !== "superadmin") {
    return res.status(403).json({ error: "Access denied. Admins only." });
  }
  next();
}

// ---------------- API ENDPOINTS ----------------

// Register User (Student)
app.post("/api/auth/register", (req, res) => {
  const { email, username, password, phone } = req.body;

  if (!username || !password || !phone) {
    return res.status(400).json({ error: "Username, Password, and Phone Number are required." });
  }

  const users = readUsers();

  // Check unique constraints
  if (email && email.trim() !== "") {
    const emailExists = users.some((u: any) => u.email?.toLowerCase() === email.trim().toLowerCase());
    if (emailExists) {
      return res.status(400).json({ error: "An account with this email already exists." });
    }
  }

  const usernameExists = users.some((u: any) => u.username?.toLowerCase() === username.toLowerCase());
  if (usernameExists) {
    return res.status(400).json({ error: "This username is already taken." });
  }

  const newUser = {
    id: "user-" + Math.random().toString(36).substr(2, 9),
    email: email ? email.trim() : "",
    phone: phone.trim(),
    username,
    password, // Store as provided
    role: "student",
    createdAt: new Date().toISOString(),
    completedLessons: [],
    exp: 0,
    level: 1,
  };

  users.push(newUser);
  writeUsers(users);
  logActivity("registration", `New Cadet ${username} established uplink coordinate.`, username);

  // Auto-login after registration
  const token = "tok-" + Math.random().toString(36).substr(2, 12);
  const sessions = readSessions();
  sessions[token] = newUser.id;
  writeSessions(sessions);

  const { password: _, ...userSafe } = newUser;
  res.json({ user: userSafe, token });
});

// Login User
app.post("/api/auth/login", (req, res) => {
  const { usernameOrEmail, password } = req.body;

  if (!usernameOrEmail || !password) {
    return res.status(400).json({ error: "Username/Email and Password are required." });
  }

  const users = readUsers();
  
  // Search for the user:
  // Predefined exact username matching for "Benjamins David " or email/username match.
  // We trim and normalize both sides to ensure trailing/leading spacing or case changes do not break authentication.
  let matchedUser = users.find((u: any) => {
    const dbUsername = (u.username || "").trim().toLowerCase();
    const dbEmail = (u.email || "").trim().toLowerCase();
    const inputNormalized = (usernameOrEmail || "").trim().toLowerCase();

    return dbUsername === inputNormalized || (dbEmail && dbEmail === inputNormalized);
  });

  if (!matchedUser || matchedUser.password !== password) {
    return res.status(401).json({ error: "Invalid username or password configuration." });
  }

  const token = "tok-" + Math.random().toString(36).substr(2, 12);
  const sessions = readSessions();
  sessions[token] = matchedUser.id;
  writeSessions(sessions);

  const { password: _, ...userSafe } = matchedUser;
  res.json({ user: userSafe, token });
});

// Get Logged In User Info
app.get("/api/auth/me", (req, res) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.json({ user: null });
  }

  const sessions = readSessions();
  const userId = sessions[token];

  if (!userId) {
    return res.json({ user: null });
  }

  const users = readUsers();
  const matchedUser = users.find((u: any) => u.id === userId);

  if (!matchedUser) {
    return res.json({ user: null });
  }

  const { password: _, ...userSafe } = matchedUser;
  res.json({ user: userSafe });
});

// Logout
app.post("/api/auth/logout", (req, res) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token) {
    const sessions = readSessions();
    delete sessions[token];
    writeSessions(sessions);
  }

  res.json({ success: true });
});

// Get All Exhibition Items (Public - Anyone can access)
app.get("/api/exhibitions", (req, res) => {
  res.json(readExhibitions());
});

// Add Exhibition Item (Admins only)
app.post("/api/exhibitions", authenticateToken, requireAdmin, (req, res) => {
  const { type, title, url, content } = req.body;
  if (!type || !title) {
    return res.status(400).json({ error: "Type and Title are required for exhibition uploads." });
  }
  if (!["video", "picture", "note"].includes(type)) {
    return res.status(400).json({ error: "Invalid type. Must be video, picture, or note." });
  }

  const exhibitions = readExhibitions();
  const newItem = {
    id: "exhibit-" + Math.random().toString(36).substr(2, 9),
    type,
    title,
    url: url || "",
    content: content || "",
    createdAt: new Date().toISOString()
  };

  exhibitions.unshift(newItem); // put new items at the top
  writeExhibitions(exhibitions);

  logActivity("exhibition_create", `Admin uploaded new exhibition ${type}: "${title}"`, "Admin");
  res.status(201).json({ success: true, item: newItem });
});

// Delete Exhibition Item (Admins only)
app.delete("/api/exhibitions/:id", authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const exhibitions = readExhibitions();
  const initialLength = exhibitions.length;
  const filtered = exhibitions.filter((item: any) => item.id !== id);

  if (filtered.length === initialLength) {
    return res.status(404).json({ error: "Exhibition item not found." });
  }

  writeExhibitions(filtered);
  logActivity("exhibition_delete", `Admin deleted exhibition item ${id}`, "Admin");
  res.json({ success: true });
});

// Get All Lessons
app.get("/api/lessons", (req, res) => {
  res.json(readLessons());
});

// Add Lesson (Admins only)
app.post("/api/lessons", authenticateToken, requireAdmin, (req, res) => {
  const newLesson = req.body;
  if (!newLesson.title || !newLesson.module || !newLesson.shortDesc || !newLesson.fullContent) {
    return res.status(400).json({ error: "Missing required lesson parameters." });
  }

  const lessons = readLessons();
  const created = {
    id: "lesson-" + Math.random().toString(36).substr(2, 9),
    title: newLesson.title,
    module: newLesson.module,
    difficulty: newLesson.difficulty || "Beginner",
    shortDesc: newLesson.shortDesc,
    fullContent: newLesson.fullContent,
    codeTemplate: newLesson.codeTemplate || "",
    codeLanguage: newLesson.codeLanguage || "html",
    points: Number(newLesson.points) || 100,
    quiz: newLesson.quiz || [],
    videoUrl: newLesson.videoUrl || "",
    imageUrl: newLesson.imageUrl || "",
    linkUrl: newLesson.linkUrl || "",
    linkTitle: newLesson.linkTitle || ""
  };

  lessons.push(created);
  writeLessons(lessons);
  res.status(201).json(created);
});

// Update Lesson (Admins only)
app.put("/api/lessons/:id", authenticateToken, requireAdmin, (req, res) => {
  const lessons = readLessons();
  const index = lessons.findIndex((l: any) => l.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Lesson not found" });
  }

  const updatedBody = req.body;
  lessons[index] = {
    ...lessons[index],
    title: updatedBody.title || lessons[index].title,
    module: updatedBody.module || lessons[index].module,
    difficulty: updatedBody.difficulty || lessons[index].difficulty,
    shortDesc: updatedBody.shortDesc || lessons[index].shortDesc,
    fullContent: updatedBody.fullContent || lessons[index].fullContent,
    codeTemplate: updatedBody.codeTemplate !== undefined ? updatedBody.codeTemplate : lessons[index].codeTemplate,
    codeLanguage: updatedBody.codeLanguage || lessons[index].codeLanguage,
    points: Number(updatedBody.points) || lessons[index].points,
    quiz: updatedBody.quiz || lessons[index].quiz,
    videoUrl: updatedBody.videoUrl !== undefined ? updatedBody.videoUrl : lessons[index].videoUrl,
    imageUrl: updatedBody.imageUrl !== undefined ? updatedBody.imageUrl : lessons[index].imageUrl,
    linkUrl: updatedBody.linkUrl !== undefined ? updatedBody.linkUrl : lessons[index].linkUrl,
    linkTitle: updatedBody.linkTitle !== undefined ? updatedBody.linkTitle : lessons[index].linkTitle
  };

  writeLessons(lessons);
  res.json(lessons[index]);
});

// Delete Lesson (Admins only)
app.delete("/api/lessons/:id", authenticateToken, requireAdmin, (req, res) => {
  let lessons = readLessons();
  const initialLen = lessons.length;
  lessons = lessons.filter((l: any) => l.id !== req.params.id);

  if (lessons.length === initialLen) {
    return res.status(404).json({ error: "Lesson not found" });
  }

  writeLessons(lessons);
  res.json({ success: true });
});

// Complete Lesson & Gain EXP/Points
app.post("/api/lessons/:id/complete", authenticateToken, (req, res) => {
  const lessonId = req.params.id;
  const lessons = readLessons();
  const targetLesson = lessons.find((l: any) => l.id === lessonId);

  if (!targetLesson) {
    return res.status(404).json({ error: "Lesson not found" });
  }

  const users = readUsers();
  const userIndex = users.findIndex((u: any) => u.id === (req as any).user.id);

  if (userIndex === -1) {
    return res.status(404).json({ error: "User session context lost." });
  }

  const user = users[userIndex];
  
  if (!user.completedLessons.includes(lessonId)) {
    user.completedLessons.push(lessonId);
    user.exp += targetLesson.points;
    // Calculate simple futuristic Level-Ups! (Every 200 exp = 1 level)
    user.level = Math.floor(user.exp / 200) + 1;
    writeUsers(users);
    logActivity("lesson_complete", `Cadet ${user.username} completed lesson: "${targetLesson.title}" (+${targetLesson.points} EXP).`, user.username);
  }

  const { password: _, ...safeUser } = user;
  res.json({ success: true, user: safeUser, pointsAdded: targetLesson.points });
});

// Get All Users (Admin / Superadmin dashboard view)
app.get("/api/admin/users", authenticateToken, requireAdmin, (req, res) => {
  const users = readUsers();
  // Filter out superadmins so they are never listed as users
  const nonSuperAdmins = users.filter((u: any) => u.role !== "superadmin");
  // Map safely to strip passwords
  const mapped = nonSuperAdmins.map((u: any) => {
    const { password, ...safe } = u;
    return safe;
  });
  res.json(mapped);
});

// Change user role (Admin/Superadmin control)
app.post("/api/admin/users/:id/role", authenticateToken, requireAdmin, (req, res) => {
  const targetId = req.params.id;
  const { newRole } = req.body;

  if (!["student", "admin", "superadmin"].includes(newRole)) {
    return res.status(400).json({ error: "Invalid role value." });
  }

  // Double check credentials: Only superadmin or Benjamins David can promote to superadmin
  const currentUser = (req as any).user;
  if (newRole === "superadmin" && currentUser.role !== "superadmin") {
    return res.status(403).json({ error: "Only a Superadmin can appoint other Superadmins." });
  }

  const users = readUsers();
  const targetUserIndex = users.findIndex((u: any) => u.id === targetId);

  if (targetUserIndex === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  // Prevent modifying the main predefined superadmin 'admin-super'
  if (targetId === "admin-super") {
    return res.status(403).json({ error: "The primary Superadmin account role cannot be altered." });
  }

  users[targetUserIndex].role = newRole;
  writeUsers(users);

  const { password, ...safe } = users[targetUserIndex];
  res.json({ success: true, user: safe });
});

// Delete user account (Admin/Superadmin control)
app.delete("/api/admin/users/:id", authenticateToken, requireAdmin, (req, res) => {
  const targetId = req.params.id;

  if (targetId === "admin-super") {
    return res.status(403).json({ error: "The primary Superadmin account cannot be deleted." });
  }

  const users = readUsers();
  const initialLength = users.length;
  const filteredUsers = users.filter((u: any) => u.id !== targetId);

  if (filteredUsers.length === initialLength) {
    return res.status(404).json({ error: "User not found" });
  }

  writeUsers(filteredUsers);
  
  // Also delete active sessions for that user
  const sessions = readSessions();
  for (const token in sessions) {
    if (sessions[token] === targetId) {
      delete sessions[token];
    }
  }
  writeSessions(sessions);

  res.json({ success: true });
});

// Submit Cadet Support Ticket / Issue
app.post("/api/tickets", (req, res) => {
  const { title, category, description, username, userId } = req.body;
  if (!title || !category || !description) {
    return res.status(400).json({ error: "Title, category, and description are required." });
  }

  const tickets = readTickets();
  const newTicket = {
    id: "ticket-" + Math.random().toString(36).substr(2, 9),
    userId: userId || "anonymous",
    username: username || "Cadet",
    title,
    category,
    description,
    status: "Open",
    createdAt: new Date().toISOString(),
    adminNotes: ""
  };

  tickets.unshift(newTicket); // put at top
  writeTickets(tickets);

  logActivity("ticket_create", `Cadet ${username || "Anonymous"} filed an assistance ticket: "${title}"`, username || "System");

  res.status(201).json({ success: true, ticket: newTicket });
});

// Retrieve Student's Own Support Tickets
app.get("/api/tickets/user", authenticateToken, (req, res) => {
  const tickets = readTickets();
  const userTickets = tickets.filter((t: any) => t.userId === (req as any).user.id);
  res.json(userTickets);
});

// Retrieve All Support Tickets (Admins only)
app.get("/api/admin/tickets", authenticateToken, requireAdmin, (req, res) => {
  res.json(readTickets());
});

// Update Support Ticket Status & Admin Notes (Admins only)
app.post("/api/admin/tickets/:id/resolve", authenticateToken, requireAdmin, (req, res) => {
  const ticketId = req.params.id;
  const { status, adminNotes } = req.body;

  if (!status || !["Open", "In Progress", "Resolved"].includes(status)) {
    return res.status(400).json({ error: "Valid status value is required." });
  }

  const tickets = readTickets();
  const ticketIndex = tickets.findIndex((t: any) => t.id === ticketId);

  if (ticketIndex === -1) {
    return res.status(404).json({ error: "Ticket not found" });
  }

  tickets[ticketIndex].status = status;
  tickets[ticketIndex].adminNotes = adminNotes || "";
  writeTickets(tickets);

  logActivity("ticket_resolve", `Admin updated support ticket "${tickets[ticketIndex].title}" status to: ${status}.`, "Admin");

  res.json({ success: true, ticket: tickets[ticketIndex] });
});

// Retrieve System Activity Logs (Admins only)
app.get("/api/admin/activities", authenticateToken, requireAdmin, (req, res) => {
  res.json(readActivities());
});

// Get Database Statistics (Admins only)
app.get("/api/admin/db-stats", authenticateToken, requireAdmin, (req, res) => {
  const realUsers = readUsers();
  const realMessages = readMessages();
  res.json({
    totalUsers: realUsers.length,
    realUsersCount: realUsers.length,
    totalMessagesCount: realMessages.length,
    totalExhibitionsCount: readExhibitions().length,
    totalLessonsCount: readLessons().length,
    activeStorageSize: `${(JSON.stringify(realUsers).length / 1024).toFixed(2)} KB`,
    engineName: "CyberDB Local JSON Storage Engine",
    indexing: [
      "userId_idx (Primary User Index)",
      "username_idx (Hash Key Lookup)"
    ],
    partitionState: "Local Persistent File Subsystem Online",
    readsPerSecond: 1,
    writesPerSecond: 1,
    status: "HEALTHY & OPTIMIZED",
    estimatedLatencyMs: 1
  });
});

// Search High-Scale Database (Admins only)
app.get("/api/admin/db-search", authenticateToken, requireAdmin, (req, res) => {
  const query = (req.query.query as string || "").trim();
  const role = (req.query.role as string || "").trim();
  const page = parseInt(req.query.page as string || "1", 10);
  const pageSize = 15;

  const users = readUsers().filter((u: any) => u.role !== "superadmin");
  let filteredReal = users.filter((u: any) => 
    u.username.toLowerCase().includes(query.toLowerCase()) ||
    (u.email && u.email.toLowerCase().includes(query.toLowerCase())) ||
    (u.phone && u.phone.includes(query))
  );

  if (role) {
    filteredReal = filteredReal.filter((u: any) => u.role === role);
  }

  let results = filteredReal.map(({ password, ...uSafe }) => uSafe);
  let totalResults = results.length;

  // Handle pagination
  const startIndex = (page - 1) * pageSize;
  const paginatedResults = results.slice(startIndex, startIndex + pageSize);
  const totalPages = Math.ceil(totalResults / pageSize);

  res.json({
    results: paginatedResults,
    pagination: {
      page,
      pageSize,
      totalResults,
      totalPages
    }
  });
});

// Retrieve Active Conversation Channels (Admins only)
app.get("/api/admin/conversations", authenticateToken, requireAdmin, (req, res) => {
  const messages = readMessages();
  const conversationsMap = new Map<string, any>();

  messages.forEach((m: any) => {
    const pair = [m.senderId, m.receiverId].sort().join("<->");
    conversationsMap.set(pair, {
      pair,
      userAId: m.senderId,
      userAName: m.senderName,
      userBId: m.receiverId,
      userBName: m.receiverName,
      lastMessage: m.text,
      timestamp: m.timestamp
    });
  });

  const list = Array.from(conversationsMap.values());
  list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  res.json(list);
});

// Get Active Users to Chat With (Authenticated Users)
app.get("/api/chat/users", authenticateToken, (req, res) => {
  const requester = (req as any).user;
  const users = readUsers();
  
  // Return all users except the requester themselves, stripping passwords
  const otherUsers = users
    .filter((u: any) => u.id !== requester.id)
    .map(({ password, ...uSafe }: any) => uSafe);
    
  res.json(otherUsers);
});

// Get Direct Chat History (Student-to-Admin, Student-to-Student, or Admin auditing)
app.get("/api/chat/history/:userId", authenticateToken, (req, res) => {
  const requester = (req as any).user;
  const targetUserId = req.params.userId;
  const withUserId = req.query.withUserId as string;

  const isAdmin = requester.role === "superadmin" || requester.role === "admin";

  // If requester is not admin, they can only view chats involving themselves
  if (!isAdmin) {
    const messages = readMessages();
    const filtered = messages.filter((m: any) => 
      (m.senderId === requester.id && m.receiverId === targetUserId) ||
      (m.senderId === targetUserId && m.receiverId === requester.id)
    );
    return res.json(filtered);
  }

  // If requester is admin
  const messages = readMessages();
  if (withUserId) {
    const filtered = messages.filter((m: any) => 
      (m.senderId === targetUserId && m.receiverId === withUserId) ||
      (m.senderId === withUserId && m.receiverId === targetUserId)
    );
    return res.json(filtered);
  } else {
    const filtered = messages.filter((m: any) => m.senderId === targetUserId || m.receiverId === targetUserId);
    return res.json(filtered);
  }
});

// Send Direct Message
app.post("/api/chat/send", authenticateToken, (req, res) => {
  const sender = (req as any).user;
  const { receiverId, text } = req.body;

  if (!receiverId || !text) {
    return res.status(400).json({ error: "Receiver ID and text message are required." });
  }

  const users = readUsers();
  const receiver = users.find((u: any) => u.id === receiverId);

  if (!receiver) {
    return res.status(404).json({ error: "Recipient node not located in active registry." });
  }

  const messages = readMessages();
  const newMessage = {
    id: "msg-dir-" + Math.random().toString(36).substr(2, 9),
    senderId: sender.id,
    senderName: sender.username,
    receiverId,
    receiverName: receiver.username,
    text,
    timestamp: new Date().toISOString()
  };

  messages.push(newMessage);
  writeMessages(messages);

  logActivity("direct_chat", `Direct message established: ${sender.username} -> ${receiver.username}.`, sender.username);
  res.status(201).json(newMessage);
});

// AI Tutor chat proxy using modern @google/genai SDK with robust retries and fallback models
app.post("/api/ai/chat", async (req, res) => {
  const { prompt, chatHistory, username } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  try {
    // Formulate a system instruction teaching coding with extremely simple language
    // and a supportive, futuristic persona.
    const systemInstruction = `You are "Ada-9", an advanced AI coding guide inside the Futuristic Code Academy. 
Your target audience consists of beginner and intermediate coding students. 
Therefore, you MUST:
1. Explain programming and computer science topics using EXTREMELY simple, beginner-friendly language.
2. Use fun, futuristic, outer-space metaphors (e.g., comparing HTML tags to warp drive engines or space shields, CSS to paint hulls, JavaScript to navigation engines), but always ground them instantly in real-world terms.
3. Be highly encouraging, supportive, and motivating. Keep your tone exciting and accessible.
4. Keep your answers reasonably concise so students don't get overwhelmed. Provide brief, clear examples in HTML, CSS, or JavaScript where helpful.`;

    // Attempt generation with a fallback strategy if the primary model is overloaded (503 Service Unavailable)
    const models = ["gemini-3.1-flash-lite", "gemini-3.5-flash"];
    const maxRetriesPerModel = 2;
    let responseText = "";
    let success = false;
    let lastError: any = null;

    for (const model of models) {
      if (success) break;
      for (let attempt = 1; attempt <= maxRetriesPerModel; attempt++) {
        try {
          console.log(`[Gemini API] Querying model ${model} (attempt ${attempt}/${maxRetriesPerModel})...`);
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              systemInstruction,
              temperature: 0.7,
            },
          });
          
          if (response && response.text) {
            responseText = response.text;
            success = true;
            console.log(`[Gemini API] Successfully generated text using model: ${model}`);
            break;
          }
        } catch (err: any) {
          lastError = err;
          console.warn(`[Gemini API] Failed querying ${model} on attempt ${attempt}:`, err.message || err);
          if (attempt < maxRetriesPerModel) {
            const delay = attempt * 1000;
            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      }
    }

    if (!success) {
      throw lastError || new Error("All candidate Gemini models failed to respond.");
    }

    logActivity("ai_chat", `AI companion Ada-9 answered cadet regarding: "${prompt.slice(0, 40)}${prompt.length > 40 ? "..." : ""}"`, username || "Cadet");
    res.json({ text: responseText });
  } catch (error: any) {
    console.error("Gemini API proxy error after fallbacks:", error);
    res.status(500).json({ error: "AI Engine core malfunction. Please retry.", details: error.message });
  }
});

// Vite server middleware setup for dev vs production build serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Futuristic Academy Core] Server running on http://localhost:${PORT}`);
  });
}

if (!isVercel) {
  startServer();
}

export default app;
