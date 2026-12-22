import { Router, type Request, type Response } from "express";
import { randomUUID } from "crypto";
import { supabase } from "@workspace/db";
import { requireAuth } from "../lib/auth.js";

const router = Router();

const PUBLIC_COLUMNS =
  "slug,name,destination,category,duration_text,nights,days,hotel_category,selling_price_inr,availability_confirmed,travel_start_date,travel_end_date,featured,status,hotels,itinerary,inclusions,exclusions,images";

function safeString(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function validPhone(value: unknown): boolean {
  return typeof value === "string" && /^[+\d][\d\s()-]{6,19}$/.test(value.trim());
}

router.get("/travel/packages", async (_req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("travel_packages")
    .select(PUBLIC_COLUMNS)
    .eq("status", "PUBLISHED")
    .eq("terms_approved", true)
    .order("supplier_price_usd", { ascending: true });

  if (error) {
    res.status(503).json({ error: "Travel packages are temporarily unavailable." });
    return;
  }
  res.json(data ?? []);
});

router.get("/travel/packages/:slug", async (req: Request, res: Response) => {
  const { data, error } = await supabase
    .from("travel_packages")
    .select(PUBLIC_COLUMNS)
    .eq("slug", req.params.slug)
    .eq("status", "PUBLISHED")
    .eq("terms_approved", true)
    .maybeSingle();

  if (error) {
    res.status(503).json({ error: "Package details are temporarily unavailable." });
    return;
  }
  if (!data) {
    res.status(404).json({ error: "Package not found." });
    return;
  }
  res.json(data);
});

router.post("/travel/enquiries", async (req: Request, res: Response) => {
  const name = safeString(req.body?.name, 120);
  const email = safeString(req.body?.email, 160).toLowerCase();
  const phone = safeString(req.body?.phone, 30);
  const packageSlug = safeString(req.body?.packageSlug, 120);
  const message = safeString(req.body?.message, 2000);
  const adults = Number(req.body?.adults);

  if (!name || !email.includes("@") || !validPhone(phone) || !Number.isInteger(adults) || adults < 2) {
    res.status(400).json({ error: "A valid name, email, phone and minimum two adults are required." });
    return;
  }

  const enquiryId = `ZEV-${randomUUID().slice(0, 8).toUpperCase()}`;
  const { error } = await supabase.from("travel_enquiries").insert({
    enquiry_id: enquiryId,
    package_slug: packageSlug || null,
    name,
    email,
    phone,
    adults,
    message,
  });
  if (error) {
    res.status(503).json({ error: "Your enquiry could not be saved. Please try WhatsApp." });
    return;
  }
  res.status(201).json({ enquiryId });
});

router.post("/travel/bookings", async (req: Request, res: Response) => {
  const packageSlug = safeString(req.body?.packageSlug, 120);
  const customerName = safeString(req.body?.customerName, 120);
  const email = safeString(req.body?.email, 160).toLowerCase();
  const phone = safeString(req.body?.phone, 30);
  const adults = Number(req.body?.adults);
  const travelDate = safeString(req.body?.travelDate, 10);

  if (!packageSlug || !customerName || !email.includes("@") || !validPhone(phone) || !Number.isInteger(adults) || adults < 2) {
    res.status(400).json({ error: "Please provide package, customer, contact and minimum two adults." });
    return;
  }

  const { data: pkg, error: packageError } = await supabase
    .from("travel_packages")
    .select("slug,status,availability_confirmed")
    .eq("slug", packageSlug)
    .eq("status", "PUBLISHED")
    .maybeSingle();
  if (packageError || !pkg) {
    res.status(404).json({ error: "Package is not available." });
    return;
  }
  if (!pkg.availability_confirmed) {
    res.status(409).json({ error: "Availability is not confirmed. Please request a quote." });
    return;
  }

  const bookingId = `ZLV-${randomUUID().slice(0, 8).toUpperCase()}`;
  const { error } = await supabase.from("travel_bookings").insert({
    booking_id: bookingId,
    package_slug: packageSlug,
    customer_name: customerName,
    email,
    phone,
    adults,
    travel_date: travelDate || null,
  });
  if (error) {
    res.status(503).json({ error: "Booking could not be saved. Please try again." });
    return;
  }
  res.status(201).json({ bookingId, status: "ENQUIRY" });
});

router.get("/travel/my-trips", async (req: Request, res: Response) => {
  const email = safeString(req.query.email, 160).toLowerCase();
  const phone = safeString(req.query.phone, 30);
  if (!email.includes("@") || !validPhone(phone)) {
    res.status(400).json({ error: "Email and phone are required." });
    return;
  }
  const { data, error } = await supabase
    .from("travel_bookings")
    .select("booking_id,package_slug,customer_name,email,phone,adults,travel_date,status,payment_status,created_at")
    .eq("email", email)
    .eq("phone", phone)
    .order("created_at", { ascending: false });
  if (error) {
    res.status(503).json({ error: "My Trips is temporarily unavailable." });
    return;
  }
  res.json(data ?? []);
});

router.get("/admin/travel/packages", requireAuth, async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("travel_packages").select("*").order("supplier_price_usd");
  if (error) {
    res.status(503).json({ error: "Travel package catalogue is unavailable." });
    return;
  }
  res.json(data ?? []);
});

