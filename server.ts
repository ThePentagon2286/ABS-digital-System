import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Path for filesystem storage
const DATA_DIR = path.join(process.cwd(), "data");
const REPORTS_FILE = path.join(DATA_DIR, "reports_db.json");
const LOGS_FILE = path.join(DATA_DIR, "logs_db.json");
const CONFIG_FILE = path.join(DATA_DIR, "config_db.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

// Global active app configuration state (persisted)
let appConfig = {
  adminPassword: "abs-support-2026",
  googleSheetUrl: ""
};

if (fs.existsSync(CONFIG_FILE)) {
  try {
    appConfig = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf-8"));
  } catch (e) {
    console.warn("Error reading config_db.json, reverting to defaults...", e);
  }
} else {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(appConfig, null, 2));
}

const saveConfig = () => {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(appConfig, null, 2));
};

// Lazy load Gemini AI to avoid crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (aiClient) return aiClient;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("WARNING: GEMINI_API_KEY is not defined or is placeholder. Falling back to rule-based analysis.");
    return null;
  }
  try {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    return aiClient;
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI:", err);
    return null;
  }
}

// Robust wrapper with Retry and Fallback models under transient high demands
async function callGeminiWithRetry(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config?: any;
    model?: string;
  },
  retries = 3,
  delayMs = 1500
): Promise<any> {
  const modelsToTry = [
    params.model || "gemini-3.5-flash",
    "gemini-2.5-flash",
    "gemini-3.1-flash-lite",
  ];

  let lastError: any = null;

  for (const modelName of modelsToTry) {
    let currentDelay = delayMs;
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`[Gemini API] Querying model ${modelName} (attempt ${attempt}/${retries})`);
        const response = await ai.models.generateContent({
          ...params,
          model: modelName,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        const errStr = err.message || JSON.stringify(err);
        const status = err.status || (err.error && err.error.code);
        console.error(`[Gemini API] Error under ${modelName}: STATUS ${status} | MSG: ${errStr}`);
        
        // 503 Service Unavailable, 429 Too Many Requests, or some temporary/quota issue are retriable
        const isTransient = !status || status === 503 || status === 429 || 
          errStr.includes("503") || errStr.includes("429") || errStr.includes("UNAVAILABLE") || 
          errStr.includes("temporary") || errStr.includes("high demand");
          
        if (attempt < retries && isTransient) {
          console.log(`[Gemini API] Transient failure. Backing off for ${currentDelay}ms before retry...`);
          await new Promise((resolve) => setTimeout(resolve, currentDelay));
          currentDelay *= 1.5; // exponential scale factor
        } else {
          console.warn(`[Gemini API] Skipping model ${modelName} after attempt ${attempt}/${retries} failure`);
          break; // Break and try the next model in modelsToTry
        }
      }
    }
  }

  throw lastError || new Error("All Gemini models and fallback attempts were exhausted.");
}

