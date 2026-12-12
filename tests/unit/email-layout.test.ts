import { describe, expect, it } from "vitest";
import { emailHtml, emailText, LOGO_CID, type EmailContent } from "@/lib/email/layout";

const c: EmailContent = {
  subject: "Hi", preview: "Preview line", name: "Lions <FC>", heading: "Welcome",
  paragraphs: ["Tom & Jerry's club"], steps: ["Click", "Choose"],
  cta: { label: "Set your password", url: "https://x.test/invite/abc?a=1&b=2" }, note: "7 days", reason: "Because",
};

describe("email layout", () => {
  it("escapes app text, shows the logo, greeting, steps and button", () => {
    const h = emailHtml(c);
    expect(h).toContain(`cid:${LOGO_CID}`);
    expect(h).toContain("Hello Lions &lt;FC&gt;,");
    expect(h).toContain("Tom &amp; Jerry&#39;s club");
    expect(h).not.toContain("<FC>");
    expect(h).toContain("What to do next");
    expect(h).toContain('href="https://x.test/invite/abc?a=1&amp;b=2"');
  });
  it("no name: plain Hello; no steps: no steps block", () => {
    const h = emailHtml({ ...c, name: undefined, steps: undefined });
    expect(h).toContain("Hello,");
    expect(h).not.toContain("What to do next");
  });
  it("plain text has the link and numbered steps, unescaped", () => {
    const t = emailText(c);
    expect(t).toContain("Hello Lions <FC>,");
    expect(t).toContain("1. Click\n2. Choose");
    expect(t).toContain("Set your password: https://x.test/invite/abc?a=1&b=2");
  });
});

describe("email logo", () => {
  it("a public https site hosts the logo; localhost attaches it", async () => {
    const { hostedLogo } = await import("@/lib/email/layout");
    expect(hostedLogo("https://portal.example.com/")).toBe("https://portal.example.com/email-logo.png");
    expect(hostedLogo("http://localhost:3000")).toBeNull();
    expect(hostedLogo("https://localhost:3000")).toBeNull();
    expect(emailHtml(c, "https://portal.example.com/jns_logo.png")).toContain('src="https://portal.example.com/jns_logo.png"');
  });
});
