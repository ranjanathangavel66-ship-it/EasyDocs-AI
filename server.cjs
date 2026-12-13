


const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.post("/api/analyze", async (req, res) => {
  try {
    const { documentText, language } = req.body;

    if (!documentText || !documentText.trim()) {
      return res.status(400).json({
        error: "Document text is missing."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing in .env file");
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze this document in ${language || "English"}.

Include:
1. Simple Summary
2. Important Points
3. Dates and Deadlines
4. Amounts and Fees
5. Required Actions
6. Important Warnings

Document:
${documentText}`
    });

    res.json({
      result: response.text
    });

  } catch (error) {
    console.error("GEMINI ERROR:", error.message);

    res.status(500).json({
      error: error.message || "AI analysis failed."
    });
  }
});

app.listen(5000, () => {
  console.log("EasyDocs AI server running on port 5000");
});
