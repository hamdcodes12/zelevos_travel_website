import { useEffect, useState } from "react";

type TravelRow = Record<string, any>;

export default function AdminTravelPackagesPanel() {
  const [packages, setPackages] = useState<TravelRow[]>([]);
  const [bookings, setBookings] = useState<TravelRow[]>([]);
  const [enquiries, setEnquiries] = useState<TravelRow[]>([]);
  const [mode, setMode] = useState<"packages" | "bookings" | "enquiries">("packages");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("admin_token") || "";
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  async function load() {
    const endpoint = mode === "packages" ? "packages" : mode;
    const response = await fetch(`/api/admin/travel/${endpoint}`, { headers });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error || "Unable to load travel data."); return; }
    if (mode === "packages") setPackages(data);
    if (mode === "bookings") setBookings(data);
    if (mode === "enquiries") setEnquiries(data);
  }

  useEffect(() => { load(); }, [mode]);

  async function save(pkg: TravelRow) {
    const response = await fetch(`/api/admin/travel/packages/${pkg.slug}`, {
      method: "PATCH", headers, body: JSON.stringify({
        supplier_price_usd: pkg.supplier_price_usd,
        usd_to_inr_rate: pkg.usd_to_inr_rate,
        profit_margin_percent: pkg.profit_margin_percent,
        selling_price_inr: pkg.selling_price_inr,
        availability_confirmed: pkg.availability_confirmed,
        featured: pkg.featured,
        terms_approved: pkg.terms_approved,
        status: pkg.status,
        travel_start_date: pkg.travel_start_date,
        travel_end_date: pkg.travel_end_date,
        supplier_assignment: pkg.supplier_assignment,
        hotels: pkg.hotels,
        itinerary: pkg.itinerary,
        inclusions: pkg.inclusions,
        exclusions: pkg.exclusions,
        images: pkg.images,
      }),
    });
    const data = await response.json();
    setMessage(response.ok ? "Saved." : data.error || "Save failed.");
  }

  async function createDraft() {
    const name = window.prompt("New package name");
    if (!name) return;
    const slug = window.prompt("Package slug", name.toLowerCase().replace(/[^a-z0-9]+/g,"-"));
    if (!slug) return;
    const supplierPriceUsd = Number(window.prompt("Supplier USD cost", "0"));
    const response = await fetch("/api/admin/travel/packages", {
      method: "POST", headers, body: JSON.stringify({ name, slug, supplierPriceUsd }),
    });
    const data = await response.json();
    setMessage(response.ok ? "Draft created." : data.error || "Create failed.");
    if (response.ok) load();
  }

  async function updateRecord(kind: "bookings" | "enquiries", id: string, field: string, value: string) {
    const body = kind === "bookings" ? (field === "status" ? { status: value } : { paymentStatus: value }) : { status: value };
    await fetch(`/api/admin/travel/${kind}/${id}`, { method: "PATCH", headers, body: JSON.stringify(body) });
    load();
  }

  function update(index: number, field: string, value: any) {
    setPackages((current) => current.map((row, rowIndex) => {
      if (rowIndex !== index) return row;
      const next = { ...row, [field]: value };
      if (["supplier_price_usd","usd_to_inr_rate","profit_margin_percent"].includes(field)) {
        const cost = Number(next.supplier_price_usd);
        const rate = Number(next.usd_to_inr_rate);
        const margin = Number(next.profit_margin_percent);
        if (cost > 0 && rate > 0 && Number.isFinite(margin)) {
          next.selling_price_inr = Math.round(cost * rate * (1 + margin / 100));
        }
      }
      return next;
    }));
  }

  function updateJson(index: number, field: string, text: string) {
    try {
      update(index, field, JSON.parse(text));
    } catch {
      setMessage(`${field} must be valid JSON.`);
    }
  }

  return <section className="rounded-2xl border border-slate-200 bg-white p-6">
    <h2 className="text-xl font-bold">Zelevos Travel Management</h2>
    <button onClick={createDraft} className="mt-4 px-4 py-2 rounded-lg border border-blue-600 text-blue-700 font-bold">Create Draft Package</button>
    <div className="mt-4 flex gap-2">{(["packages","bookings","enquiries"] as const).map((item) => <button key={item} onClick={() => setMode(item)} className={`px-4 py-2 rounded-lg text-sm font-bold ${mode === item ? "bg-blue-600 text-white" : "bg-slate-100"}`}>{item}</button>)}</div>
    {message && <p className="mt-4 text-sm">{message}</p>}
    {mode === "packages" && <div className="mt-6 space-y-6">{packages.map((pkg, index) => <article key={pkg.slug} className="rounded-xl border p-5">
      <h3 className="font-bold">{pkg.name}</h3>
      <div className="mt-4 grid md:grid-cols-3 gap-3">
        <label>Supplier USD<input type="number" value={pkg.supplier_price_usd ?? ""} onChange={(e) => update(index,"supplier_price_usd",Number(e.target.value))} className="w-full h-10 border rounded px-3" /></label>
        <label>USD to INR<input type="number" value={pkg.usd_to_inr_rate ?? ""} onChange={(e) => update(index,"usd_to_inr_rate",Number(e.target.value))} className="w-full h-10 border rounded px-3" /></label>
        <label>Profit %<input type="number" value={pkg.profit_margin_percent ?? ""} onChange={(e) => update(index,"profit_margin_percent",Number(e.target.value))} className="w-full h-10 border rounded px-3" /></label>
        <label>Customer INR<input type="number" value={pkg.selling_price_inr ?? ""} onChange={(e) => update(index,"selling_price_inr",Number(e.target.value))} className="w-full h-10 border rounded px-3" /></label>
        <label>Travel start<input type="date" value={pkg.travel_start_date ?? ""} onChange={(e) => update(index,"travel_start_date",e.target.value)} className="w-full h-10 border rounded px-3" /></label>
        <label>Travel end<input type="date" value={pkg.travel_end_date ?? ""} onChange={(e) => update(index,"travel_end_date",e.target.value)} className="w-full h-10 border rounded px-3" /></label>
        <label>Supplier assignment<input value={pkg.supplier_assignment ?? ""} onChange={(e) => update(index,"supplier_assignment",e.target.value)} className="w-full h-10 border rounded px-3" /></label>
        <label>Status<select value={pkg.status} onChange={(e) => update(index,"status",e.target.value)} className="w-full h-10 border rounded px-3"><option>DRAFT</option><option>PUBLISHED</option><option>ARCHIVED</option></select></label>
        <label>Availability<select value={String(pkg.availability_confirmed)} onChange={(e) => update(index,"availability_confirmed",e.target.value==="true")} className="w-full h-10 border rounded px-3"><option value="false">Not confirmed</option><option value="true">Confirmed</option></select></label>
      </div>
      <label className="mt-4 block">Hotels JSON<textarea value={JSON.stringify(pkg.hotels ?? [],null,2)} onChange={(e) => updateJson(index,"hotels",e.target.value)} className="mt-1 w-full h-24 border rounded p-3 font-mono text-xs" /></label>
      <label className="mt-4 block">Itinerary JSON<textarea value={JSON.stringify(pkg.itinerary ?? [],null,2)} onChange={(e) => updateJson(index,"itinerary",e.target.value)} className="mt-1 w-full h-36 border rounded p-3 font-mono text-xs" /></label>
      <label className="mt-4 block">Images JSON<textarea value={JSON.stringify(pkg.images ?? [],null,2)} onChange={(e) => updateJson(index,"images",e.target.value)} className="mt-1 w-full h-20 border rounded p-3 font-mono text-xs" /></label>
      <label className="mt-4 block">Inclusions JSON<textarea value={JSON.stringify(pkg.inclusions ?? [],null,2)} onChange={(e) => updateJson(index,"inclusions",e.target.value)} className="mt-1 w-full h-24 border rounded p-3 font-mono text-xs" /></label>
      <label className="mt-4 block">Exclusions JSON<textarea value={JSON.stringify(pkg.exclusions ?? [],null,2)} onChange={(e) => updateJson(index,"exclusions",e.target.value)} className="mt-1 w-full h-24 border rounded p-3 font-mono text-xs" /></label>
      <div className="mt-4 flex items-center gap-4"><label><input type="checkbox" checked={Boolean(pkg.featured)} onChange={(e) => update(index,"featured",e.target.checked)} /> Featured</label><label><input type="checkbox" checked={Boolean(pkg.terms_approved)} onChange={(e) => update(index,"terms_approved",e.target.checked)} /> Customer terms approved</label><button onClick={() => save(pkg)} className="px-5 py-2 rounded-lg bg-blue-600 text-white font-bold">Save Package</button></div>
    </article>)}</div>}
    {mode === "bookings" && <div className="mt-6 space-y-3">{bookings.map((item) => <article key={item.booking_id} className="border rounded p-4"><strong>{item.booking_id}</strong> · {item.package_slug} · {item.customer_name}<select value={item.status} onChange={(e) => updateRecord("bookings",item.booking_id,"status",e.target.value)} className="ml-3 border rounded px-2"><option>ENQUIRY</option><option>CONFIRMED</option><option>CANCELLED</option></select><select value={item.payment_status} onChange={(e) => updateRecord("bookings",item.booking_id,"payment",e.target.value)} className="ml-3 border rounded px-2"><option>PENDING</option><option>ADVANCE_PAID</option><option>PAID</option></select></article>)}</div>}
    {mode === "enquiries" && <div className="mt-6 space-y-3">{enquiries.map((item) => <article key={item.enquiry_id} className="border rounded p-4"><strong>{item.enquiry_id}</strong> · {item.name} · {item.email} · {item.phone}<select value={item.status} onChange={(e) => updateRecord("enquiries",item.enquiry_id,"status",e.target.value)} className="ml-3 border rounded px-2"><option>NEW</option><option>CONTACTED</option><option>CONVERTED</option><option>CLOSED</option></select></article>)}</div>}
  </section>;
}
