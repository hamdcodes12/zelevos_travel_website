import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { CalendarDays, Hotel, MapPin, Search } from "lucide-react";
import { TRAVEL_PACKAGES } from "@/data/travelPackages";

export function CuratedPackagesSection() {
  const [query, setQuery] = useState("");
  const [duration, setDuration] = useState("all");
  const [hotel, setHotel] = useState("all");
  const [remotePackages, setRemotePackages] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/travel/packages")
      .then((response) => response.ok ? response.json() : [])
      .then(setRemotePackages)
      .catch(() => setRemotePackages([]));
  }, []);

  const catalogue = remotePackages.length ? remotePackages.map((item) => ({
    ...item,
    slug: item.slug,
    name: item.name,
    destination: item.destination,
    durationText: item.duration_text,
    hotelCategory: item.hotel_category,
    sellingPriceInr: item.selling_price_inr,
    availabilityConfirmed: item.availability_confirmed,
    images: item.images ?? [],
  })) : TRAVEL_PACKAGES;

  const packages = useMemo(() => catalogue.filter((item) => {
    const matchesQuery = `${item.name} ${item.destination}`.toLowerCase().includes(query.toLowerCase());
    const matchesDuration = duration === "all" || item.durationText === duration;
    const matchesHotel = hotel === "all" || item.hotelCategory === hotel;
    return matchesQuery && matchesDuration && matchesHotel;
  }), [query, duration, hotel, remotePackages]);

  return (
    <section id="curated-packages" className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-600">International & UAE</p>
          <h2 className="mt-3 text-3xl md:text-5xl font-bold text-slate-950">Featured Curated Tours</h2>
          <p className="mt-4 text-slate-600">Dubai and Abu Dhabi packages for 10 January 2027 to 31 March 2027, subject to availability and applicable seasonal restrictions.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-3 mb-8">
          <label className="relative">
            <Search className="absolute left-3 top-3.5 text-slate-400" size={18} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Dubai or Abu Dhabi" className="w-full h-12 pl-10 pr-3 rounded-xl border border-slate-200 bg-white" />
          </label>
          <select value={duration} onChange={(e) => setDuration(e.target.value)} className="h-12 rounded-xl border border-slate-200 bg-white px-3">
            <option value="all">All durations</option>
            {[...new Set(TRAVEL_PACKAGES.map((item) => item.durationText))].map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={hotel} onChange={(e) => setHotel(e.target.value)} className="h-12 rounded-xl border border-slate-200 bg-white px-3">
            <option value="all">All hotel categories</option>
            <option>3 Star</option><option>4 Star</option><option>5 Star</option>
          </select>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((item) => (
            <article key={item.slug} className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
              <img src={item.images[0]} alt={`${item.name} in ${item.destination}`} className="h-52 w-full object-cover" />
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
                  <MapPin size={14} /> {item.destination}
                </div>
                <h3 className="mt-2 text-xl font-bold text-slate-950">{item.name}</h3>
                <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600">
                  <span className="flex items-center gap-1"><CalendarDays size={15} /> {item.durationText}</span>
                  <span className="flex items-center gap-1"><Hotel size={15} /> {item.hotelCategory}</span>
                </div>
                <p className="mt-4 text-lg font-bold text-slate-900">{item.availabilityConfirmed && item.sellingPriceInr ? `₹${Number(item.sellingPriceInr).toLocaleString("en-IN")}` : "Request a Quote"}</p>
                <p className="text-xs text-slate-500">Per person, twin/double sharing · minimum 2 adults</p>
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Link href={`/travel/${item.slug}`} className="text-center px-3 py-2.5 rounded-lg border border-blue-600 text-blue-700 font-semibold text-sm">View Details</Link>
                  <Link href={`/travel/book/${item.slug}`} className="text-center px-3 py-2.5 rounded-lg bg-blue-600 text-white font-semibold text-sm">Book Now</Link>
                </div>
                <a href={`https://wa.me/917263874459?text=${encodeURIComponent(`Hello Zelevos, please quote for ${item.name}.`)}`} target="_blank" rel="noreferrer" className="block mt-2 text-center text-sm font-semibold text-emerald-700">Enquire on WhatsApp</a>
              </div>
            </article>
          ))}
        </div>
        {packages.length === 0 && <p className="text-center text-slate-500 py-10">No packages match these filters.</p>}
      </div>
    </section>
  );
}
