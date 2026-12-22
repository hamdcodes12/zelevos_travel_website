export interface TravelItineraryDay {
  day: number;
  title: string;
  description: string;
}

export interface TravelPackage {
  slug: string;
  name: string;
  destination: string;
  category: "International" | "UAE";
  durationText: string;
  nights: number;
  days: number;
  hotelCategory: "3 Star" | "4 Star" | "5 Star";
  sellingPriceInr: number | null;
  availabilityConfirmed: boolean;
  featured: boolean;
  status: "PUBLISHED";
  hotels: string[];
  itinerary: TravelItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  images: string[];
}

const commonInclusions = [
  "Hotel accommodation with daily breakfast",
  "UAE tourist visa",
  "Tourism Dirham fee and applicable taxes",
  "Airport pickup and drop-off",
  "Shared seat-in-coach transfers and sightseeing",
  "Dhow Cruise with buffet dinner",
  "Desert Safari with BBQ dinner and entertainment",
  "Attraction entry tickets according to the selected itinerary",
  "Burj Khalifa floors 124 and 125 during non-prime hours",
];

const commonExclusions = [
  "International flight tickets",
  "Travel insurance",
  "Meals not mentioned in the itinerary",
  "Personal expenses, shopping, tips and gratuities",
  "Festive surcharges and gala dinners",
  "Ferrari World and Warner Bros. World tickets unless separately purchased",
  "Early hotel check-in and late checkout",
  "Additional activities not mentioned",
  "Night transfer surcharges where applicable",
];

const hotelOptions = {
  threeDubai: ["Ascot Hotel", "Gateway Hotel", "Admiral Hotel", "Sun Sea Sands Hotel"],
  fourDubai: ["Sunday Hotel Deira", "Aavri Hotel", "Pulse Hotel Al Jaddaf", "Knight Armour Hotel"],
  fiveDubai: ["Radisson Blu Hotel Dubai Deira Creek", "Hyatt Regency Dubai"],
};

const threeDay = [
  { day: 1, title: "Arrival & Marina Cruise", description: "Dubai airport arrival, hotel transfer and Dubai Marina Dhow Cruise with buffet dinner." },
  { day: 2, title: "Dubai City Tour", description: "Half-day Dubai city tour, Jumeirah Mosque, Burj Al Arab, Atlantis photo stops, Al Fahidi heritage area, Burj Khalifa floors 124 & 125, Dubai Fountain and lunch." },
  { day: 3, title: "Dubai Frame & Desert Safari", description: "Dubai Frame, Desert Safari, camel ride, sandboarding, henna, live entertainment and BBQ dinner." },
  { day: 4, title: "Departure", description: "Breakfast, hotel checkout and airport transfer." },
];

const fiveDay = [
  { day: 1, title: "Arrival & Marina Cruise", description: "Arrival and Dubai Marina Dhow Cruise dinner." },
  { day: 2, title: "Dubai City Tour", description: "Dubai city tour, Burj Khalifa, Dubai Fountain and lunch." },
  { day: 3, title: "Dubai Frame & Safari", description: "Dubai Frame and Desert Safari with BBQ dinner." },
  { day: 4, title: "Abu Dhabi City Tour", description: "Sheikh Zayed Grand Mosque, BAPS Hindu Mandir, Heritage Village, Corniche, Emirates Palace photo stop and lunch. Return to Dubai." },
  { day: 5, title: "Departure", description: "Breakfast, checkout and airport transfer." },
];

const sixDay = [
  { day: 1, title: "Arrival & Dhow Cruise", description: "Arrival and Dhow Cruise dinner." },
  { day: 2, title: "Dubai City Tour", description: "Dubai city tour, Burj Khalifa, Dubai Fountain and lunch." },
  { day: 3, title: "Dubai Frame & Safari", description: "Dubai Frame and Desert Safari with BBQ dinner." },
  { day: 4, title: "Abu Dhabi Tour", description: "Full-day Abu Dhabi city tour with lunch. Return to Dubai." },
  { day: 5, title: "Family Attractions", description: "Dubai Dolphinarium, Miracle Garden and Global Village." },
  { day: 6, title: "Departure", description: "Breakfast, checkout and airport transfer." },
];

const sevenDay = [
  { day: 1, title: "Arrival & Dhow Cruise", description: "Arrival and Dhow Cruise dinner." },
  { day: 2, title: "Dubai City Tour", description: "Dubai city tour, Burj Khalifa, Dubai Fountain and lunch." },
  { day: 3, title: "Dubai Frame & Safari", description: "Dubai Frame and Desert Safari with BBQ dinner." },
  { day: 4, title: "Abu Dhabi Tour", description: "Abu Dhabi city tour with lunch. Return to Dubai." },
  { day: 5, title: "Palm & Marina", description: "The View at The Palm, Atlantis, Dubai Marina and shopping time." },
  { day: 6, title: "Family Attractions", description: "Dubai Dolphinarium, Miracle Garden and Global Village." },
  { day: 7, title: "Departure", description: "Breakfast, checkout and airport transfer." },
];