router.post("/admin/travel/packages", requireAuth, async (req: Request, res: Response) => {
  const slug = safeString(req.body?.slug, 120).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const name = safeString(req.body?.name, 160);
  const supplierPrice = Number(req.body?.supplierPriceUsd);
  if (!slug || !name || !Number.isFinite(supplierPrice) || supplierPrice < 0) {
    res.status(400).json({ error: "Slug, name and valid supplier USD cost are required." });
    return;
  }
  const { data, error } = await supabase.from("travel_packages").insert({
    slug,
    name,
    destination: safeString(req.body?.destination, 120) || "Dubai",
    category: safeString(req.body?.category, 40) || "International",
    duration_text: safeString(req.body?.durationText, 80) || "3 Nights / 4 Days",
    nights: Number(req.body?.nights) || 3,
    days: Number(req.body?.days) || 4,
    hotel_category: safeString(req.body?.hotelCategory, 20) || "3 Star",
    supplier_price_usd: supplierPrice,
    status: "DRAFT",
  }).select("*").maybeSingle();
  if (error) {
    res.status(409).json({ error: "Package slug already exists or package creation failed." });
    return;
  }
  res.status(201).json(data);
});

router.patch("/admin/travel/packages/:slug", requireAuth, async (req: Request, res: Response) => {
  const allowed = [
    "name","destination","category","duration_text","nights","days","hotel_category",
    "supplier_price_usd","usd_to_inr_rate","profit_margin_percent","selling_price_inr",
    "availability_confirmed","travel_start_date","travel_end_date","supplier_assignment",
    "featured","status","hotels","itinerary","inclusions","exclusions","images",
    "terms_approved",
  ] as const;
  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (req.body?.[key] !== undefined) updates[key] = req.body[key];
  }
  updates.updated_at = new Date().toISOString();
  const { data, error } = await supabase
    .from("travel_packages")
    .update(updates)
    .eq("slug", req.params.slug)
    .select("*")
    .maybeSingle();
  if (error) {
    res.status(503).json({ error: "Package update failed." });
    return;
  }
  if (!data) {
    res.status(404).json({ error: "Package not found." });
    return;
  }
  res.json(data);
});

router.get("/admin/travel/bookings", requireAuth, async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("travel_bookings").select("*").order("created_at", { ascending: false });
  if (error) {
    res.status(503).json({ error: "Bookings are unavailable." });
    return;
  }
  res.json(data ?? []);
});

router.get("/admin/travel/enquiries", requireAuth, async (_req: Request, res: Response) => {
  const { data, error } = await supabase.from("travel_enquiries").select("*").order("created_at", { ascending: false });
  if (error) {
    res.status(503).json({ error: "Enquiries are unavailable." });
    return;
  }
  res.json(data ?? []);
});

router.patch("/admin/travel/bookings/:bookingId", requireAuth, async (req: Request, res: Response) => {
  const status = safeString(req.body?.status, 30);
  const paymentStatus = safeString(req.body?.paymentStatus, 30);
  const updates: Record<string, string> = {};
  if (status) updates.status = status;
  if (paymentStatus) updates.payment_status = paymentStatus;
  const { error } = await supabase.from("travel_bookings").update(updates).eq("booking_id", req.params.bookingId);
  if (error) {
    res.status(503).json({ error: "Booking update failed." });
    return;
  }
  res.json({ success: true });
});

router.patch("/admin/travel/enquiries/:enquiryId", requireAuth, async (req: Request, res: Response) => {
  const status = safeString(req.body?.status, 30);
  const { error } = await supabase.from("travel_enquiries").update({ status }).eq("enquiry_id", req.params.enquiryId);
  if (error) {
    res.status(503).json({ error: "Enquiry update failed." });
    return;
  }
  res.json({ success: true });
});

export default router;
