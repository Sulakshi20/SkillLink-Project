import { apiClient } from "../api-client";
import { User, AuthToken } from "../types";

// FastAPI 422 usually returns: { detail: [{loc, msg, type}, ...] } OR { detail: "..." }
function parseApiError(err: any): string {
  const data = err?.response?.data;

  // 422 from FastAPI Pydantic
  if (data?.detail && Array.isArray(data.detail)) {
    return data.detail
      .map((d: any) => {
        const loc = Array.isArray(d.loc) ? d.loc.join(".") : "";
        return loc ? `${loc}: ${d.msg}` : d.msg;
      })
      .join(" | ");
  }

  // string detail
  if (typeof data?.detail === "string") return data.detail;

  // fallback
  return err?.message || "Request failed. Please try again.";
}

export const authService = {
  /**
   * Register a new user
   *
   * IMPORTANT:
   * Some API client wrappers accidentally send objects as form-data / urlencoded.
   * We explicitly force JSON here to avoid 422.
   */
  async register(data: {
    full_name: string;
    email: string;
    password: string;
    role: "job_seeker" | "employer" | "institution" | "admin";
  }): Promise<User> {
    try {
      // Force JSON explicitly (prevents wrong content-type)
      return await apiClient.post<User>(
        "/api/auth/register",
        data,
        {
          headers: {
            "Content-Type": "application/json",
          },
        } as any
      );
    } catch (err: any) {
      throw new Error(parseApiError(err));
    }
  },

  /**
   * Login with email and password
   * Backend expects x-www-form-urlencoded fields: username, password
   */
  async login(email: string, password: string): Promise<AuthToken> {
    try {
      return await apiClient.postForm<AuthToken>("/api/auth/login", {
        username: email,
        password,
      });
    } catch (err: any) {
      throw new Error(parseApiError(err));
    }
  },

  /**
   * Get current user
   */
  async getMe(): Promise<User> {
    try {
      return await apiClient.get<User>("/api/auth/me");
    } catch (err: any) {
      throw new Error(parseApiError(err));
    }
  },
};
