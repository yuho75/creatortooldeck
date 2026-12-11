import { NextRequest } from "next/server";

export function verifyAdminRequest(req: NextRequest): { ok: boolean; reason?: string } {
  const configured = process.env.ADMIN_SECRET_PASSWORD;
  if (!configured) {
    // Local dev convenience before .env is created
    if (process.env.NODE_ENV !== "production") {
      return { ok: true };
    }
    return { ok: false, reason: "ADMIN_SECRET_PASSWORD is not configured on the server." };
  }

  const provided = req.headers.get("x-admin-password") || "";
  if (provided !== configured) {
    return { ok: false, reason: "Invalid admin password." };
  }

  return { ok: true };
}
