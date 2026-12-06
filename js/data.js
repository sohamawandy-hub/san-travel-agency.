/*
 * San Travel Agency – flight & baggage data
 * ------------------------------------------------------------
 * Prices here are ESTIMATES used to give customers a guide fare.
 * They are generated from a typical "base" return fare per route and
 * adjusted for season, day of week and how far ahead the trip is.
 * Always confirm the live price with the airline / booking system
 * before taking payment.
 *
 * Baggage rules are the typical allowances on standard economy fares.
 * Airlines change these often – check before booking.
 */

// ---- Agency contact details (fill these in) -------------------------
const AGENCY = {
  name: "San Travel Agency",
  city: "Sheffield",
  phone: "",      // e.g. "0114 000 0000"
  whatsapp: "",   // international format, digits only, e.g. "447700900000"
  email: "",      // e.g. "bookings@santravel.co.uk"
};

// ---- UK departure airports -------------------------------------------
// factor = typical price difference vs. a London base fare
const UK_AIRPORTS = [
  { code: "MAN", name: "Manchester", factor: 1.0, nearSheffield: true, miles: 40 },
  { code: "LBA", name: "Leeds Bradford", factor: 1.04, nearSheffield: true, miles: 40 },
  { code: "EMA", name: "East Midlands", factor: 1.0, nearSheffield: true, miles: 45 },
  { code: "BHX", name: "Birmingham", factor: 1.0 },
  { code: "LPL", name: "Liverpool", factor: 0.98 },
  { code: "NCL", name: "Newcastle", factor: 1.06 },
  { code: "LHR", name: "London Heathrow", factor: 1.05 },
  { code: "LGW", name: "London Gatwick", factor: 1.0 },
  { code: "STN", name: "London Stansted", factor: 0.95 },
  { code: "LTN", name: "London Luton", factor: 0.95 },
  { code: "BRS", name: "Bristol", factor: 1.02 },
  { code: "EDI", name: "Edinburgh", factor: 1.05 },
  { code: "GLA", name: "Glasgow", factor: 1.05 },
];

