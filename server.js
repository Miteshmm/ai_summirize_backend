// // groq code

// const express = require("express");
// const multer = require("multer");
// const cors = require("cors");
// const pdfParse = require("pdf-parse");
// const axios = require("axios");
// require("dotenv").config();

// // --------------------
// const app = express();
// const PORT = 3000;

// app.use(cors());
// app.use(express.json());

// // --------------------
// const upload = multer({
//   storage: multer.memoryStorage(),
//   limits: { fileSize: 20 * 1024 * 1024 } // 20MB
// });

// // --------------------
// app.get("/", (req, res) => {
//   res.send("Backend is running");
// });

// // --------------------
// app.post("/summarize", upload.single("pdfFile"), async (req, res) => {
//   try {
//     console.log("PDF Received");

//     if (!req.file) {
//       return res.status(400).json({ error: "No file uploaded" });
//     }

//     // Extract text from PDF
//     const data = await pdfParse(req.file.buffer);
//     const text = data.text;

//     if (!text || text.trim().length === 0) {
//       return res.status(400).json({ error: "No readable text in PDF" });
//     }

//     console.log("Sending to Groq...");

//     // --------------------
//     // GROQ AI REQUEST
//     // --------------------
//     const response = await axios.post(
//       "https://api.groq.com/openai/v1/chat/completions",
//       {
//         model: "llama-3.1-8b-instant",
//         messages: [
//           {
//             role: "user",
//             content: `Summarize this document in clear bullet points:\n\n${text}`
//           }
//         ]
//       },
//       {
//         headers: {
//           "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
//           "Content-Type": "application/json"
//         }
//       }
//     );

//     const summary = response.data.choices[0].message.content;

//     console.log("Summary generated");

//     res.json({ summary });

//   } catch (err) {
//     console.error(err.response?.data || err.message);
//     res.status(500).json({ error: "Groq API Error" });
//   }
// });

// // --------------------
// app.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });




// oper router code

const express = require("express");
const multer = require("multer");
const cors = require("cors");
const pdfParse = require("pdf-parse");
const axios = require("axios");
require("dotenv").config();

// ----------------------------
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ----------------------------
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB
});

// ----------------------------
app.get("/", (req, res) => {
  res.send("Backend is running");
});

// ----------------------------
app.post("/summarize", upload.single("pdfFile"), async (req, res) => {
  try {
    console.log("PDF Received");

    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Extract text from PDF
    const data = await pdfParse(req.file.buffer);

    // 🔹 Trim text to avoid token explosion
    const text = data.text.slice(0, 12000);

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "No readable text in PDF" });
    }

    console.log("Sending to OpenRouter (Kimi)...");

    // ----------------------------
    // OPENROUTER + KIMI REQUEST
    // ----------------------------
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "moonshotai/kimi-k2",
        max_tokens: 2000,     // ✅ FIX
        temperature: 0.3,
        messages: [
          {
            role: "user",
            content: `Summarize this document in clear bullet points:\n\n${text}`
          }
        ]
      },
      {
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "PDF Summarizer"
        }
      }
    );

    const summary = response.data.choices[0].message.content;

    console.log("Summary generated");

    res.json({ summary });

  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "OpenRouter API Error" });
  }
});

// ----------------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
