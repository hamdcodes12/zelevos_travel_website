import { FormEvent, useState } from "react";
import Layout from "@/components/layout/Layout";

export default function MyTripsPage() {
  const [trips, setTrips] = useState<any[]>([]);
  const [message, setMessage] = useState("");

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams({ email: String(form.get("email")), phone: String(form.get("phone")) });
    const response = await fetch(`/api/travel/my-trips?${params}`);
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || "Unable to load trips.");
      return;
    }
    setTrips(data);
    setMessage(data.length ? "" : "No trips found.");
  }

  return <Layout><section className="pt-32 pb-20"><div className="max-w-3xl mx-auto px-4"><h1 className="text-3xl font-bold">My Trips</h1><p className="mt-3 text-slate-600">Enter the email and phone used for your Zelevos booking.</p><form onSubmit={search} className="mt-7 grid sm:grid-cols-3 gap-3"><input name="email" type="email" required placeholder="Email" className="h-12 border rounded-xl px-4" /><input name="phone" required placeholder="Phone" className="h-12 border rounded-xl px-4" /><button className="h-12 bg-blue-600 text-white rounded-xl font-bold">Find Trips</button></form>{message && <p className="mt-5 text-slate-600">{message}</p>}<div className="mt-8 space-y-4">{trips.map((trip) => <article key={trip.booking_id} className="rounded-xl border p-5"><p className="font-bold">{trip.package_slug}</p><p className="mt-2 text-sm">Zelevos Booking ID: <strong>{trip.booking_id}</strong></p><p className="text-sm">Status: {trip.status} · Payment: {trip.payment_status}</p></article>)}</div></div></section></Layout>;
}