// ---- Airlines & baggage ------------------------------------------------
// fee values are estimated £ per person, per direction.
// cabin.incl  – is a large (overhead) cabin bag included?
// checked.incl – is a hold bag included? (inclLongHaul = only on long-haul)
const AIRLINES = {
  FR: {
    name: "Ryanair", type: "Low cost", factor: 0.75,
    personal: "40×30×20cm small bag (under seat)",
    cabin: { incl: false, kg: 10, dims: "55×40×20cm", fee: 18, note: "Needs Priority & 2 Cabin Bags" },
    checked: { incl: false, kg: 20, fee: 32 },
  },
  U2: {
    name: "easyJet", type: "Low cost", factor: 0.85,
    personal: "45×36×20cm under-seat bag",
    cabin: { incl: false, kg: 15, dims: "56×45×25cm", fee: 16, note: "Large cabin bag add-on" },
    checked: { incl: false, kg: 23, fee: 30 },
  },
  W6: {
    name: "Wizz Air", type: "Low cost", factor: 0.75,
    personal: "40×30×20cm small bag (under seat)",
    cabin: { incl: false, kg: 10, dims: "55×40×23cm", fee: 17, note: "Needs Wizz Priority" },
    checked: { incl: false, kg: 20, fee: 30 },
  },
  LS: {
    name: "Jet2", type: "Holiday airline", factor: 1.0,
    personal: "Small handbag / laptop bag",
    cabin: { incl: true, kg: 10, dims: "56×45×25cm" },
    checked: { incl: false, kg: 22, fee: 30 },
  },
  BY: {
    name: "TUI Airways", type: "Holiday airline", factor: 1.05,
    personal: "Small handbag",
    cabin: { incl: true, kg: 10, dims: "55×40×20cm" },
    checked: { incl: false, kg: 20, fee: 32, note: "Included on most TUI package holidays" },
  },
  BA: {
    name: "British Airways", type: "Full service", factor: 1.15,
    personal: "40×30×15cm handbag",
    cabin: { incl: true, kg: 23, dims: "56×45×25cm" },
    checked: { incl: false, inclLongHaul: true, kg: 23, fee: 35, note: "Short-haul Basic fares have no hold bag" },
  },
  VS: {
    name: "Virgin Atlantic", type: "Full service", factor: 1.1,
    personal: "Small handbag",
    cabin: { incl: true, kg: 10, dims: "56×36×23cm" },
    checked: { incl: false, inclLongHaul: true, kg: 23, fee: 60, note: "Economy Light has no hold bag" },
  },
  EK: {
    name: "Emirates", type: "Full service", factor: 1.12,
    personal: "Small handbag",
    cabin: { incl: true, kg: 7, dims: "55×38×20cm" },
    checked: { incl: true, kg: 25, note: "25kg Saver, 30kg Flex, 35kg Flex Plus" },
  },
  QR: {
    name: "Qatar Airways", type: "Full service", factor: 1.05,
    personal: "Small handbag",
    cabin: { incl: true, kg: 7, dims: "50×37×25cm" },
    checked: { incl: true, kg: 25, note: "25–35kg depending on fare" },
  },
  EY: {
    name: "Etihad Airways", type: "Full service", factor: 1.02,
    personal: "Small handbag",
    cabin: { incl: true, kg: 7, dims: "56×36×23cm" },
    checked: { incl: true, kg: 23 },
  },
  TK: {
    name: "Turkish Airlines", type: "Full service", factor: 0.95,
    personal: "40×30×15cm personal item",
    cabin: { incl: true, kg: 8, dims: "55×40×23cm" },
    checked: { incl: true, kg: 23, note: "EcoFly: 20kg in Europe, 23kg on long-haul" },
  },
  FZ: {
    name: "flydubai", type: "Value", factor: 0.95,
    personal: "Small handbag",
    cabin: { incl: true, kg: 7, dims: "55×38×20cm" },
    checked: { incl: true, kg: 20, note: "Value fare 20kg, Flex 30kg" },
  },
  OS: {
    name: "Austrian Airlines", type: "Full service", factor: 1.0,
    personal: "40×30×10cm personal item",
    cabin: { incl: true, kg: 8, dims: "55×40×23cm" },
    checked: { incl: true, kg: 23, note: "Classic fare; Light fares have no hold bag" },
  },
  SQ: {
    name: "Singapore Airlines", type: "Full service", factor: 1.1,
    personal: "Small handbag",
    cabin: { incl: true, kg: 7, dims: "56×36×23cm" },
    checked: { incl: true, kg: 30 },
  },
  AA: {
    name: "American Airlines", type: "Full service", factor: 1.05,
    personal: "45×35×20cm personal item",
    cabin: { incl: true, kg: 10, dims: "56×36×23cm" },
    checked: { incl: false, inclLongHaul: true, kg: 23, fee: 60, note: "Basic Economy has no hold bag" },
  },
  AC: {
    name: "Air Canada", type: "Full service", factor: 1.0,
    personal: "43×33×16cm personal item",
    cabin: { incl: true, kg: 10, dims: "55×40×23cm" },
    checked: { incl: false, inclLongHaul: true, kg: 23, fee: 60, note: "Basic fares have no hold bag" },
  },
  PK: {
    name: "PIA", type: "Full service", factor: 0.95,
    personal: "Small handbag",
    cabin: { incl: true, kg: 7, dims: "55×40×23cm" },
    checked: { incl: true, kg: 30, note: "Up to 40kg on some fares" },
  },
};

// ---- Destinations ------------------------------------------------------
// base = typical cheapest economy return fare from London (£ per adult)
// hours = typical one-way flying time (direct)
// offers: airline, origins it flies from ("*" = all major UK airports),
//         stops and connection point.
const NEAR = ["MAN", "LBA", "EMA"];
const LONDON = ["LHR", "LGW", "STN", "LTN"];
const ALL = "*";

