const axios = require("axios");
require("dotenv").config();

async function listModels() {
  try {
    const res = await axios.get(
      `https://generativelanguage.googleapis.com/v1/models?key=${process.env.GEMINI_API_KEY}`
    );

    console.log("AVAILABLE MODELS:\n");
    res.data.models.forEach(m => console.log(m.name));

  } catch (err) {
    console.error(err.response?.data || err.message);
  }
}

listModels();
