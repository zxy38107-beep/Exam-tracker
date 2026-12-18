// Transcribe long audio/video (> 30 s) with Sarvam's batch speech-to-text API.
// Usage: node --env-file=.env transcribe-long.js <file> [language_code]
// Prints the transcript and saves it as transcripts/<file name>.txt.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { SarvamAIClient } = require("sarvamai");

const [file, language = "unknown"] = process.argv.slice(2);
if (!file) {
  console.error("Usage: node --env-file=.env transcribe-long.js <file> [language_code]");
  process.exit(1);
}
if (!process.env.SARVAM_API_KEY) {
  console.error("SARVAM_API_KEY is not set (run with --env-file=.env).");
  process.exit(1);
}

const client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY });

async function main() {
  const job = await client.speechToTextJob.createJob({
    model: "saaras:v4",
    languageCode: language, // "unknown" = auto-detect
  });
  console.log("Job:", job.jobId);

  await job.uploadFiles([file]);
  await job.start();
  const status = await job.waitUntilComplete();
  console.log("Status:", status.job_state);

  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "sarvam-"));
  await job.downloadOutputs(outDir);
  for (const name of fs.readdirSync(outDir)) {
    const result = JSON.parse(fs.readFileSync(path.join(outDir, name), "utf8"));
    fs.mkdirSync("transcripts", { recursive: true });
    const txtPath = path.join("transcripts", `${path.parse(file).name}.txt`);
    fs.writeFileSync(txtPath, result.transcript ?? "");
    console.log("Language:", result.language_code);
    console.log("Saved:", txtPath);
    console.log("Transcript:", result.transcript);
  }
}

main().catch((err) => {
  console.error("Batch transcription failed:", err.statusCode ?? "", err.message);
  process.exit(1);
});
