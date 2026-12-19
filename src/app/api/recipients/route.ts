/**
 * App wiring only: geo -> officials-directory + datacenters. No business logic here.
 * Receives the street address only; the sender's name and email never reach the server.
 */
import { NextResponse } from "next/server";
import { AddressNotFoundError, locate } from "@/modules/geo";
import { findRecipients, stateName } from "@/modules/officials-directory";
import { nearbySites } from "@/modules/datacenters";
import { UpstreamError, log } from "@/shared";

export async function POST(req: Request) {
  let address = "";
  try {
    const body = (await req.json()) as { address?: unknown };
    address = typeof body.address === "string" ? body.address.slice(0, 300) : "";
  } catch {
    return NextResponse.json({ error: "Send a JSON body with an address." }, { status: 400 });
  }
  if (!address.trim()) return NextResponse.json({ error: "Enter your street address." }, { status: 400 });

  try {
    const location = await locate(address);
    const [recipients, datacenters] = await Promise.all([
      findRecipients(location),
      Promise.resolve(nearbySites(location.lat, location.lon)),
    ]);
    log("app", "info", "packet_built", { state: location.state, recipients: recipients.length, dc: datacenters.count });
    return NextResponse.json({
      location: { matchedAddress: location.matchedAddress, state: location.state, stateName: stateName(location.state) },
      recipients,
      datacenters,
    });
  } catch (err) {
    if (err instanceof AddressNotFoundError) return NextResponse.json({ error: err.message }, { status: 422 });
    if (err instanceof UpstreamError) {
      log("app", "error", "upstream_failed", { service: err.service });
      return NextResponse.json({ error: "The address lookup service is not responding. Please try again in a minute." }, { status: 503 });
    }
    log("app", "error", "unexpected", { error: String(err) });
    return NextResponse.json({ error: "Something went wrong on our side." }, { status: 500 });
  }
}
