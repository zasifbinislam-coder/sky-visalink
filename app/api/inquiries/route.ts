import { NextResponse } from "next/server";
import { addInquiry, type InquirySource, type InquiryVisaType } from "@/lib/store";
import { sendEmail, inquiryAdminEmail } from "@/lib/email";
import { clientIp, rateLimited } from "@/lib/ratelimit";

export const runtime = "nodejs";

const ADMIN_EMAIL = process.env.INQUIRY_ADMIN_EMAIL || "zasifbinislam@gmail.com";

const VALID_TYPES: InquiryVisaType[] = [
  "tourist",
  "student",
  "business",
  "work",
  "general",
];
const VALID_SOURCES: InquirySource[] = [
  "quick-inquiry",
  "contact-form",
  "country-detail",
  "book-consultant",
];

/** Trim and bound a free-text field so one request can't bloat storage. */
function field(v: unknown, max: number): string | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  const s = String(v).trim().slice(0, max);
  return s || undefined;
}

export async function POST(req: Request) {
  if (rateLimited(`inq:${clientIp(req)}`, 6, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 },
    );
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const visaType = (body.visaType as InquiryVisaType) ?? "general";
  if (!VALID_TYPES.includes(visaType)) {
    return NextResponse.json(
      { error: "Invalid visaType" },
      { status: 400 },
    );
  }
  const source = (body.source as InquirySource) ?? "contact-form";
  if (!VALID_SOURCES.includes(source)) {
    return NextResponse.json({ error: "Invalid source" }, { status: 400 });
  }

  const name = field(body.name, 120) ?? "";
  const phone = field(body.phone, 30) ?? "";
  if (!name || !phone) {
    return NextResponse.json(
      { error: "Name and phone are required" },
      { status: 400 },
    );
  }
  const num = (v: unknown, max: number): number | undefined => {
    const n = typeof v === "number" ? v : v ? Number(v) : NaN;
    return Number.isFinite(n) && n >= 0 && n <= max ? n : undefined;
  };

  let item;
  try {
    item = await addInquiry({
      visaType,
      source,
      name,
      phone,
      email: field(body.email, 160),
      country: field(body.country, 80),
      countrySlug: field(body.countrySlug, 80),
      passport: field(body.passport, 80),
      travellers: num(body.travellers, 100),
      travelDate: field(body.travelDate, 40),
      travelClass: field(body.travelClass, 40),
      estimatePrice: num(body.estimatePrice, 1e9),
      purpose: field(body.purpose, 300),
      message: field(body.message, 3000),
    });
  } catch (err) {
    // Never tell the visitor "received" if nothing was stored.
    console.error("[/api/inquiries] could not store inquiry:", err);
    return NextResponse.json(
      {
        error:
          "We could not record your inquiry right now. Please call or WhatsApp us.",
      },
      { status: 503 },
    );
  }

  // Admin notification is best-effort (the inquiry is already stored), but we
  // await it so the serverless function isn't frozen mid-send.
  await sendEmail({
    to: ADMIN_EMAIL,
    subject: `🆕 ${visaType} inquiry · ${name} · ${phone}`,
    html: inquiryAdminEmail({
      id: item.id,
      name,
      phone,
      email: item.email ?? null,
      visaType,
      source,
      country: item.country ?? null,
      passport: item.passport ?? null,
      travellers: item.travellers ?? null,
      travelDate: item.travelDate ?? null,
      travelClass: item.travelClass ?? null,
      purpose: item.purpose ?? null,
      message: item.message ?? null,
    }),
  }).catch((err) => console.error("[/api/inquiries] email:", err));

  return NextResponse.json({ ok: true, id: item.id }, { status: 201 });
}
