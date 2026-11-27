
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

dotenv.config();
console.log(
    "Gemini API Key Loaded:",
    Boolean(process.env.GEMINI_API_KEY)
);

const app = express();

app.use(cors());
app.use(express.json());
// Serve frontend files
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.use("/images", express.static(path.join(__dirname, "images")));
app.use("/jarvis", express.static(path.join(__dirname, "jarvis")));

app.get("/style.css", (req, res) => {
    res.sendFile(path.join(__dirname, "style.css"));
});

app.get("/chatbot.js", (req, res) => {
    res.sendFile(path.join(__dirname, "chatbot.js"));
});

app.post("/chat", async (req, res) => {
    try {
        const { chatHistory } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                error: "Gemini API key is not configured"
            });
        }

        if (!Array.isArray(chatHistory) || chatHistory.length === 0) {
            return res.status(400).json({
                error: "Chat history is missing"
            });
        }

        const contents = chatHistory.map((message) => ({
            role: message.role === "model" ? "model" : "user",
            parts: message.parts
        }));

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": process.env.GEMINI_API_KEY
                },
                body: JSON.stringify({
                    contents: contents
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            console.error("Gemini API error:", data);
            return res.status(response.status).json({
                error: data.error?.message || "Gemini API request failed"
            });
        }

        res.json(data);

    } catch (error) {
        console.error("Server error:", error);

        res.status(500).json({
            error: "Internal server error"
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
