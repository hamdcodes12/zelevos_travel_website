import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import Layout from "@/components/layout/Layout";
import { getTravelPackage } from "@/data/travelPackages";
import { useSEO } from "@/hooks/useSEO";
import { CalendarDays, Check, Hotel, MapPin, X } from "lucide-react";

export default function TravelPackageDetailPage() {
  const params = useParams<{ slug: string }>();
  const pkg = getTravelPackage(params.slug);
  const [remote, setRemote] = useState<any>(null);
  useEffect(() => {
    fetch(`/api/travel/packages/${params.slug}`)
      .then((response) => response.ok ? response.json() : null)
      .then(setRemote)
      .catch(() => setRemote(null));
  }, [params.slug]);
  useSEO({
    title: pkg ? `${pkg.name} | Zelevos UAE Tours` : "Travel Package | Zelevos",
    description: pkg ? `${pkg.durationText} ${pkg.name} with ${pkg.hotelCategory} hotel options, itinerary, inclusions and quote request.` : "Explore Zelevos UAE travel packages.",
    path: `/travel/${params.slug}`,
  });

  if (!pkg) return <Layout><div className="pt-32 pb-20 text-center">Package not found.</div></Layout>;

  return (
    <Layout>
      <section className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="grid gap-3">
              {pkg.images.map((src, index) => <img key={src} src={src} alt={`${pkg.name} gallery ${index + 1}`} className="w-full h-72 object-cover rounded-2xl" />)}
            </div>
            <div>
              <p className="flex items-center gap-2 text-blue-700 font-semibold"><MapPin size={16} /> {pkg.destination}</p>
              <h1 className="mt-3 text-4xl font-bold text-slate-950">{pkg.name}</h1>
              <div className="mt-5 flex flex-wrap gap-4 text-slate-600">
                <span className="flex gap-2"><CalendarDays size={18} /> {pkg.durationText}</span>
                <span className="flex gap-2"><Hotel size={18} /> {pkg.hotelCategory}</span>
              </div>
              <p className="mt-7 text-2xl font-bold">{remote?.availability_confirmed && remote?.selling_price_inr ? `₹${Number(remote.selling_price_inr).toLocaleString("en-IN")}` : "Request a Quote"}</p>
              <p className="text-sm text-slate-500">Per person, twin/double sharing · minimum two adults</p>
              <p className="mt-4 text-slate-600">Travel period: 10 January 2027 to 31 March 2027, subject to availability and applicable seasonal restrictions.</p>
              <div className="mt-7 flex gap-3">
                <Link href={`/travel/book/${pkg.slug}`} className="px-5 py-3 rounded-xl bg-blue-600 text-white font-bold">Book Now</Link>
                <a href={`https://wa.me/917263874459?text=${encodeURIComponent(`Hello Zelevos, please quote for ${pkg.name}.`)}`} target="_blank" rel="noreferrer" className="px-5 py-3 rounded-xl border border-emerald-600 text-emerald-700 font-bold">Enquire on WhatsApp</a>
              </div>
            </div>
          </div>

          <div className="mt-16 grid lg:grid-cols-3 gap-8">
            <section className="lg:col-span-2">
              <h2 className="text-2xl font-bold">Day-wise itinerary</h2>
              <div className="mt-5 space-y-4">
                {pkg.itinerary.map((day) => <article key={day.day} className="rounded-xl border border-slate-200 p-5"><span className="text-sm font-bold text-blue-700">DAY {day.day}</span><h3 className="mt-1 font-bold">{day.title}</h3><p className="mt-2 text-slate-600">{day.description}</p></article>)}
              </div>
            </section>
            <aside className="space-y-6">
              <section className="rounded-xl border p-5"><h2 className="font-bold">Indicative hotels</h2><ul className="mt-3 space-y-2 text-sm text-slate-600">{pkg.hotels.map((hotel) => <li key={hotel}>{hotel}</li>)}</ul><p className="mt-3 text-xs text-slate-500">Hotels are indicative, subject to availability, and may be substituted with similar-category hotels.</p></section>
              <section className="rounded-xl border p-5"><h2 className="font-bold">Inclusions</h2><ul className="mt-3 space-y-2 text-sm">{pkg.inclusions.map((item) => <li key={item} className="flex gap-2"><Check size={16} className="text-emerald-600 shrink-0" /> {item}</li>)}</ul></section>
              <section className="rounded-xl border p-5"><h2 className="font-bold">Exclusions</h2><ul className="mt-3 space-y-2 text-sm">{pkg.exclusions.map((item) => <li key={item} className="flex gap-2"><X size={16} className="text-red-500 shrink-0" /> {item}</li>)}</ul></section>
            </aside>
          </div>

          <section className="mt-12 rounded-2xl bg-slate-900 text-white p-7">
            <h2 className="text-xl font-bold">Payment & cancellation terms</h2>
            <p className="mt-3 text-slate-300">50% advance at booking confirmation; remaining balance 21 days before arrival. Valid travel insurance is required, at customer cost. Hotels, visas, attraction tickets, Dhow Cruise and Desert Safari are non-refundable once booked according to supplier terms.</p>
            <p className="mt-3 text-slate-300">Cancellation: 30+ days — 25%; 15–29 days — 50%; 7–14 days — 75%; less than 7 days or no-show — 100%. Supplier quotation is valid for seven days. Reconfirm rates and availability before accepting bookings. Public holidays, trade fairs and Ramadan may affect prices, schedules and attraction operations.</p>
            <p className="mt-3 text-xs text-amber-300">Customer-facing terms require admin approval before publishing.</p>
          </section>
        </div>
      </section>
    </Layout>
  );
}
