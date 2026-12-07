# San Travel Agency – Sheffield

Flight search website for San Travel Agency. Customers pick a UK airport (or
"Near Sheffield" / "Any UK airport"), a destination (or **Anywhere**), dates,
passengers and the luggage they need. The site shows:

- **Prices per person and in total, including the bags they chose**, so a cheap
  Ryanair fare with a paid hold bag is compared fairly against Jet2 or Turkish
  Airlines with a bag included.
- **Baggage for each flight**: what's free, what costs extra and how much, with
  bag sizes and weights.
- **Anywhere search**: the cheapest destinations, filtered by holiday type
  (beach, winter sun, city break, family, visiting family, ski) and budget.
- A **7-day price strip** to find cheaper dates nearby.
- **Live price** buttons that open Google Flights / Skyscanner with the search
  filled in, and a **Book with San Travel** button that sends the flight
  details to the agency by WhatsApp or email.
- A **Baggage guide** table for every airline.

Covers 13 UK airports (Manchester, Leeds Bradford, East Midlands, Birmingham,
Liverpool, Newcastle, the London airports, Bristol, Edinburgh, Glasgow) and
61 destinations across Europe, Turkey, Egypt, the Middle East (including
Erbil, Sulaymaniyah and Baghdad), Asia, the Americas, Africa and Australia.

## Use it

No install needed. Open `index.html` in a browser, or host the folder on any
static web host (GitHub Pages, Netlify, etc.).

## Set your contact details

Edit the top of `js/data.js`:

```js
const AGENCY = {
  name: "San Travel Agency",
  city: "Sheffield",
  phone: "0114 ...",
  whatsapp: "4477...",   // digits only, with country code
  email: "bookings@...",
};
```

The WhatsApp, email and call buttons only appear once these are filled in.

## About the prices

Prices are **estimated guide prices**, not live fares. Each route has a typical
base fare which is adjusted for the airline, the departure airport, school
holidays and peak season, day of the week and how far ahead the trip is.
Customers can click through to Google Flights or Skyscanner for the exact
price today. To change a fare, edit the `base` value for the destination in
`js/data.js`; to change a baggage fee, edit the airline in `AIRLINES`.

Baggage allowances are typical for standard economy fares and airlines change
them often, so confirm before taking payment.

## Files

- `index.html` – the page
- `css/styles.css` – styling
- `js/data.js` – airports, airlines, baggage rules, destinations, agency details
- `js/app.js` – search, pricing and baggage calculations