const eightDay = [
  { day: 1, title: "Dubai Arrival", description: "Dubai arrival and Dhow Cruise dinner." },
  { day: 2, title: "Dubai City Tour", description: "Dubai city tour, Burj Khalifa, Dubai Fountain and lunch." },
  { day: 3, title: "Dubai Frame & Safari", description: "Dubai Frame and Desert Safari with BBQ dinner." },
  { day: 4, title: "Palm & Marina", description: "The View at The Palm, Atlantis and Dubai Marina." },
  { day: 5, title: "Family Attractions", description: "Dolphinarium, Miracle Garden and Global Village." },
  { day: 6, title: "Abu Dhabi Transfer", description: "Transfer to Abu Dhabi, Sheikh Zayed Grand Mosque, BAPS Hindu Mandir, Heritage Village, Corniche, lunch and hotel check-in." },
  { day: 7, title: "Abu Dhabi Highlights", description: "Louvre Abu Dhabi, Qasr Al Watan, lunch and leisure time at Yas Island or the mall." },
  { day: 8, title: "Departure", description: "Breakfast, checkout and transfer to Dubai airport." },
];

const nineDay = [
  { day: 1, title: "Dubai Arrival", description: "Dubai arrival and Dhow Cruise dinner." },
  { day: 2, title: "Dubai City Tour", description: "Dubai city tour, Burj Khalifa, Dubai Fountain and lunch." },
  { day: 3, title: "Dubai Frame & Safari", description: "Dubai Frame and Desert Safari with BBQ dinner." },
  { day: 4, title: "Old Dubai", description: "Old Dubai, Abra Ride, Gold Souk, Spice Souk and leisure shopping." },
  { day: 5, title: "Palm & Marina", description: "The View at The Palm, Atlantis and Dubai Marina." },
  { day: 6, title: "Family Attractions", description: "Dolphinarium, Miracle Garden and Global Village." },
  { day: 7, title: "Abu Dhabi Transfer", description: "Abu Dhabi transfer, Sheikh Zayed Grand Mosque, BAPS Hindu Mandir, Heritage Village, Corniche and lunch." },
  { day: 8, title: "Abu Dhabi Highlights", description: "Louvre Abu Dhabi, Qasr Al Watan, lunch and leisure time." },
  { day: 9, title: "Departure", description: "Breakfast, checkout and transfer to Dubai airport." },
];

const images = [
  "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=85",
  "https://images.unsplash.com/photo-1546412414-e1885259563a?auto=format&fit=crop&w=1600&q=85",
];

function pkg(
  slug: string, name: string, destination: string, durationText: string, nights: number, days: number,
  hotelCategory: TravelPackage["hotelCategory"], hotels: string[], itinerary: TravelItineraryDay[],
): TravelPackage {
  return {
    slug, name, destination, category: destination === "Dubai" ? "UAE" : "International",
    durationText, nights, days, hotelCategory, sellingPriceInr: null,
    availabilityConfirmed: false, featured: true, status: "PUBLISHED", hotels, itinerary,
    inclusions: [...commonInclusions], exclusions: [...commonExclusions], images,
  };
}

export const TRAVEL_PACKAGES: TravelPackage[] = [
  pkg("dubai-budget-escape","Dubai Budget Escape","Dubai","3 Nights / 4 Days",3,4,"3 Star",hotelOptions.threeDubai,threeDay),
  pkg("dubai-comfort-escape","Dubai Comfort Escape","Dubai","3 Nights / 4 Days",3,4,"4 Star",hotelOptions.fourDubai,threeDay),
  pkg("dubai-explorer","Dubai Explorer","Dubai","4 Nights / 5 Days",4,5,"4 Star",hotelOptions.fourDubai,fiveDay),
  pkg("dubai-luxury-escape","Dubai Luxury Escape","Dubai","4 Nights / 5 Days",4,5,"5 Star",hotelOptions.fiveDubai,fiveDay),
  pkg("dubai-discovery","Dubai Discovery","Dubai","5 Nights / 6 Days",5,6,"3 Star",hotelOptions.threeDubai,sixDay),
  pkg("dubai-premium-holiday","Dubai Premium Holiday","Dubai","5 Nights / 6 Days",5,6,"4 Star",hotelOptions.fourDubai,sixDay),
  pkg("dubai-royal-experience","Dubai Royal Experience","Dubai","6 Nights / 7 Days",6,7,"5 Star",hotelOptions.fiveDubai,sevenDay),
  pkg("dubai-abu-dhabi-explorer","Dubai & Abu Dhabi Explorer","Dubai & Abu Dhabi","7 Nights / 8 Days",7,8,"3 Star",["Dubai: Ascot / Gateway / Admiral / Sun Sea Sands","Abu Dhabi: Centro Al Manhal"],eightDay),
  pkg("dubai-abu-dhabi-premium","Dubai & Abu Dhabi Premium","Dubai & Abu Dhabi","7 Nights / 8 Days",7,8,"4 Star",["Dubai: Sunday Hotel Deira / Aavri / Pulse / Knight Armour","Abu Dhabi: La Quinta / Al Rawda Arjaan"],eightDay),
  pkg("dubai-abu-dhabi-royal-luxury","Dubai & Abu Dhabi Royal Luxury","Dubai & Abu Dhabi","8 Nights / 9 Days",8,9,"5 Star",["Dubai: Radisson Blu / Hyatt Regency","Abu Dhabi: Grand Millennium / Dusit Thani"],nineDay),
];

export function getTravelPackage(slug: string): TravelPackage | undefined {
  return TRAVEL_PACKAGES.find((item) => item.slug === slug);
}
