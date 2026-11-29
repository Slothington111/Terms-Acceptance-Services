import { localFirst, cloudOnly } from "./model";

export type Flag = { category: string; severity: "low" | "medium" | "high"; quote: string; plainEnglish: string };
export type Analysis = { summary: string; risk: "low" | "medium" | "high"; flags: Flag[]; ranOn: "on-device" | "cloud" };

const LOCAL_LIMIT = 6000; // characters; tune after testing
const CLOUD_LIMIT = 150000;

const PROMPT = `You explain privacy policies and terms of service to everyday people.
Return ONLY valid JSON, no markdown, in exactly this shape:
{"summary":"3-5 plain English sentences","risk":"low|medium|high","flags":[{"category":"data_selling|third_party_sharing|tracking|sensitive_data|auto_renewal|arbitration|retention|children|policy_changes","severity":"low|medium|high","quote":"a short exact quote from the text","plainEnglish":"what this means for the user"}]}
Only flag things that are actually in the text.
The summary must name the specific practices you found (for example selling data, auto-renewal, arbitration), not a generic description.
TEXT:
`;

function parse(raw: string) {
  const m = raw.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("No JSON in response");
  return JSON.parse(m[0]);
}

async function run(model: typeof cloudOnly, text: string) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await model.generateContent(PROMPT + text);
      return parse(res.response.text());
    } catch (e) {
      if (attempt === 1) throw e;
    }
  }
}

async function nanoReady() {
  try {
    return (
      (await (window as any).LanguageModel?.availability({
        expectedInputs: [{ type: "text", languages: ["en"] }],
        expectedOutputs: [{ type: "text", languages: ["en"] }],
      })) === "available"
    );
  } catch {
    return false;
  }
}

export async function analyzePolicy(text: string): Promise<Analysis> {
  if (text.length <= LOCAL_LIMIT && (await nanoReady())) {
    try {
      const data = await run(localFirst, text);
      return { ...data, ranOn: "on-device" };
    } catch {
      // fall through to cloud
    }
  }
  const data = await run(cloudOnly, text.slice(0, CLOUD_LIMIT));
  return { ...data, ranOn: "cloud" };
}