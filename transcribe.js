// Transcribe an audio/video file with Sarvam speech to text.
// Usage: node --env-file=.env transcribe.js <file> [language_code]
const fs = require("fs");
const { SarvamAIClient } = require("sarvamai");

const [file, language = "unknown"] = process.argv.slice(2);
if (!file) {
  console.error("Usage: node --env-file=.env transcribe.js <file> [language_code]");
  process.exit(1);
}
if (!process.env.SARVAM_API_KEY) {
  console.error("SARVAM_API_KEY is not set (run with --env-file=.env).");
  process.exit(1);
}

const client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY });

client.speechToText
  .transcribe({
    file: fs.createReadStream(file),
    model: "saaras:v4",
    language_code: language, // "unknown" = auto-detect
  })
  .then((res) => {
    console.log("Language:", res.language_code);
    console.log("Transcript:", res.transcript);
  })
  .catch((err) => {
    console.error("Transcription failed:", err.statusCode ?? "", err.message);
    process.exit(1);
  });