const DESTINATIONS = [
  // ---------- Spain & Canaries ----------
  { code: "AGP", city: "Malaga", country: "Spain", region: "Europe", tags: ["beach", "family", "winter-sun"], base: 95, hours: 2.8,
    offers: [{ al: "FR", from: ALL }, { al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS", "LPL"] }, { al: "U2", from: ["MAN", "LGW", "LTN", "BRS", "EDI", "GLA", "NCL", "LPL"] }, { al: "BA", from: ["LHR", "LGW"] }] },
  { code: "ALC", city: "Alicante (Benidorm)", country: "Spain", region: "Europe", tags: ["beach", "family"], base: 90, hours: 2.5,
    offers: [{ al: "FR", from: ALL }, { al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS", "LPL"] }, { al: "U2", from: ["MAN", "LGW", "LTN", "BRS", "EDI", "GLA", "NCL", "LPL"] }] },
  { code: "BCN", city: "Barcelona", country: "Spain", region: "Europe", tags: ["city", "beach"], base: 85, hours: 2.2,
    offers: [{ al: "FR", from: ["STN", "MAN", "EMA", "LBA", "BHX", "EDI", "LPL"] }, { al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI", "GLA", "NCL"] }, { al: "BA", from: ["LHR", "LGW"] }, { al: "LS", from: ["MAN", "LBA", "BHX", "NCL"] }] },
  { code: "PMI", city: "Majorca (Palma)", country: "Spain", region: "Europe", tags: ["beach", "family"], base: 100, hours: 2.3,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS", "LPL"] }, { al: "FR", from: ALL }, { al: "U2", from: ["MAN", "LGW", "LTN", "BRS", "EDI", "GLA", "NCL", "LPL"] }, { al: "BY", from: ["MAN", "EMA", "BHX", "LGW", "NCL", "BRS", "GLA"] }] },
  { code: "TFS", city: "Tenerife", country: "Spain (Canaries)", region: "Europe", tags: ["beach", "family", "winter-sun"], base: 150, hours: 4.3,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS", "LPL"] }, { al: "FR", from: ["STN", "MAN", "EMA", "LBA", "BHX", "LPL", "EDI", "BRS", "NCL"] }, { al: "U2", from: ["MAN", "LGW", "LTN", "BRS", "EDI", "GLA", "NCL", "LPL"] }, { al: "BY", from: ["MAN", "EMA", "BHX", "LGW", "NCL", "BRS", "GLA"] }] },
  { code: "ACE", city: "Lanzarote", country: "Spain (Canaries)", region: "Europe", tags: ["beach", "family", "winter-sun"], base: 140, hours: 4.0,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS"] }, { al: "FR", from: ["STN", "MAN", "EMA", "LBA", "BHX", "LPL", "EDI", "BRS"] }, { al: "U2", from: ["MAN", "LGW", "LTN", "BRS", "GLA", "NCL", "LPL"] }] },
  { code: "IBZ", city: "Ibiza", country: "Spain", region: "Europe", tags: ["beach"], base: 120, hours: 2.4,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA"] }, { al: "FR", from: ["STN", "MAN", "EMA", "LBA", "BHX", "LPL"] }, { al: "U2", from: ["LGW", "LTN", "MAN", "BRS"] }] },
  // ---------- Portugal ----------
  { code: "FAO", city: "Faro (Algarve)", country: "Portugal", region: "Europe", tags: ["beach", "family", "golf"], base: 95, hours: 2.8,
    offers: [{ al: "FR", from: ALL }, { al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS"] }, { al: "U2", from: ["MAN", "LGW", "LTN", "BRS", "EDI", "GLA", "NCL", "LPL"] }, { al: "BA", from: ["LHR", "LGW"] }] },
  { code: "LIS", city: "Lisbon", country: "Portugal", region: "Europe", tags: ["city"], base: 100, hours: 2.7,
    offers: [{ al: "FR", from: ["STN", "MAN", "EMA", "BHX", "LPL", "EDI"] }, { al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI"] }, { al: "BA", from: ["LHR", "LGW"] }] },
  { code: "FNC", city: "Madeira", country: "Portugal", region: "Europe", tags: ["beach", "winter-sun"], base: 150, hours: 3.8,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "STN", "GLA"] }, { al: "U2", from: ["LGW", "MAN", "BRS"] }, { al: "BA", from: ["LGW"] }] },
  // ---------- Greece & Cyprus ----------
  { code: "ATH", city: "Athens", country: "Greece", region: "Europe", tags: ["city", "beach"], base: 130, hours: 3.6,
    offers: [{ al: "FR", from: ["STN", "MAN", "EMA", "BHX", "EDI"] }, { al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI"] }, { al: "BA", from: ["LHR"] }, { al: "LS", from: ["MAN", "LBA", "BHX"] }] },
  { code: "CFU", city: "Corfu", country: "Greece", region: "Europe", tags: ["beach", "family"], base: 140, hours: 3.2,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS"] }, { al: "FR", from: ["STN", "MAN", "EMA", "LBA", "BHX"] }, { al: "U2", from: ["LGW", "MAN", "BRS", "LTN"] }, { al: "BY", from: ["MAN", "EMA", "BHX", "LGW", "NCL", "BRS"] }] },
  { code: "HER", city: "Crete (Heraklion)", country: "Greece", region: "Europe", tags: ["beach", "family"], base: 150, hours: 4.0,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS"] }, { al: "U2", from: ["LGW", "MAN", "BRS", "LTN"] }, { al: "FR", from: ["STN", "MAN", "EMA"] }, { al: "BY", from: ["MAN", "EMA", "BHX", "LGW", "NCL"] }] },
  { code: "RHO", city: "Rhodes", country: "Greece", region: "Europe", tags: ["beach", "family"], base: 150, hours: 4.0,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS"] }, { al: "U2", from: ["LGW", "MAN", "BRS"] }, { al: "FR", from: ["STN", "MAN", "EMA"] }] },
  { code: "ZTH", city: "Zante", country: "Greece", region: "Europe", tags: ["beach"], base: 145, hours: 3.6,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA"] }, { al: "FR", from: ["STN", "MAN", "EMA", "LBA"] }, { al: "BY", from: ["MAN", "EMA", "BHX", "LGW"] }] },
  { code: "PFO", city: "Paphos", country: "Cyprus", region: "Europe", tags: ["beach", "winter-sun", "family"], base: 170, hours: 4.7,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA"] }, { al: "FR", from: ["STN", "MAN", "EMA", "BHX"] }, { al: "U2", from: ["LGW", "LTN", "MAN", "BRS"] }] },
  // ---------- Turkey ----------
  { code: "AYT", city: "Antalya", country: "Turkey", region: "Europe", tags: ["beach", "family"], base: 160, hours: 4.3,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS", "LPL"] }, { al: "U2", from: ["LGW", "MAN", "BRS", "LTN", "EDI"] }, { al: "TK", from: ["LHR", "LGW", "STN", "MAN", "BHX", "EDI"], stops: 1, via: "Istanbul" }, { al: "BY", from: ["MAN", "EMA", "BHX", "LGW", "NCL", "BRS", "GLA"] }] },
  { code: "DLM", city: "Dalaman", country: "Turkey", region: "Europe", tags: ["beach", "family"], base: 155, hours: 4.2,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA", "EDI", "BRS"] }, { al: "U2", from: ["LGW", "MAN", "BRS", "LTN"] }, { al: "BY", from: ["MAN", "EMA", "BHX", "LGW", "NCL"] }] },
  { code: "BJV", city: "Bodrum", country: "Turkey", region: "Europe", tags: ["beach"], base: 160, hours: 4.2,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "STN", "GLA"] }, { al: "U2", from: ["LGW", "MAN", "BRS"] }, { al: "BA", from: ["LGW"] }] },
  { code: "IST", city: "Istanbul", country: "Turkey", region: "Europe", tags: ["city"], base: 150, hours: 4.0,
    offers: [{ al: "TK", from: ["LHR", "LGW", "STN", "MAN", "BHX", "EDI", "BRS"] }, { al: "BA", from: ["LHR"] }, { al: "U2", from: ["LGW", "LTN", "MAN"] }] },
  // ---------- Italy, France & city breaks ----------
  { code: "FCO", city: "Rome", country: "Italy", region: "Europe", tags: ["city"], base: 90, hours: 2.6,
    offers: [{ al: "FR", from: ["STN", "MAN", "EMA", "BHX", "EDI", "LBA", "LPL"] }, { al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI"] }, { al: "BA", from: ["LHR", "LGW"] }, { al: "LS", from: ["MAN", "LBA", "BHX"] }] },
  { code: "VCE", city: "Venice", country: "Italy", region: "Europe", tags: ["city"], base: 90, hours: 2.2,
    offers: [{ al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI"] }, { al: "LS", from: ["MAN", "LBA", "BHX"] }, { al: "BA", from: ["LHR", "LGW"] }] },
  { code: "NAP", city: "Naples (Amalfi)", country: "Italy", region: "Europe", tags: ["city", "beach"], base: 100, hours: 2.8,
    offers: [{ al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI"] }, { al: "FR", from: ["STN", "MAN", "EMA"] }, { al: "LS", from: ["MAN", "LBA", "BHX", "STN"] }] },
  { code: "CDG", city: "Paris", country: "France", region: "Europe", tags: ["city", "family"], base: 80, hours: 1.2,
    offers: [{ al: "U2", from: ["LTN", "MAN", "EDI", "GLA", "BRS", "NCL", "LPL"] }, { al: "BA", from: ["LHR"] }] },
  { code: "NCE", city: "Nice", country: "France", region: "Europe", tags: ["beach", "city"], base: 100, hours: 2.1,
    offers: [{ al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI"] }, { al: "LS", from: ["MAN", "LBA", "BHX", "STN"] }, { al: "BA", from: ["LHR", "LGW"] }] },
  { code: "AMS", city: "Amsterdam", country: "Netherlands", region: "Europe", tags: ["city"], base: 80, hours: 1.2,
    offers: [{ al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI", "GLA", "NCL", "LPL"] }, { al: "BA", from: ["LHR", "LGW"] }, { al: "LS", from: ["LBA", "MAN", "BHX"] }] },
  { code: "PRG", city: "Prague", country: "Czechia", region: "Europe", tags: ["city"], base: 75, hours: 2.0,
    offers: [{ al: "FR", from: ["STN", "MAN", "EMA", "BHX", "EDI", "LPL"] }, { al: "U2", from: ["LGW", "BRS", "MAN"] }, { al: "LS", from: ["MAN", "LBA", "BHX", "NCL"] }] },
  { code: "BUD", city: "Budapest", country: "Hungary", region: "Europe", tags: ["city"], base: 75, hours: 2.4,
    offers: [{ al: "W6", from: ["LTN", "LGW", "MAN", "BHX", "LBA", "LPL", "EDI", "BRS"] }, { al: "FR", from: ["STN", "MAN", "EMA", "BHX"] }, { al: "LS", from: ["MAN", "LBA", "BHX", "NCL"] }] },
  { code: "KRK", city: "Krakow", country: "Poland", region: "Europe", tags: ["city"], base: 60, hours: 2.3,
    offers: [{ al: "FR", from: ["STN", "MAN", "EMA", "LBA", "BHX", "LPL", "EDI", "BRS"] }, { al: "U2", from: ["LGW", "MAN", "BRS", "EDI"] }, { al: "LS", from: ["MAN", "LBA", "BHX"] }] },
  { code: "DUB", city: "Dublin", country: "Ireland", region: "Europe", tags: ["city"], base: 50, hours: 1.0,
    offers: [{ al: "FR", from: ALL }, { al: "BA", from: ["LHR", "LGW"] }] },
  { code: "KEF", city: "Reykjavik", country: "Iceland", region: "Europe", tags: ["city", "adventure"], base: 160, hours: 3.0,
    offers: [{ al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI"] }, { al: "LS", from: ["MAN", "LBA", "BHX", "STN"] }, { al: "BA", from: ["LHR"] }] },
  { code: "MLA", city: "Malta", country: "Malta", region: "Europe", tags: ["beach", "winter-sun"], base: 120, hours: 3.2,
    offers: [{ al: "FR", from: ["STN", "MAN", "EMA", "BHX", "LPL", "EDI"] }, { al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA"] }, { al: "U2", from: ["LGW", "MAN", "BRS"] }, { al: "BA", from: ["LHR", "LGW"] }] },
  { code: "DBV", city: "Dubrovnik", country: "Croatia", region: "Europe", tags: ["beach", "city"], base: 130, hours: 2.8,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "NCL", "STN", "GLA"] }, { al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI"] }, { al: "BA", from: ["LHR", "LGW"] }] },
  // ---------- Ski ----------
  { code: "GVA", city: "Geneva (Alps)", country: "Switzerland", region: "Europe", tags: ["ski", "city"], base: 110, hours: 1.8,
    offers: [{ al: "U2", from: ["LGW", "LTN", "MAN", "BRS", "EDI", "GLA", "NCL", "LPL"] }, { al: "LS", from: ["MAN", "LBA", "BHX", "NCL", "STN", "EDI", "GLA"] }, { al: "BA", from: ["LHR", "LGW"] }] },
  { code: "SZG", city: "Salzburg", country: "Austria", region: "Europe", tags: ["ski", "city"], base: 120, hours: 2.0,
    offers: [{ al: "LS", from: ["MAN", "LBA", "BHX", "NCL", "STN", "EDI", "GLA"] }, { al: "U2", from: ["LGW", "BRS"] }, { al: "FR", from: ["STN", "MAN"] }] },
  // ---------- North Africa ----------
  { code: "RAK", city: "Marrakech", country: "Morocco", region: "Africa", tags: ["city", "winter-sun"], base: 120, hours: 3.6,
    offers: [{ al: "FR", from: ["STN", "MAN", "EMA", "BHX", "LBA", "LPL", "EDI", "BRS"] }, { al: "U2", from: ["LGW", "LTN", "MAN", "BRS"] }, { al: "LS", from: ["MAN", "LBA", "BHX", "STN"] }, { al: "BA", from: ["LHR", "LGW"] }] },
  { code: "HRG", city: "Hurghada", country: "Egypt", region: "Africa", tags: ["beach", "winter-sun", "family"], base: 260, hours: 5.4,
    offers: [{ al: "LS", from: ["MAN", "LBA", "EMA", "BHX", "STN", "GLA"] }, { al: "U2", from: ["LGW", "MAN", "BRS"] }, { al: "BY", from: ["MAN", "EMA", "BHX", "LGW", "NCL"] }] },
  { code: "SSH", city: "Sharm El Sheikh", country: "Egypt", region: "Africa", tags: ["beach", "winter-sun"], base: 270, hours: 5.6,
    offers: [{ al: "U2", from: ["LGW", "LTN", "MAN", "BRS"] }, { al: "LS", from: ["MAN", "LBA", "BHX", "STN"] }, { al: "BY", from: ["MAN", "LGW", "BHX"] }] },
  // ---------- Middle East & Kurdistan ----------
  { code: "DXB", city: "Dubai", country: "UAE", region: "Middle East", tags: ["city", "beach", "winter-sun", "family"], base: 420, hours: 7.0,
    offers: [{ al: "EK", from: ["LHR", "LGW", "STN", "MAN", "BHX", "NCL", "GLA", "EDI"] }, { al: "BA", from: ["LHR"] }, { al: "VS", from: ["LHR"] }, { al: "TK", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Istanbul" }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }] },
  { code: "DOH", city: "Doha", country: "Qatar", region: "Middle East", tags: ["city"], base: 450, hours: 6.6,
    offers: [{ al: "QR", from: ["LHR", "LGW", "MAN", "BHX", "EDI"] }, { al: "BA", from: ["LHR"] }] },
  { code: "AUH", city: "Abu Dhabi", country: "UAE", region: "Middle East", tags: ["city", "beach", "winter-sun"], base: 430, hours: 7.0,
    offers: [{ al: "EY", from: ["LHR", "MAN", "EDI"] }, { al: "BA", from: ["LHR"] }] },
  { code: "EBL", city: "Erbil", country: "Iraq (Kurdistan)", region: "Middle East", tags: ["family-visit"], base: 480, hours: 5.5,
    offers: [{ al: "TK", from: ["LHR", "LGW", "STN", "MAN", "BHX", "EDI"], stops: 1, via: "Istanbul" }, { al: "OS", from: ["LHR", "MAN", "BHX"], stops: 1, via: "Vienna" }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }, { al: "FZ", from: ["MAN", "BHX", "LHR", "GLA", "NCL"], stops: 1, via: "Dubai (Emirates + flydubai)" }] },
  { code: "ISU", city: "Sulaymaniyah", country: "Iraq (Kurdistan)", region: "Middle East", tags: ["family-visit"], base: 520, hours: 5.6,
    offers: [{ al: "TK", from: ["LHR", "LGW", "STN", "MAN", "BHX", "EDI"], stops: 1, via: "Istanbul" }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }, { al: "FZ", from: ["MAN", "BHX", "LHR", "GLA", "NCL"], stops: 1, via: "Dubai (Emirates + flydubai)" }] },
  { code: "BGW", city: "Baghdad", country: "Iraq", region: "Middle East", tags: ["family-visit"], base: 520, hours: 5.8,
    offers: [{ al: "TK", from: ["LHR", "LGW", "STN", "MAN", "BHX", "EDI"], stops: 1, via: "Istanbul" }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }, { al: "FZ", from: ["MAN", "BHX", "LHR"], stops: 1, via: "Dubai (Emirates + flydubai)" }] },
  // ---------- Asia ----------
  { code: "ISB", city: "Islamabad", country: "Pakistan", region: "Asia", tags: ["family-visit"], base: 580, hours: 8.3,
    offers: [{ al: "PK", from: ["LHR", "MAN", "BHX"] }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }, { al: "EK", from: ["LHR", "MAN", "BHX", "NCL", "GLA"], stops: 1, via: "Dubai" }, { al: "TK", from: ["LHR", "MAN", "BHX"], stops: 1, via: "Istanbul" }] },
  { code: "LHE", city: "Lahore", country: "Pakistan", region: "Asia", tags: ["family-visit"], base: 600, hours: 8.5,
    offers: [{ al: "PK", from: ["LHR", "MAN", "BHX"] }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }, { al: "EK", from: ["LHR", "MAN", "BHX", "NCL", "GLA"], stops: 1, via: "Dubai" }, { al: "EY", from: ["LHR", "MAN"], stops: 1, via: "Abu Dhabi" }] },
  { code: "DEL", city: "Delhi", country: "India", region: "Asia", tags: ["city", "family-visit"], base: 520, hours: 9.0,
    offers: [{ al: "BA", from: ["LHR"] }, { al: "VS", from: ["LHR", "MAN"] }, { al: "EK", from: ["LHR", "MAN", "BHX", "NCL", "GLA"], stops: 1, via: "Dubai" }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }] },
  { code: "BOM", city: "Mumbai", country: "India", region: "Asia", tags: ["city", "family-visit"], base: 540, hours: 9.5,
    offers: [{ al: "BA", from: ["LHR"] }, { al: "VS", from: ["LHR"] }, { al: "EK", from: ["LHR", "MAN", "BHX", "NCL", "GLA"], stops: 1, via: "Dubai" }, { al: "EY", from: ["LHR", "MAN"], stops: 1, via: "Abu Dhabi" }] },
  { code: "BKK", city: "Bangkok", country: "Thailand", region: "Asia", tags: ["city", "beach", "winter-sun"], base: 620, hours: 11.5,
    offers: [{ al: "EK", from: ["LHR", "MAN", "BHX", "NCL", "GLA", "EDI"], stops: 1, via: "Dubai" }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }, { al: "EY", from: ["LHR", "MAN"], stops: 1, via: "Abu Dhabi" }, { al: "BA", from: ["LHR"] }] },
  { code: "DPS", city: "Bali", country: "Indonesia", region: "Asia", tags: ["beach", "winter-sun"], base: 780, hours: 17,
    offers: [{ al: "SQ", from: ["LHR", "MAN"], stops: 1, via: "Singapore" }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }, { al: "EK", from: ["LHR", "MAN", "BHX", "NCL", "GLA"], stops: 1, via: "Dubai" }] },
  { code: "SIN", city: "Singapore", country: "Singapore", region: "Asia", tags: ["city", "family"], base: 650, hours: 13.0,
    offers: [{ al: "SQ", from: ["LHR", "MAN", "LGW"] }, { al: "BA", from: ["LHR"] }, { al: "EK", from: ["MAN", "BHX", "NCL", "GLA"], stops: 1, via: "Dubai" }] },
  { code: "MLE", city: "Maldives", country: "Maldives", region: "Asia", tags: ["beach", "winter-sun"], base: 750, hours: 10.5,
    offers: [{ al: "BA", from: ["LGW"] }, { al: "EK", from: ["LHR", "MAN", "BHX", "NCL", "GLA"], stops: 1, via: "Dubai" }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }, { al: "TK", from: ["LHR", "MAN"], stops: 1, via: "Istanbul" }] },
  { code: "HND", city: "Tokyo", country: "Japan", region: "Asia", tags: ["city"], base: 800, hours: 14.0,
    offers: [{ al: "BA", from: ["LHR"] }, { al: "QR", from: ["MAN", "BHX", "EDI"], stops: 1, via: "Doha" }, { al: "TK", from: ["LHR", "MAN"], stops: 1, via: "Istanbul" }] },
  // ---------- Americas ----------
  { code: "JFK", city: "New York", country: "USA", region: "Americas", tags: ["city"], base: 420, hours: 8.0,
    offers: [{ al: "BA", from: ["LHR", "LGW"] }, { al: "VS", from: ["LHR", "MAN"] }, { al: "AA", from: ["LHR", "MAN"] }, { al: "AC", from: ["LHR", "MAN", "EDI"], stops: 1, via: "Toronto" }] },
  { code: "MCO", city: "Orlando (Florida)", country: "USA", region: "Americas", tags: ["family", "beach"], base: 520, hours: 9.5,
    offers: [{ al: "VS", from: ["LHR", "MAN"] }, { al: "BA", from: ["LGW"] }, { al: "BY", from: ["MAN", "LGW", "BHX"] }, { al: "LS", from: ["MAN", "BHX", "STN"] }] },
  { code: "LAS", city: "Las Vegas", country: "USA", region: "Americas", tags: ["city"], base: 560, hours: 11.0,
    offers: [{ al: "VS", from: ["LHR", "MAN"] }, { al: "BA", from: ["LHR"] }, { al: "AA", from: ["MAN", "LHR"], stops: 1, via: "USA hub" }] },
  { code: "YYZ", city: "Toronto", country: "Canada", region: "Americas", tags: ["city", "family-visit"], base: 480, hours: 8.0,
    offers: [{ al: "AC", from: ["LHR", "LGW", "MAN", "EDI", "GLA"] }, { al: "BA", from: ["LHR"] }] },
  { code: "CUN", city: "Cancun", country: "Mexico", region: "Americas", tags: ["beach", "winter-sun", "family"], base: 600, hours: 10.5,
    offers: [{ al: "BY", from: ["MAN", "LGW", "BHX"] }, { al: "VS", from: ["LHR", "MAN"] }, { al: "BA", from: ["LGW"] }] },
  { code: "BGI", city: "Barbados", country: "Barbados", region: "Americas", tags: ["beach", "winter-sun"], base: 620, hours: 9.0,
    offers: [{ al: "BA", from: ["LGW"] }, { al: "VS", from: ["LHR", "MAN"] }, { al: "BY", from: ["LGW", "MAN"] }] },
  // ---------- Africa & Australia ----------
  { code: "CPT", city: "Cape Town", country: "South Africa", region: "Africa", tags: ["city", "beach", "winter-sun"], base: 750, hours: 11.5,
    offers: [{ al: "BA", from: ["LHR"] }, { al: "VS", from: ["LHR"] }, { al: "EK", from: ["MAN", "BHX", "NCL", "GLA"], stops: 1, via: "Dubai" }, { al: "QR", from: ["MAN", "BHX", "EDI"], stops: 1, via: "Doha" }] },
  { code: "SYD", city: "Sydney", country: "Australia", region: "Oceania", tags: ["city", "beach", "family-visit"], base: 1050, hours: 22,
    offers: [{ al: "EK", from: ["LHR", "MAN", "BHX", "NCL", "GLA"], stops: 1, via: "Dubai" }, { al: "QR", from: ["LHR", "MAN", "BHX", "EDI"], stops: 1, via: "Doha" }, { al: "SQ", from: ["LHR", "MAN"], stops: 1, via: "Singapore" }, { al: "BA", from: ["LHR"], stops: 1, via: "Singapore" }] },
];

const HOLIDAY_TYPES = {
  "beach": "Beach",
  "city": "City break",
  "family": "Family holiday",
  "winter-sun": "Winter sun",
  "ski": "Ski",
  "family-visit": "Visiting family",
  "adventure": "Adventure",
  "golf": "Golf",
};
