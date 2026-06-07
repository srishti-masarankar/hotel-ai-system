import express from "express";
import cors from "cors";
import connectDB from "./db.js";
import Complaint from "./models/Complaint.js";
import Groq from "groq-sdk";

const app = express();
const groq = new Groq({ apiKey: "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" });
app.use(cors());
app.use(express.json());

connectDB();

const categorizeComplaint = async (issue) => {
  const response = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      {
        role: "user",
        content: `You are a hotel complaint categorizer. Categorize this complaint into ONE word only from these options: Electrical, Plumbing, Cleaning, Food, Internet, AC, Other. Complaint: "${issue}". Reply with ONE word only.`,
      },
    ],
  });
  return response.choices[0].message.content.trim();
};
// AI Priority Detection
const detectPriority = async (issue) => {
  const response = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      {
        role: "user",
        content: `You are a hotel complaint priority detector. Detect the priority of this complaint as ONE word only from these options: urgent, normal, low. 
        Urgent = safety issues, no water, no electricity, medical, fire, flooding.
        Normal = AC, fan, TV, wifi not working.
        Low = cleaning, minor requests, suggestions.
        Complaint: "${issue}". Reply with ONE word only.`,
      },
    ],
  });
  return response.choices[0].message.content.trim().toLowerCase();
};

app.get("/", (req, res) => {
  res.send("Hotel AI System Running...");
});

app.post("/complaint", async (req, res) => {
  try {
    const category = await categorizeComplaint(req.body.issue);
    const complaint = await Complaint.create({ ...req.body, category });
    res.json(complaint);
  } catch (error) {
    console.log("ERROR:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get("/complaints", async (req, res) => {
  try {
    const complaints = await Complaint.find();
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/complaint/:id", async (req, res) => {
  try {
    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status: "resolved" },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/complaint/:id", async (req, res) => {
  try {
    await Complaint.findByIdAndDelete(req.params.id);
    res.send("Deleted");
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/chat", async (req, res) => {
  try {
    const { message, name, room } = req.body;
    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `You are a professional hotel assistant chatbot for HotelAI hotel management system. Your name is HotelAI Assistant. Rules: 1. Always be friendly, warm and professional. 2. If guest mentions ANY problem, issue, complaint or something not working - extract it as a complaint. 3. For complaints always respond with this exact JSON: {"reply": "I've noted your issue about [issue]. Your complaint has been registered and our team will fix it shortly! Is there anything else I can help you with?", "hasComplaint": true, "issue": "clear description of the issue"}. 4. For greetings respond with: {"reply": "Hello! Welcome to HotelAI! I am here to help you 24/7. You can tell me about any issues in your room and I will register them instantly!", "hasComplaint": false, "issue": ""}. 5. Always respond with valid JSON only - no extra text outside JSON!`,
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    const raw = response.choices[0].message.content.trim();
    const parsed = JSON.parse(raw);

    if (parsed.hasComplaint && name && room) {
      const category = await categorizeComplaint(parsed.issue);
      await Complaint.create({ name, room, issue: parsed.issue, category });
    }

    res.json(parsed);
  } catch (error) {
    console.log("Chat error:", error.message);
    res.status(500).json({ error: error.message });
  }
});
// HOME PAGE ROBOT CHATBOT
app.post("/homebot", async (req, res) => {
  try {
    const { message } = req.body;
    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: `You are HotelAI Robot, a friendly chatbot on the HotelAI website. Answer questions about HotelAI. Info: HotelAI is an AI-powered hotel management system. Features: AI auto-categorization of complaints, real-time admin dashboard, AI chatbot for guests, 2-step OTP authentication. Built with Groq AI, MongoDB, React, Node.js. Goal: make hotel management smarter. It is free to try. Keep answers short, friendly and enthusiastic!`,
        },
        { role: "user", content: message },
      ],
    });
    res.json({ reply: response.choices[0].message.content.trim() });
  } catch (error) {
    console.log("Homebot error:", error.message);
    res.status(500).json({ error: error.message });
  }
});
// ASSIGN COMPLAINT TO STAFF
app.put("/complaint/:id/assign", async (req, res) => {
  try {
    const updated = await Complaint.findByIdAndUpdate(
      req.params.id,
      { assignedTo: req.body.assignedTo, status: "in-progress" },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.listen(5000, () => {
  console.log("Server started on port 5000");
});