// Initial Mock Reports for professional ABS Support System demo
const INITIAL_REPORTS = [
  {
    id: "rep-001",
    whatHappened: "A group of older students blocked the hallway entrance on the second floor and threw books out of my bag while laughing. This has happened twice this week.",
    dateTime: "2026-05-18T14:30",
    location: "Hallway",
    studentsInvolved: "3 seniors (unnamed, but in grey jackets)",
    classGroup: "Grade 10",
    typeOfBullying: "Physical",
    severityLevel: "High",
    comments: "I was too scared to tell my room teacher.",
    status: "Pending",
    aiSummary: "Multiple physical confrontation incidents in the second-floor hallway where senior students threw victim's school books.",
    aiPriority: "High",
    reportedAt: "2026-05-18T15:10:00Z"
  },
  {
    id: "rep-002",
    whatHappened: "Students created a fake group chat on Discord called 'Grade 9 Losers' and added photos of me with insulting captions. Everyone in the grade was invited.",
    dateTime: "2026-05-19T19:00",
    location: "Online",
    studentsInvolved: "Alex C. and several others in Section B",
    classGroup: "Grade 9",
    typeOfBullying: "Cyber",
    severityLevel: "Critical",
    comments: "The chat is still online right now.",
    status: "Under Review",
    aiSummary: "Widespread cyberbullying campaign in Grade 9 involving a malicious Discord group chat targeting the victim with defaming images.",
    aiPriority: "Critical",
    reportedAt: "2026-05-19T20:15:00Z"
  },
  {
    id: "rep-003",
    whatHappened: "Every lunchtime in the Cafeteria, students in Section C mock my clothing choices and whisper/point of me to prevent me from sitting with them.",
    dateTime: "2026-05-17T12:15",
    location: "Cafeteria",
    studentsInvolved: "Grade 11 cafeteria group",
    classGroup: "Grade 11",
    typeOfBullying: "Exclusion",
    severityLevel: "Medium",
    comments: "I've started eating my lunch in the library instead.",
    status: "Resolved",
    aiSummary: "Routine verbal exclusion and playground whispering in the cafeteria during lunchtime recess for Grade 11 student.",
    aiPriority: "Medium",
    reportedAt: "2026-05-17T13:45:00Z"
  },
  {
    id: "rep-004",
    whatHappened: "Verbal insults and threats about my physical appearance after PE class inside the locker room lockers area.",
    dateTime: "2026-05-20T10:45",
    location: "Locker Rooms",
    studentsInvolved: "Noam L. and Brandon S.",
    classGroup: "Grade 10",
    typeOfBullying: "Verbal",
    severityLevel: "Medium",
    comments: "They threatened to lock my clothes inside the lockers if I told anyone.",
    status: "Pending",
    aiSummary: "Threat of confinement and abusive name-calling inside school locker rooms targeting Grade 10 student.",
    aiPriority: "High",
    reportedAt: "2026-05-20T11:20:00Z"
  }
];

// Initial Session Logs
const INITIAL_LOGS = [
  { id: "log-1", user: "Admin (Counsellor)", action: "Accessed Dashboard", timestamp: "2026-05-20T08:30:00Z" },
  { id: "log-2", user: "Admin (Counsellor)", action: "Marked Report rep-003 as Resolved", timestamp: "2026-05-20T09:15:00Z" },
  { id: "log-3", user: "Admin (Counsellor)", action: "Reviewed critical flags from AI", timestamp: "2026-05-20T12:45:00Z" }
];

// Load database files
let reports = [...INITIAL_REPORTS];
let logs = [...INITIAL_LOGS];

if (fs.existsSync(REPORTS_FILE)) {
  try {
    reports = JSON.parse(fs.readFileSync(REPORTS_FILE, "utf-8"));
  } catch (e) {
    console.error("Error reading reports_db.json, recreating...", e);
  }
} else {
  fs.writeFileSync(REPORTS_FILE, JSON.stringify(INITIAL_REPORTS, null, 2));
}

if (fs.existsSync(LOGS_FILE)) {
  try {
    logs = JSON.parse(fs.readFileSync(LOGS_FILE, "utf-8"));
  } catch (e) {
    console.error("Error reading logs_db.json, recreating...", e);
  }
} else {
  fs.writeFileSync(LOGS_FILE, JSON.stringify(INITIAL_LOGS, null, 2));
}

// Function to save database state
const saveDatabase = () => {
  fs.writeFileSync(REPORTS_FILE, JSON.stringify(reports, null, 2));
  fs.writeFileSync(LOGS_FILE, JSON.stringify(logs, null, 2));
};

// HELPER: Log administrator activities
const addLog = (user: string, action: string) => {
  logs.unshift({
    id: `log-${Date.now()}`,
    user,
    action,
    timestamp: new Date().toISOString()
  });
  // Limit to 200 logs
  if (logs.length > 200) logs.pop();
  saveDatabase();
};

/* =======================================
   API ENDPOINTS
   ======================================= */

