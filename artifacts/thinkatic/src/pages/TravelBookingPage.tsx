import { FormEvent, useEffect, useState } from "react";
import { useParams } from "wouter";
import Layout from "@/components/layout/Layout";
import { getTravelPackage } from "@/data/travelPackages";

export default function TravelBookingPage() {
  const params = useParams<{ slug: string }>();
  const pkg = getTravelPackage(params.slug);
  const [status, setStatus] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [availabilityConfirmed, setAvailabilityConfirmed] = useState(false);

  useEffect(() => {
    fetch(`/api/travel/packages/${params.slug}`)
      .then((response) => response.ok ? response.json() : null)
      .then((data) => setAvailabilityConfirmed(Boolean(data?.availability_confirmed)))
      .catch(() => setAvailabilityConfirmed(false));
  }, [params.slug]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus("Submitting...");
    const endpoint = availabilityConfirmed ? "/api/travel/bookings" : "/api/travel/enquiries";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        packageSlug: pkg?.slug,
        customerName: form.get("customerName"),
        email: form.get("email"),
        phone: form.get("phone"),
        adults: Number(form.get("adults")),
        travelDate: form.get("travelDate"),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setStatus(data.error || "Booking request failed.");
      return;
    }
    setBookingId(data.bookingId || data.enquiryId);
    setStatus(availabilityConfirmed ? "Booking request received." : "Quote request received.");
  }

  if (!pkg) return <Layout><div className="pt-32 pb-20 text-center">Package not found.</div></Layout>;

  return (
    <Layout>
      <section className="pt-32 pb-20">
        <div className="max-w-2xl mx-auto px-4">
          <h1 className="text-3xl font-bold">Book {pkg.name}</h1>
          <p className="mt-3 text-slate-600">{availabilityConfirmed ? "Availability is confirmed. Submit your booking request." : "Availability and INR selling price are not yet confirmed. Submit a quote request and Zelevos will reconfirm the supplier quotation."}</p>
          {bookingId ?           <div className="mt-8 rounded-xl bg-emerald-50 border border-emerald-200 p-6"><p className="font-bold text-emerald-900">{status}</p><p className="mt-2">{availabilityConfirmed ? "Zelevos Booking ID" : "Zelevos Enquiry ID"}: <strong>{bookingId}</strong></p>{availabilityConfirmed && <a href="/my-trips" className="inline-block mt-4 text-blue-700 font-semibold">View My Trips</a>}</div> :
          <form onSubmit={submit} className="mt-8 grid gap-4">
            <input name="customerName" required placeholder="Full name" className="h-12 rounded-xl border px-4" />
            <input name="email" required type="email" placeholder="Email" className="h-12 rounded-xl border px-4" />
            <input name="phone" required placeholder="Phone" className="h-12 rounded-xl border px-4" />
            <input name="adults" required type="number" min="2" defaultValue="2" className="h-12 rounded-xl border px-4" />
            <input name="travelDate" type="date" min="2027-01-10" max="2027-03-31" className="h-12 rounded-xl border px-4" />
            <button className="h-12 rounded-xl bg-blue-600 text-white font-bold">{availabilityConfirmed ? "Request Booking" : "Request a Quote"}</button>
            {status && <p className="text-sm text-slate-600">{status}</p>}
          </form>}
        </div>
      </section>
    </Layout>
  );
}
