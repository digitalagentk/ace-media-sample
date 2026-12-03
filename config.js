/* Site settings. The API key is injected at deploy time from a GitHub secret (see .github/workflows/pages.yml).
   It is never stored in this repository. For a local test, temporarily replace the placeholder (do not commit it). */
window.ACE_CONFIG = {
  geminiKey: "__GEMINI_API_KEY__",
  liveModel: "gemini-4-live",
  textModels: ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash", "gemini-flash-latest"], // tried in order
  liveModels: ["gemini-4-live", "gemini-3.8-live", "gemini-2.5-flash-native-audio-latest"],
  voice: "Puck"
};