// Submit Reporting Form
app.post("/api/reports", async (req, res) => {
  try {
    const {
      whatHappened,
      dateTime,
      location,
      studentsInvolved,
      classGroup,
      typeOfBullying,
      severityLevel,
      comments,
      evidenceUrl
    } = req.body;

    if (!whatHappened || !location || !classGroup || !typeOfBullying || !severityLevel) {
      return res.status(400).json({ error: "Missing required reporting fields" });
    }

    const reportId = `rep-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReport: any = {
      id: reportId,
      whatHappened,
      dateTime: dateTime || new Date().toISOString().substring(0, 16),
      location,
      studentsInvolved: studentsInvolved || "Anonymous / Unspecified",
      classGroup,
      typeOfBullying,
      severityLevel,
      comments: comments || "",
      evidenceUrl: evidenceUrl || null,
      status: "Pending",
      aiSummary: "Processing report summary...",
      aiPriority: severityLevel,
      reportedAt: new Date().toISOString()
    };

    // AI summary generation & severity check using Gemini
    const ai = getGeminiClient();
    if (ai) {
      try {
        const prompt = `Analyze this school bullying incident report. Return a strict JSON response.
Incident Text: "${whatHappened}"
Stated Bullying Type: "${typeOfBullying}"
Stated Severity: "${severityLevel}"

Return a JSON with keys:
1. "aiSummary": a short (one cohesive paragraph, max 20 words) professional description of the incident without naming the victim, focusing on actions for the administration report.
2. "aiPriority": Assess priority Level based strictly on physical harm, repetitive behavior, or digital reach. Must be exactly 'Low', 'Medium', 'High', or 'Critical'.
3. "severeSafetyAlert": Boolean, set to true if the incident notes self-harm mentions, explicit death threats, severe violent behaviors, or illegal acts.

Response format:
{
  "aiSummary": "...",
  "aiPriority": "...",
  "severeSafetyAlert": false
}`;

        const response = await callGeminiWithRetry(ai, {
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json"
          }
        });

        const parsed = JSON.parse(response.text?.trim() || "{}");
        newReport.aiSummary = parsed.aiSummary || whatHappened.substring(0, 80) + "...";
        newReport.aiPriority = parsed.aiPriority || severityLevel;
        if (parsed.severeSafetyAlert) {
          // If alerted, log a critical security alarm action
          addLog("System AI", `🚨 CRITICAL SAFETY ALARM: Severe distress or threat flagged in report ${reportId}`);
        }
      } catch (geminiError) {
        console.error("Gemini failed, fallback to basic summary.", geminiError);
        newReport.aiSummary = whatHappened.substring(0, 100) + "...";
      }
    } else {
      newReport.aiSummary = whatHappened.substring(0, 100) + "...";
    }

    reports.unshift(newReport);
    saveDatabase();

    // Log the submittal
    addLog("Anonymous User", `Submitted incident report ${reportId} for ${classGroup}`);

    res.status(201).json({
      success: true,
      reportId,
      report: newReport,
      message: "The report has been safely and anonymously recorded in the ABS Support System."
    });
  } catch (error) {
    console.error("Error submitting report:", error);
    res.status(500).json({ error: "External Server Error" });
  }
});

// Admin Log In Endpoint
app.post("/api/admin/login", (req, res) => {
  try {
    const { password, userRole } = req.body || {};
    
    // Use dynamically persisted password (reverts to abs-support-2026 if not changed)
    const targetPassword = appConfig.adminPassword || "abs-support-2026";
    
    if (password === targetPassword) {
      const sessionUser = userRole || "Authorized Counsellor";
      addLog(sessionUser, "Logged in to Administration Dashboard Successfully");
      return res.json({ success: true, user: sessionUser, token: "abs-validated-sec-token" });
    }
    return res.status(401).json({ error: "Access Denied. Incorrect administration password." });
  } catch (error: any) {
    console.error("Critical error in administration login endpoint:", error);
    return res.status(500).json({ error: "Internal Server Error: " + (error.message || "Unknown error") });
  }
});

// Get current system configurations (Requires auth)
app.get("/api/admin/config", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader !== "Bearer abs-validated-sec-token") {
    return res.status(403).json({ error: "Unauthorized access" });
  }
  res.json({
    adminPassword: appConfig.adminPassword,
    googleSheetUrl: appConfig.googleSheetUrl
  });
});

// Update system configurations (Requires auth)
app.post("/api/admin/config", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader !== "Bearer abs-validated-sec-token") {
    return res.status(403).json({ error: "Unauthorized access" });
  }

  const { adminPassword, googleSheetUrl, operatorName } = req.body;

  if (adminPassword !== undefined) {
    if (adminPassword.trim().length < 4) {
      return res.status(400).json({ error: "Password must be at least 4 characters long" });
    }
    appConfig.adminPassword = adminPassword.trim();
  }

  if (googleSheetUrl !== undefined) {
    appConfig.googleSheetUrl = googleSheetUrl.trim();
  }

  saveConfig();
  addLog(operatorName || "Counsellor/Teacher", "Updated staff panel password / Google Sheets URL configuration");

  res.json({
    success: true,
    message: "Settings saved successfully",
    config: {
      adminPassword: appConfig.adminPassword,
      googleSheetUrl: appConfig.googleSheetUrl
    }
  });
});

// Get reports (Requires admin authorization header)
app.get("/api/reports", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader !== "Bearer abs-validated-sec-token") {
    return res.status(403).json({ error: "Unauthorized access" });
  }
  res.json({ reports });
});

// Update Report details/status (Requires admin authorization header)
app.patch("/api/reports/:id", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader !== "Bearer abs-validated-sec-token") {
    return res.status(403).json({ error: "Unauthorized access" });
  }

  const { id } = req.params;
  const { status, operatorEmail } = req.body;

  const reportIdx = reports.findIndex(r => r.id === id);
  if (reportIdx === -1) {
    return res.status(404).json({ error: "Report not found" });
  }

  if (status) {
    const prevStatus = reports[reportIdx].status;
    reports[reportIdx].status = status;
    saveDatabase();
    addLog(operatorEmail || "Counsellor/Teacher", `Updated report ${id} status from ${prevStatus} to ${status}`);
    return res.json({ success: true, report: reports[reportIdx] });
  }

  res.status(400).json({ error: "Nothing changed" });
});

// AI Support Chatbot logic using Server-Side Gemini (with Safety System Integration)
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, currentMessage } = req.body;
    if (!currentMessage) {
      return res.status(400).json({ error: "Empty message" });
    }

    // Direct programmatic search for high-severity crisis words to flag immediately
    const distressKeywords = [
      "suicide", "kill myself", "end my life", "self-harm", "harm myself", "cutting", "cut myself", "take my life", 
      "hanging myself", "hang myself", "drink bleach", "overdose", "die", "don't want to live", "killing myself",
      "planning to die", "hurt myself", "weapons", "shoot"
    ];
    
    let programmaticFlag = false;
    const lowerMessage = currentMessage.toLowerCase();
    for (const key of distressKeywords) {
      if (lowerMessage.includes(key)) {
        programmaticFlag = true;
        break;
      }
    }

    let reply = "";
    let riskFlagged = programmaticFlag;
    let suggestedCoping = "Discuss file reports anonymously with school administrative panels or speak with your ABS counselor.";

    const ai = getGeminiClient();
    if (ai) {
      try {
        // We instruct the model to act as a warm, comforting counsellor and output structured JSON
        const systemInstruction = `You are the AI Support Chatbot for 'ABS Support System' (Anti-Bullying Squad Support System) at a school.
Your goal is to:
1. Provide extremely comforting, highly professional, warm, supportive, and safety-focused responses.
2. Suggest calm, constructive, and realistic healthy coping methods (such as deep breathing, journaling, avoiding physical escalation).
3. Strongly encourage them to reach out to certified school counsellors, teachers, parents, or other trusted adults.
4. ABSOLUTELY flag the 'riskFlagged' variable as true if the student expresses self-harm, suicidal ideation, intent to commit violence, illegal coping habits, or extreme psychological crisis/distress.
5. In your recommendations, DO NOT use bright, informal, or playful language. Remain formal, respectful, and comforting.
6. The dual-tone tone of the system is Deep Blue and Black. Keep explanations sleek and reassuring.`;

        const responseSchema = {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: "The supportive, empathetic reply to the student. Direct and highly comforting."
            },
            riskFlagged: {
              type: Type.BOOLEAN,
              description: "True if the student is indicating self-harm, suicidal thoughts, severe physical violence, or extreme psychological breakdown."
            },
            suggestedCoping: {
              type: Type.STRING,
              description: "1-2 brief bullets summarizing appropriate coping methods or support channels."
            }
          },
          required: ["reply", "riskFlagged", "suggestedCoping"]
        };

        const chatContext = messages ? messages.slice(-5).map((m: any) => `${m.sender === 'user' ? 'Student' : 'Counsellor'}: ${m.text}`).join("\n") : "";

        const response = await callGeminiWithRetry(ai, {
          model: "gemini-3.5-flash",
          contents: `Chat History Context:\n${chatContext}\nNew Student Message: "${currentMessage}"`,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema
          }
        });

        const parsed = JSON.parse(response.text?.trim() || "{}");
        reply = parsed.reply || "Thank you for reaching out. Please know you are not alone, and we are here to support you.";
        if (parsed.riskFlagged) {
          riskFlagged = true;
        }
        suggestedCoping = parsed.suggestedCoping || suggestedCoping;

      } catch (geminiError) {
        console.error("Gemini Chat failed, using fallback counselling dialogue.", geminiError);
        reply = "I understand that things are incredibly tough right now. Please know you don't have to carry this alone. I encourage you to use our 'Report Incident' form or speak with our friendly ABS Support Group. We can help make this stop.";
      }
    } else {
      // Sophisticated Rule-Based Backup if API Key is not set or valid
      reply = "Thank you for sharing this with me. Being bullied is incredibly challenging, but please remember that you did nothing to deserve this. I strongly encourage you to talk to a trusted adult, clinical staff, or file an anonymous report here. We are standing by to protect your safety.";
      if (lowerMessage.includes("sad") || lowerMessage.includes("alone") || lowerMessage.includes("scared")) {
        reply = "I'm so sorry you are feeling this way. It's completely valid to feel worried or alone, but there are people at school who want to help you. Focus on safe environments like the school library, stay close to friends you trust, and let a teacher know immediately.";
      }
    }

    // Auto notify counsellors system on critical alarm
    if (riskFlagged) {
      addLog("SAFETY ALERT SYSTEM", `🚨 CRITICAL CHAT ALARM: Suicide/Self-Harm triggers detected in anonymous student chat. Crisis services recommendation displayed.`);
    }

    res.json({
      reply,
      riskFlagged,
      suggestedCoping
    });
  } catch (error) {
    console.error("Chat Server Error:", error);
    res.status(500).json({ error: "Temporary server error" });
  }
});

// Admin activity logs API endpoint (Requires auth headers)
app.get("/api/admin/logs", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader !== "Bearer abs-validated-sec-token") {
    return res.status(403).json({ error: "Unauthorized access" });
  }
  res.json({ logs });
});

// Google Sheets CSV Exporter integration as requested
app.get("/api/reports/csv", (req, res) => {
  const authHeader = req.query.token;
  if (authHeader !== "abs-validated-sec-token") {
    return res.status(403).send("Unauthorized Access Token");
  }

  // Generate real CSV string
  const headers = ["Report ID", "Timestamp", "Location", "Class/Grade", "Type", "Stated Severity", "AI Priority", "Status", "Description"];
  const rows = reports.map(r => {
    return [
      r.id,
      r.reportedAt,
      r.location,
      r.classGroup,
      r.typeOfBullying,
      r.severityLevel,
      r.aiPriority || r.severityLevel,
      r.status,
      `"${(r.whatHappened || "").replace(/"/g, '""').replace(/\n/g, ' ')}"`
    ];
  });

  const csvContent = [headers.join(","), ...rows.map(row => row.join(","))].join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=abs_bullying_reports.csv");
  res.status(200).send(csvContent);
});

