import type { Analysis } from "./analyzePolicy";

export const fakeAnalysis: Analysis = {
  summary:
    "This policy says the company may sell your personal information to advertisers and tracks your location and browsing activity. Your subscription renews automatically every month until you cancel. Disputes go to binding arbitration, and you give up the right to join a class action.",
  risk: "high",
  flags: [
    {
      category: "data_selling",
      severity: "high",
      quote: "We may sell your personal information to advertising partners.",
      plainEnglish: "The company can sell your personal data to other companies for advertising.",
    },
    {
      category: "auto_renewal",
      severity: "medium",
      quote: "Your subscription renews automatically each month until cancelled.",
      plainEnglish: "You keep getting charged every month until you cancel.",
    },
    {
      category: "arbitration",
      severity: "high",
      quote: "Any dispute must be resolved through binding arbitration, and you waive your right to a class action.",
      plainEnglish: "You give up the right to sue in court or join a group lawsuit.",
    },
    {
      category: "tracking",
      severity: "medium",
      quote: "We track your location and browsing activity.",
      plainEnglish: "The company monitors where you go and what you look at online.",
    },
  ],
  ranOn: "on-device",
};