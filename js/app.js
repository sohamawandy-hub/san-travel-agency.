/* San Travel Agency – flight search
 * Uses the data in data.js. No server needed: open index.html in a browser.
 */
(function () {
  "use strict";

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const gbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
  const airportByCode = Object.fromEntries(UK_AIRPORTS.map((a) => [a.code, a]));
  const destByCode = Object.fromEntries(DESTINATIONS.map((d) => [d.code, d]));
  const LONG_HAUL_HOURS = 6;
  const LOW_COST = ["FR", "U2", "W6", "LS", "BY"]; // no premium / business cabins

  const BAG_OPTIONS = {
    small: { label: "Small under-seat bag only", cabin: false, checked: false },
    cabin: { label: "Cabin bag (overhead locker)", cabin: true, checked: false },
    checked: { label: "Small bag + 1 hold bag (20–23kg)", cabin: false, checked: true },
    both: { label: "Cabin bag + 1 hold bag", cabin: true, checked: true },
  };

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 10000) / 10000; // 0..1
  }

  function parseDate(s) {
    const [y, m, d] = s.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }
  function iso(d) {
    return d.toISOString().slice(0, 10);
  }
  function addDays(d, n) {
    const x = new Date(d.getTime());
    x.setUTCDate(x.getUTCDate() + n);
    return x;
  }
  function today() {
    const n = new Date();
    return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()));
  }
  function fmtDate(d) {
    return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  }
  function fmtHours(h) {
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60 / 5) * 5;
    return `${hrs}h${mins ? " " + String(mins).padStart(2, "0") + "m" : ""}`;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // UK school holidays & peak periods push prices up
  function seasonFactor(d) {
    const m = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    if ((m === 12 && day >= 18) || (m === 1 && day <= 3)) return 1.4; // Christmas
    if (m === 8 || (m === 7 && day >= 18)) return 1.5; // summer holidays
    if (m === 7) return 1.25;
    if (m === 2 && day >= 12 && day <= 22) return 1.2; // Feb half term
    if (m === 4 && day <= 20) return 1.25; // Easter
    if (m === 5 && day >= 23) return 1.2; // May half term
    if (m === 10 && day >= 20) return 1.2; // Oct half term
    if (m === 6 || m === 9) return 1.1;
    if (m === 1 || m === 11) return 0.85;
    if (m === 3) return 0.95;
    return 1.0;
  }

  function weekdayFactor(d) {
    const w = d.getUTCDay();
    if (w === 5 || w === 6) return 1.08; // Fri/Sat
    if (w === 0) return 1.05;
    if (w === 2 || w === 3) return 0.93; // Tue/Wed cheapest
    return 1.0;
  }

  function advanceFactor(depart) {
    const days = Math.round((depart - today()) / 86400000);
    if (days < 7) return 1.4;
    if (days < 21) return 1.2;
    if (days < 45) return 1.08;
    if (days > 270) return 1.05;
    return 1.0;
  }

  const CABIN_FACTOR = { economy: 1, premium: 1.75, business: 3.6 };

  /** Estimated fare per adult (flight only) */
  function farePerPerson(dest, offer, origin, depart, ret, cabin) {
    const airline = AIRLINES[offer.al];
    const ap = airportByCode[origin];
    let base = dest.base * airline.factor * ap.factor;
    if (offer.stops) base *= 0.93;
    const outF = seasonFactor(depart) * weekdayFactor(depart);
    let fare;
    if (ret) {
      const inF = seasonFactor(ret) * weekdayFactor(ret);
      fare = base * (outF + inF) / 2;
    } else {
      fare = base * 0.6 * outF;
    }
    fare *= advanceFactor(depart);
    fare *= CABIN_FACTOR[cabin];
    fare *= 0.9 + 0.22 * hash(`${origin}${dest.code}${offer.al}${iso(depart)}${ret ? iso(ret) : ""}`);
    return Math.max(19, Math.round(fare));
  }

  /** Baggage needed vs. what's included, cost per person for the whole trip */
  function baggage(airlineCode, bagKey, longHaul, legs, cabin) {
    const al = AIRLINES[airlineCode];
    const want = BAG_OPTIONS[bagKey];
    const premium = cabin !== "economy";
    const items = [];
    let cost = 0;

    items.push({ label: "Small bag", detail: al.personal, status: "incl" });

    const cabinIncl = al.cabin.incl || premium;
    if (cabinIncl) {
      items.push({ label: `Cabin bag ${al.cabin.kg}kg`, detail: al.cabin.dims, status: "incl" });
    } else if (want.cabin) {
      const c = al.cabin.fee * legs;
      cost += c;
      items.push({ label: `Cabin bag ${al.cabin.kg}kg`, detail: `${al.cabin.dims} · ${al.cabin.note || "paid extra"}`, status: "added", cost: c });
    } else {
      items.push({ label: "Cabin bag", detail: `Not included – add for ~${gbp(al.cabin.fee)} each way`, status: "no" });
    }

    const checkedIncl = al.checked.incl || (al.checked.inclLongHaul && longHaul) || premium;
    if (checkedIncl) {
      items.push({ label: `Hold bag ${al.checked.kg}kg`, detail: al.checked.note || "Included in fare", status: "incl" });
    } else if (want.checked) {
      const c = al.checked.fee * legs;
      cost += c;
      items.push({ label: `Hold bag ${al.checked.kg}kg`, detail: `${al.checked.note ? al.checked.note + " · " : ""}paid extra`, status: "added", cost: c });
    } else {
      items.push({ label: "Hold bag", detail: `Not included – add for ~${gbp(al.checked.fee)} each way`, status: "no" });
    }
    return { cost, items };
  }

  function originsFor(sel) {
    if (sel === "NEAR") return NEAR;
    if (sel === "ANY") return UK_AIRPORTS.map((a) => a.code);
    return [sel];
  }

  function servedFrom(offer, origin) {
    return offer.from === ALL ? true : offer.from.includes(origin);
  }

  /** All flight options for a destination from the selected origins */
  function optionsFor(dest, q) {
    const out = [];
    const longHaul = dest.hours >= LONG_HAUL_HOURS;
    const legs = q.ret ? 2 : 1;
    for (const origin of originsFor(q.from)) {
      for (const offer of dest.offers) {
        if (!servedFrom(offer, origin)) continue;
        if (q.cabin !== "economy" && LOW_COST.includes(offer.al)) continue;
        if (q.direct && offer.stops) continue;
        const fare = farePerPerson(dest, offer, origin, q.depart, q.ret, q.cabin);
        const bags = baggage(offer.al, q.bags, longHaul, legs, q.cabin);
        const perPerson = fare + bags.cost;
        const duration = dest.hours + (offer.stops ? 2.5 + hash(origin + dest.code + offer.al) * 2 : 0);
        out.push({
          dest, offer, origin, fare, bags, perPerson,
          total: perPerson * q.pax,
          duration,
          airline: AIRLINES[offer.al],
        });
      }
    }
    return out;
  }

  function sortOptions(list, sort) {
    const by = {
      total: (a, b) => a.total - b.total,
      fare: (a, b) => a.fare - b.fare,
      fastest: (a, b) => a.duration - b.duration || a.total - b.total,
    }[sort] || ((a, b) => a.total - b.total);
    return list.sort(by);
  }

  // ------------------------------------------------------------------
  // External "check live price" links
  // ------------------------------------------------------------------
  function googleFlightsUrl(o, q) {
    let text = `Flights from ${o.origin} to ${o.dest.code} on ${iso(q.depart)}`;
    if (q.ret) text += ` through ${iso(q.ret)}`;
    text += ` ${q.pax} passengers ${q.cabin === "economy" ? "" : q.cabin}`;
    return "https://www.google.com/travel/flights?hl=en-GB&curr=GBP&q=" + encodeURIComponent(text.trim());
  }
  function skyscannerUrl(o, q) {
    const ymd = (d) => iso(d).slice(2).replace(/-/g, "");
    const cabin = { economy: "economy", premium: "premiumeconomy", business: "business" }[q.cabin];
    let path = `${o.origin}/${o.dest.code}/${ymd(q.depart)}/`;
    if (q.ret) path += `${ymd(q.ret)}/`;
    return `https://www.skyscanner.net/transport/flights/${path.toLowerCase()}?adultsv2=${q.pax}&cabinclass=${cabin}`;
  }

  // ------------------------------------------------------------------
  // Form
  // ------------------------------------------------------------------
  const form = $("#search-form");

  function fillSelects() {
    const from = $("#from");
    from.innerHTML = `
      <option value="NEAR">Near Sheffield (Manchester, Leeds Bradford, East Midlands)</option>
      <option value="ANY">Any UK airport</option>
      <optgroup label="Airports">${UK_AIRPORTS.map((a) => `<option value="${a.code}">${a.name} (${a.code})</option>`).join("")}</optgroup>`;

    const to = $("#to");
    const regions = [...new Set(DESTINATIONS.map((d) => d.region))];
    to.innerHTML = `<option value="ANY">Anywhere – show me the cheapest</option>` +
      regions.map((r) => `<optgroup label="${r}">${DESTINATIONS.filter((d) => d.region === r)
        .sort((a, b) => a.city.localeCompare(b.city))
        .map((d) => `<option value="${d.code}">${d.city}, ${d.country}</option>`).join("")}</optgroup>`).join("");

    $("#type").innerHTML = `<option value="">Any holiday type</option>` +
      Object.entries(HOLIDAY_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");

    $("#bags").innerHTML = Object.entries(BAG_OPTIONS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("");
    $("#bags").value = "checked";

    const t = today();
    $("#depart").min = iso(addDays(t, 1));
    $("#return").min = iso(addDays(t, 1));
    $("#depart").value = iso(addDays(t, 30));
    $("#return").value = iso(addDays(t, 37));
  }

  function readQuery() {
    const oneWay = $("#trip").value === "oneway";
    const depart = parseDate($("#depart").value);
    let ret = oneWay ? null : parseDate($("#return").value);
    if (ret && ret <= depart) {
      ret = addDays(depart, 7);
      $("#return").value = iso(ret);
    }
    return {
      from: $("#from").value,
      to: $("#to").value,
      depart, ret,
      pax: Math.max(1, Math.min(9, parseInt($("#pax").value, 10) || 1)),
      cabin: $("#cabin").value,
      bags: $("#bags").value,
      type: $("#type").value,
      budget: parseInt($("#budget").value, 10) || 0,
      direct: $("#direct").checked,
      sort: $("#sort").value,
    };
  }

  // ------------------------------------------------------------------
  // Rendering
  // ------------------------------------------------------------------
  const results = $("#results");

  function summaryLine(q) {
    const fromTxt = q.from === "NEAR" ? "airports near Sheffield" : q.from === "ANY" ? "any UK airport" : airportByCode[q.from].name;
    const dates = q.ret ? `${fmtDate(q.depart)} – ${fmtDate(q.ret)}` : `${fmtDate(q.depart)} (one way)`;
    return `${esc(fromTxt)} · ${dates} · ${q.pax} passenger${q.pax > 1 ? "s" : ""} · ${esc(BAG_OPTIONS[q.bags].label.toLowerCase())}`;
  }

  function renderAnywhere(q) {
    let rows = DESTINATIONS
      .filter((d) => !q.type || d.tags.includes(q.type))
      .map((d) => {
        const opts = sortOptions(optionsFor(d, q), "total");
        return opts.length ? { d, best: opts[0], count: opts.length } : null;
      })
      .filter(Boolean)
      .filter((r) => !q.budget || r.best.perPerson <= q.budget);

    rows.sort(q.sort === "fastest" ? (a, b) => a.best.duration - b.best.duration : (a, b) => a.best.perPerson - b.best.perPerson);

    if (!rows.length) {
      results.innerHTML = emptyState("No destinations match. Try a bigger budget, another holiday type or “Any UK airport”.");
      return;
    }

    results.innerHTML = `
      <div class="results-head">
        <h2>Cheapest places to fly · ${rows.length} destinations</h2>
        <p class="muted">${summaryLine(q)}. Prices per person, return, <strong>including the bags you chose</strong>.</p>
      </div>
      <div class="dest-grid">
        ${rows.map(({ d, best, count }) => `
          <button class="dest-card" data-dest="${d.code}" type="button">
            <span class="dest-region">${esc(d.region)}</span>
            <span class="dest-city">${esc(d.city)}</span>
            <span class="dest-country">${esc(d.country)}</span>
            <span class="dest-tags">${d.tags.slice(0, 3).map((t) => `<span class="tag">${esc(HOLIDAY_TYPES[t] || t)}</span>`).join("")}</span>
            <span class="dest-price"><small>from</small> ${gbp(best.perPerson)} <small>pp</small></span>
            <span class="dest-meta">${esc(best.airline.name)} from ${esc(airportByCode[best.origin].name)} · ${best.offer.stops ? "1 stop" : "direct"} · ${fmtHours(best.duration)}</span>
            <span class="dest-meta">${count} flight option${count > 1 ? "s" : ""} · ${bagSummary(best)}</span>
          </button>`).join("")}
      </div>`;

    $$(".dest-card", results).forEach((b) =>
      b.addEventListener("click", () => {
        $("#to").value = b.dataset.dest;
        runSearch(true);
      })
    );
  }

  function bagSummary(o) {
    const hold = o.bags.items[2];
    if (hold.status === "incl") return "hold bag included";
    if (hold.status === "added") return `incl. ${gbp(hold.cost)} hold bag`;
    return "hand luggage only";
  }

  function priceCalendar(dest, q) {
    const tripLen = q.ret ? Math.round((q.ret - q.depart) / 86400000) : 0;
    const cells = [];
    for (let i = -3; i <= 3; i++) {
      const dep = addDays(q.depart, i);
      if (dep <= today()) continue;
      const qq = { ...q, depart: dep, ret: q.ret ? addDays(dep, tripLen) : null };
      const opts = optionsFor(dest, qq);
      if (!opts.length) continue;
      const min = Math.min(...opts.map((o) => o.perPerson));
      cells.push({ dep, min, sel: i === 0 });
    }
    if (cells.length < 2) return "";
    const lowest = Math.min(...cells.map((c) => c.min));
    return `
      <div class="calendar" aria-label="Prices on nearby dates">
        ${cells.map((c) => `
          <button type="button" class="cal-day${c.sel ? " selected" : ""}${c.min === lowest ? " lowest" : ""}" data-date="${iso(c.dep)}">
            <span>${fmtDate(c.dep)}</span><strong>${gbp(c.min)}</strong>
          </button>`).join("")}
      </div>`;
  }

  function renderDestination(q) {
    const dest = destByCode[q.to];
    let opts = optionsFor(dest, q);
    if (q.budget) opts = opts.filter((o) => o.perPerson <= q.budget);
    sortOptions(opts, q.sort);

    const head = `
      <div class="results-head">
        <button type="button" class="link back">← All destinations</button>
        <h2>Flights to ${esc(dest.city)}, ${esc(dest.country)}</h2>
        <p class="muted">${summaryLine(q)}</p>
        ${priceCalendar(dest, q)}
      </div>`;

    if (!opts.length) {
      results.innerHTML = head + emptyState(
        `No flights found from this airport${q.direct ? " with direct flights only" : ""}${q.budget ? " within budget" : ""}. Try “Near Sheffield” or “Any UK airport”${q.cabin !== "economy" ? ", or Economy" : ""}.`);
    } else {
      results.innerHTML = head + `<div class="flight-list">${opts.slice(0, 30).map((o, i) => flightCard(o, q, i)).join("")}</div>`;
    }

    $(".back", results).addEventListener("click", () => {
      $("#to").value = "ANY";
      runSearch(true);
    });
    $$(".cal-day", results).forEach((b) =>
      b.addEventListener("click", () => {
        const newDep = parseDate(b.dataset.date);
        if (q.ret) {
          const len = Math.round((q.ret - q.depart) / 86400000);
          $("#return").value = iso(addDays(newDep, len));
        }
        $("#depart").value = b.dataset.date;
        runSearch(false);
      })
    );
    $$(".enquire", results).forEach((b) =>
      b.addEventListener("click", () => openEnquiry(opts[Number(b.dataset.i)], q))
    );
  }

  function flightTimes(o, q) {
    const h = hash(o.origin + o.offer.al + o.dest.code + iso(q.depart));
    const depMin = 6 * 60 + Math.floor(h * 15 * 12) * 5; // 06:00–20:55
    const arrMin = depMin + Math.round(o.duration * 60 / 5) * 5; // UK time; local time differs
    const t = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    return { dep: t(depMin), arr: t(arrMin), nextDay: arrMin >= 24 * 60 };
  }

  function flightCard(o, q, i) {
    const t = flightTimes(o, q);
    const stopTxt = o.offer.stops ? `1 stop · via ${esc(o.offer.via)}` : "Direct";
    const bagCost = o.bags.cost;
    return `
      <article class="flight${i === 0 ? " best" : ""}">
        ${i === 0 ? `<span class="badge">${q.sort === "fastest" ? "Fastest" : "Best price with bags"}</span>` : ""}
        <div class="flight-main">
          <div class="airline">
            <span class="al-logo" style="--h:${Math.round(hash(o.offer.al) * 360)}">${esc(o.offer.al)}</span>
            <div><strong>${esc(o.airline.name)}</strong><br><span class="muted">${esc(o.airline.type)} · ${esc(q.cabin === "premium" ? "Premium economy" : q.cabin[0].toUpperCase() + q.cabin.slice(1))}</span></div>
          </div>
          <div class="route">
            <div><strong>${t.dep}</strong><br>${esc(o.origin)}</div>
            <div class="route-line"><span>${fmtHours(o.duration)}</span><i></i><span class="${o.offer.stops ? "stops" : "direct"}">${stopTxt}</span></div>
            <div><strong>${t.arr}${t.nextDay ? "<sup>+1</sup>" : ""}</strong><br>${esc(o.dest.code)}</div>
          </div>
          <div class="price">
            <div class="price-total">${gbp(o.total)}</div>
            <div class="muted">${gbp(o.perPerson)} per person${q.ret ? " return" : ""}</div>
          </div>
        </div>
        <div class="flight-detail">
          <ul class="bags">
            ${o.bags.items.map((b) => `
              <li class="bag ${b.status}">
                <span class="bag-icon">${b.status === "no" ? "✕" : b.status === "added" ? "+" : "✓"}</span>
                <span><strong>${esc(b.label)}</strong>${b.status === "added" ? ` <em>${gbp(b.cost)} pp</em>` : b.status === "incl" ? " <em>included</em>" : ""}<br><small>${esc(b.detail)}</small></span>
              </li>`).join("")}
          </ul>
          <div class="breakdown">
            <div><span>Fare</span><span>${gbp(o.fare)} × ${q.pax}</span></div>
            <div><span>Bags</span><span>${bagCost ? `${gbp(bagCost)} × ${q.pax}` : "included"}</span></div>
            <div class="sum"><span>Total</span><span>${gbp(o.total)}</span></div>
            <small class="muted">Departs ${esc(airportByCode[o.origin].name)} ${fmtDate(q.depart)}${q.ret ? ` · returns ${fmtDate(q.ret)}` : ""}. Times are UK time.</small>
          </div>
          <div class="actions">
            <button type="button" class="btn primary enquire" data-i="${i}">Book with San Travel</button>
            <a class="btn" href="${googleFlightsUrl(o, q)}" target="_blank" rel="noopener">Live price: Google Flights</a>
            <a class="btn" href="${skyscannerUrl(o, q)}" target="_blank" rel="noopener">Live price: Skyscanner</a>
          </div>
        </div>
      </article>`;
  }

  function emptyState(msg) {
    return `<div class="empty"><p>${esc(msg)}</p></div>`;
  }

  function runSearch(scroll) {
    const q = readQuery();
    if (q.to === "ANY") renderAnywhere(q);
    else renderDestination(q);
    if (scroll) results.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ------------------------------------------------------------------
  // Booking enquiry
  // ------------------------------------------------------------------
  const dialog = $("#enquiry");

  function openEnquiry(o, q) {
    const lines = [
      `Flight enquiry – ${AGENCY.name}`,
      `Route: ${airportByCode[o.origin].name} (${o.origin}) → ${o.dest.city} (${o.dest.code})`,
      `Airline: ${o.airline.name} (${o.offer.stops ? "1 stop via " + o.offer.via : "direct"})`,
      `Dates: ${fmtDate(q.depart)}${q.ret ? " – " + fmtDate(q.ret) : " (one way)"}`,
      `Passengers: ${q.pax} · Cabin: ${q.cabin}`,
      `Baggage: ${BAG_OPTIONS[q.bags].label}`,
      `Estimated total: ${gbp(o.total)} (${gbp(o.perPerson)} pp)`,
    ];
    $("#enq-summary").textContent = lines.slice(1).join("\n");
    dialog.dataset.text = lines.join("\n");

    const wa = $("#enq-whatsapp"), em = $("#enq-email"), ph = $("#enq-phone");
    wa.hidden = !AGENCY.whatsapp;
    em.hidden = !AGENCY.email;
    ph.hidden = !AGENCY.phone;
    if (AGENCY.phone) {
      ph.href = "tel:" + AGENCY.phone.replace(/\s/g, "");
      ph.textContent = "Call " + AGENCY.phone;
    }
    $("#enq-copied").hidden = true;
    dialog.showModal();
  }

  function enquiryText() {
    const name = $("#enq-name").value.trim();
    const contact = $("#enq-contact").value.trim();
    const notes = $("#enq-notes").value.trim();
    let text = dialog.dataset.text;
    if (name) text += `\nName: ${name}`;
    if (contact) text += `\nContact: ${contact}`;
    if (notes) text += `\nNotes: ${notes}`;
    return text;
  }

  function bindEnquiry() {
    $("#enq-close").addEventListener("click", () => dialog.close());
    $("#enq-whatsapp").addEventListener("click", () => {
      window.open(`https://wa.me/${AGENCY.whatsapp}?text=${encodeURIComponent(enquiryText())}`, "_blank", "noopener");
    });
    $("#enq-email").addEventListener("click", () => {
      window.location.href = `mailto:${AGENCY.email}?subject=${encodeURIComponent("Flight enquiry")}&body=${encodeURIComponent(enquiryText())}`;
    });
    $("#enq-copy").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(enquiryText());
        $("#enq-copied").hidden = false;
      } catch (e) {
        window.prompt("Copy these details:", enquiryText());
      }
    });
  }

  // ------------------------------------------------------------------
  // Baggage guide
  // ------------------------------------------------------------------
  function renderBagGuide() {
    const rows = Object.entries(AIRLINES)
      .sort((a, b) => a[1].name.localeCompare(b[1].name))
      .map(([, a]) => {
        const cabin = a.cabin.incl ? `<span class="yes">✓ ${a.cabin.kg}kg included</span>` : `<span class="no">+ ~${gbp(a.cabin.fee)} each way</span><br><small>${esc(a.cabin.note || "")}</small>`;
        let hold;
        if (a.checked.incl) hold = `<span class="yes">✓ ${a.checked.kg}kg included</span>`;
        else if (a.checked.inclLongHaul) hold = `<span class="yes">✓ ${a.checked.kg}kg on long-haul</span><br><span class="no">+ ~${gbp(a.checked.fee)} each way short-haul</span>`;
        else hold = `<span class="no">+ ~${gbp(a.checked.fee)} each way (${a.checked.kg}kg)</span>`;
        return `<tr>
          <td><strong>${esc(a.name)}</strong><br><small class="muted">${esc(a.type)}</small></td>
          <td>${esc(a.personal)}</td>
          <td>${cabin}<br><small class="muted">${esc(a.cabin.dims)}</small></td>
          <td>${hold}${a.checked.note ? `<br><small class="muted">${esc(a.checked.note)}</small>` : ""}</td>
        </tr>`;
      }).join("");
    $("#bag-table tbody").innerHTML = rows;
  }

  // ------------------------------------------------------------------
  // Init
  // ------------------------------------------------------------------
  function init() {
    fillSelects();
    renderBagGuide();
    bindEnquiry();
    $$(".agency-name").forEach((el) => (el.textContent = AGENCY.name));
    const contact = [AGENCY.phone && `☎ ${AGENCY.phone}`, AGENCY.email && `✉ ${AGENCY.email}`].filter(Boolean).join(" · ");
    $("#footer-contact").textContent = contact || `${AGENCY.city}, South Yorkshire`;

    $("#trip").addEventListener("change", () => {
      $("#return-wrap").hidden = $("#trip").value === "oneway";
    });
    $("#depart").addEventListener("change", () => {
      const d = parseDate($("#depart").value);
      if (parseDate($("#return").value) <= d) $("#return").value = iso(addDays(d, 7));
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      runSearch(true);
    });
    ["#sort", "#direct", "#type", "#budget", "#bags"].forEach((s) =>
      $(s).addEventListener("change", () => runSearch(false))
    );
    $$("[data-quick]").forEach((b) =>
      b.addEventListener("click", () => {
        $("#to").value = "ANY";
        $("#type").value = b.dataset.quick;
        runSearch(true);
      })
    );
    runSearch(false);
  }

  // expose a few functions for testing
  window.SanTravel = { farePerPerson, baggage, optionsFor, seasonFactor };
  init();
})();
