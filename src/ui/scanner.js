const RULES = [
  { category: "data_selling", severity: "high", label: "Sells your data",
    pattern: /\b(sell|selling|sold|rent)\b[^.]{0,100}\b(personal|your)\s+(information|data)|data brokers?/i,
    plainEnglish: "They may sell your personal information to other companies." },
  { category: "sensitive_data", severity: "high", label: "Sensitive data collected",
    pattern: /precise location|location data|biometric|voiceprint|facial geometry|health (data|information)|genetic/i,
    plainEnglish: "They collect very personal data, like your exact location or biometrics." },
  { category: "tracking", severity: "medium", label: "Tracks you",
    pattern: /fingerprint|web beacons?|session replay|track[^.]{0,40}(activity|behavior)|across[^.]{0,30}(websites|sites|apps)|do not track/i,
    plainEnglish: "They follow what you do, possibly on other sites and apps too." },
  { category: "third_party_sharing", severity: "medium", label: "Shared with other companies",
    pattern: /share[^.]{0,80}(third[- ]part|partners|affiliates|advertisers)/i,
    plainEnglish: "Your information is passed to other companies who can use it for their own purposes." },
  { category: "auto_renewal", severity: "medium", label: "Auto-renewal / no refunds",
    pattern: /automatically renew|auto-?renew|non-?refundable|free trial[^.]{0,80}(convert|paid)/i,
    plainEnglish: "You may be charged again automatically, and may not get your money back." },
  { category: "arbitration", severity: "medium", label: "Gives up your right to sue",
    pattern: /binding[^.]{0,20}arbitration|class action|waive[^.]{0,60}jury/i,
    plainEnglish: "You give up the right to go to court or join a class action lawsuit." },
  { category: "retention", severity: "medium", label: "Keeps your data forever",
    pattern: /indefinitely|retain[^.]{0,80}(after you (close|delete)|as long as)/i,
    plainEnglish: "They keep your data for a very long time, even after you leave." },
  { category: "children", severity: "medium", label: "Children's data",
    pattern: /(children|minors)[^.]{0,120}(collect|use)/i,
    plainEnglish: "They may collect data from kids." },
  { category: "policy_changes", severity: "low", label: "Can change terms anytime",
    pattern: /(change|modify|update)[^.]{0,60}(at any time|without (prior )?notice)/i,
    plainEnglish: "They can change the rules without telling you." }
];

const POINTS = { high: 3, medium: 2, low: 1 };

export function scanPolicy(text) {
  const sentences = text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);

  const flags = [];
  const seen = new Set();
  for (const s of sentences) {
    for (const r of RULES) {
      if (seen.has(r.category)) continue;
      if (r.pattern.test(s)) {
        seen.add(r.category);
        flags.push({
          category: r.category,
          severity: r.severity,
          label: r.label,
          quote: s.length > 220 ? s.slice(0, 220) + "..." : s,
          plainEnglish: r.plainEnglish
        });
      }
    }
  }

  const order = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => order[a.severity] - order[b.severity]);

  const score = flags.reduce((sum, f) => sum + POINTS[f.severity], 0);
  const risk = score >= 8 ? "high" : score >= 4 ? "medium" : "low";

  const highs = flags.filter((f) => f.severity === "high").map((f) => f.label.toLowerCase());
  let summary;
  if (flags.length === 0) {
    summary = "No common red flags found in this page's text.";
  } else {
    summary = "Quick scan found " + flags.length + " concern(s)." +
      (highs.length ? " Most serious: " + highs.join(", ") + "." : "");
  }

  return { summary, risk, flags, ranOn: "rules" };
}
