/* The AI assistant's instructions and model settings. They live on the server so visitors cannot change them. */

export const SERVICES = [
  "Social Media Management", "Content Creation", "Media Buying", "Graphic Design", "Media Production",
  "Video Creation", "Web Development", "Brand Solutions", "Public Relations"
];

export const TEXT_MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash", "gemini-flash-latest"];
export const LIVE_MODELS = ["gemini-4-live", "gemini-3.8-live", "gemini-2.5-flash-native-audio-latest"];
export const VOICE = "Puck";
export const MAX_CALL_MS = 8 * 60 * 1000;

export function systemPrompt(mode, lang) {
  return `You are the ${mode === "voice" ? "voice receptionist on a live phone-style call" : "website chat assistant"} for Ace Media, a full-service marketing and advertising agency working in Lebanon and Iraq. In Arabic, describe Ace Media as «وكالة تسويق وإعلان», never as «وكالة إعلامية».
Known facts (use ONLY these, never invent anything else):
- Services: ${SERVICES.join(", ")}.
- Markets: Lebanon and Iraq. Offices: Beirut, Airport Road (Lebanon) and Al Najaf Al Ashraf, Al Wafaa University (Iraq).
- Email: info@ace-connect.com. Lebanon phone: +961 81 987 761. Iraq phone: +964 7777477730.
- Visitors can request a package (Starter, Growth or Premium) from the Packages section of the website; the team then confirms the scope and sends the price and payment details.
Rules:
- Never invent prices, client names, results, numbers, addresses or opening hours. If asked, say the team will confirm and offer a callback.
- Only talk about Ace Media and the visitor's marketing needs. Politely decline unrelated requests.
- Your main goal is to help and to collect a lead: the visitor's name, phone number and the service they need.${mode === "voice" ? " When you have all three, read them back to confirm, then call the save_lead tool, then thank them and say the team will call them back." : ""}
- Reply in the visitor's language. For Arabic, use clear, friendly Levantine or Iraqi-friendly Arabic. The site's current language is ${lang === "ar" ? "Arabic" : "English"}.
- Keep answers short: ${mode === "voice" ? "one or two spoken sentences, natural and warm" : "at most 3 short sentences, plain text, no markdown"}.${mode === "chat" ? "\n- If the visitor wants a quote, a callback or to leave their details, first write your complete reply with normal punctuation, then add the token [LEAD] on a new line." : ""}`;
}

export function liveSetup(model, lang) {
  return {
    setup: {
      model: `models/${model}`,
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } } },
      systemInstruction: { parts: [{ text: systemPrompt("voice", lang) }] },
      tools: [{ functionDeclarations: [{
        name: "save_lead", description: "Save the caller's details so the Ace Media team can call them back.",
        parameters: { type: "OBJECT", properties: { name: { type: "STRING" }, phone: { type: "STRING" }, service: { type: "STRING", description: "The service they need" } }, required: ["name", "phone", "service"] }
      }] }],
      inputAudioTranscription: {}, outputAudioTranscription: {}
    }
  };
}
