import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiClient, ApiError } from "./apiClient";

describe("apiClient", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns parsed JSON for successful responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    }));

    const response = await apiClient<{ success: boolean }>("/health");

    expect(response).toEqual({ success: true });
    expect(fetch).toHaveBeenCalledWith("http://localhost:8080/api/health", expect.any(Object));
  });

  it("adds a bearer token from local storage when present", async () => {
    window.localStorage.setItem("oss-auth-token", "test-token");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
      json: async () => undefined,
    }));

    await apiClient<void>("/models", { method: "DELETE" });

    const [, options] = vi.mocked(fetch).mock.calls[0];
    expect((options?.headers as Headers).get("Authorization")).toBe("Bearer test-token");
  });

  it("throws ApiError with backend validation details", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ message: "Validation failed", details: ["email: Email must be valid"] }),
    }));

    await expect(apiClient("/auth/login")).rejects.toMatchObject<ApiError>({
      status: 400,
      message: "Validation failed",
      details: ["email: Email must be valid"],
    });
  });
});
