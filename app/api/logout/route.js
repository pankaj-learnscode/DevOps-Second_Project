import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ message: "Agent logged out" });

  // ❗ Delete token correctly
  response.cookies.set("agent_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: new Date(0),
    path: "/",   // MUST match login cookie path
  });

  return response;
}
