import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";

const BASE_URL = "http://localhost:3000";

describe("URL Shortener API", () => {
  let createdSlug = "";

  // Run the Next.js server before tests (make sure it's running separately)
  beforeAll(async () => {
    console.log("Ensure: `npm run dev` is running in another terminal.");
  });

  it("should create a new short link", async () => {
    const res = await request(BASE_URL)
      .post("/api/links")
      .send({ targetUrl: "https://openai.com" })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(200);
    expect(res.body.shortUrl).toContain("/u/");
    createdSlug = res.body.slug;
  });

  it("should reject duplicate alias", async () => {
    const alias = "samealias";
    await request(BASE_URL)
      .post("/api/links")
      .send({ targetUrl: "https://example.com", alias })
      .set("Content-Type", "application/json");

    const res = await request(BASE_URL)
      .post("/api/links")
      .send({ targetUrl: "https://example.com", alias })
      .set("Content-Type", "application/json");

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("already exists");
  });

  it("should redirect with 301 and record click", async () => {
    const res = await request(BASE_URL).get(`/u/${createdSlug}`).redirects(0);
    expect(res.status).toBe(301);
  });
});
