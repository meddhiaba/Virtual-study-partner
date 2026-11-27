import { describe, expect, it } from "vitest";
import {
  isSafePublicUrl,
  parseGitHubRepoUrl,
  validateMermaidSyntax,
} from "@/lib/security/url-guard";

describe("SSRF Guard, GitHub Parser & Mermaid Validator", () => {
  it("blocks private, loopback, metadata, and non-HTTPS URLs", () => {
    expect(isSafePublicUrl("http://example.com")).toBe(false);
    expect(isSafePublicUrl("https://localhost:3000")).toBe(false);
    expect(isSafePublicUrl("https://127.0.0.1/admin")).toBe(false);
    expect(isSafePublicUrl("https://169.254.169.254/latest/meta-data")).toBe(false);
    expect(isSafePublicUrl("https://10.0.0.5/internal")).toBe(false);
    expect(isSafePublicUrl("https://192.168.1.1")).toBe(false);
    expect(isSafePublicUrl("https://github.com/vercel/next.js")).toBe(true);
  });

  it("parses valid GitHub repository URLs safely", () => {
    expect(parseGitHubRepoUrl("https://github.com/meddhiaba/Virtual-study-partner.git")).toEqual({
      owner: "meddhiaba",
      repo: "Virtual-study-partner",
    });
    expect(parseGitHubRepoUrl("https://gitlab.com/user/repo")).toBeNull();
  });

  it("validates Mermaid diagram headers and blocks script injection", () => {
    expect(validateMermaidSyntax("flowchart TD\n  A --> B").valid).toBe(true);
    expect(validateMermaidSyntax("flowchart TD\n  A[<script>alert(1)</script>]").valid).toBe(
      false
    );
    expect(validateMermaidSyntax("unknownDiagram\n  A --> B").valid).toBe(false);
  });
});
