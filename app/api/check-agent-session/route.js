import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import Agent from "@/models/Agent";
import dbConnect from "@/lib/dbConnect";

export async function GET() {
  await dbConnect();

  const token = cookies().get("agent_token")?.value;

  if (!token) {
    return NextResponse.json({ status: "no_session" });
  }

  const agentId = token.split("_")[1];
  const agent = await Agent.findById(agentId);

  if (!agent) {
    return NextResponse.json({ status: "no_session" });
  }

  return NextResponse.json({
    status: "success",
    permissions: agent.permissions || [],
  });
}