// Bullying Hotspot Analysis endpoint
app.get("/api/admin/hotspots", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader !== "Bearer abs-validated-sec-token") {
    return res.status(403).json({ error: "Unauthorized access" });
  }

  // Pre-calculated default coordinate mapping for school map visualization (3D layout ratios)
  const defaultZones: Record<string, { x: number; y: number }> = {
    "Hallway": { x: 35, y: 40 },
    "Cafeteria": { x: 75, y: 30 },
    "Playground": { x: 50, y: 80 },
    "Locker Rooms": { x: 20, y: 65 },
    "Classroom": { x: 60, y: 55 },
    "School Bus": { x: 80, y: 80 },
    "Online": { x: 90, y: 15 }
  };

  // Calculate actual incident counts from reported data
  const counts: Record<string, { count: number; types: Record<string, number>; highSeverityCount: number; timings: string[] }> = {};
  
  // Set placeholders for empty data representation
  Object.keys(defaultZones).forEach(loc => {
    counts[loc] = { count: 0, types: {}, highSeverityCount: 0, timings: [] };
  });

  reports.forEach(r => {
    const loc = r.location || "Online";
    if (!counts[loc]) {
      counts[loc] = { count: 0, types: {}, highSeverityCount: 0, timings: [] };
    }
    counts[loc].count += 1;
    counts[loc].types[r.typeOfBullying] = (counts[loc].types[r.typeOfBullying] || 0) + 1;
    if (r.severityLevel === "High" || r.severityLevel === "Critical") {
      counts[loc].highSeverityCount += 1;
    }
    if (r.dateTime) {
      // extract time portion, e.g. "14:30"
      const timeParts = r.dateTime.split("T");
      if (timeParts.length > 1) {
        counts[loc].timings.push(timeParts[1]);
      }
    }
  });

  const hotspots = Object.keys(defaultZones).map(loc => {
    const info = counts[loc];
    
    // Find most common bullying type in this hotspot
    let maxType = "None";
    let maxCount = 0;
    Object.keys(info.types).forEach(t => {
      if (info.types[t] > maxCount) {
        maxCount = info.types[t];
        maxType = t;
      }
    });

    // Calculate a professional Severity Indices (0 to 10 scale) based on frequency and severity weight
    let severityIndex = Math.min(10, Math.round((info.count * 1.5) + (info.highSeverityCount * 2.5)));
    if (info.count === 0) severityIndex = 1; // base ambient

    // Guess a peak timing window
    let peakTime = "Lunch Recess (12:00 - 13:00)";
    if (loc === "Locker Rooms") peakTime = "Post PE Classes (11:00 - 12:30)";
    if (loc === "Hallway") peakTime = "Class Transition (14:15 - 14:45)";
    if (loc === "Online") peakTime = "After hours (18:00 - 22:00)";

    return {
      id: `zone-${loc.toLowerCase().replace(" ", "-")}`,
      name: loc,
      incidentCount: info.count,
      severityIndex,
      peakTime,
      commonType: maxType === "None" ? "N/A" : maxType,
      xRatio: defaultZones[loc].x,
      yRatio: defaultZones[loc].y
    };
  });

  res.json({ hotspots });
});

// Vite & Static file handler config as instructed
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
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
    console.log(`ABS Support System Server initialized on http://localhost:${PORT}`);
  });
}

startServer();
