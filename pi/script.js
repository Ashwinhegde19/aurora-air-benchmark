/* =========================================================
   AURORA AIR — Booking Experience
   Vanilla ES module. No frameworks, no libraries.
   ========================================================= */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const prefersReduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const debounce = (fn, wait = 80) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
};

const money = (n) => "$" + Number(n).toLocaleString("en-US");
const durationLabel = (min) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}h ${String(m).padStart(2, "0")}m`;
};

/* FLIP: animate layout changes of persistent elements */
function flip(elements, mutate, duration = 520) {
  if (prefersReduced() || !elements.length) {
    mutate();
    return;
  }
  const first = new Map();
  elements.forEach((el) => first.set(el, el.getBoundingClientRect()));
  mutate();
  const last = new Map();
  elements.forEach((el) => last.set(el, el.getBoundingClientRect()));
  elements.forEach((el) => {
    const f = first.get(el);
    const l = last.get(el);
    const dx = f.left - l.left;
    const dy = f.top - l.top;
    if (!dx && !dy) return;
    el.style.transition = "none";
    el.style.transform = `translate(${dx}px, ${dy}px)`;
    requestAnimationFrame(() => {
      el.style.transition = `transform ${duration}ms cubic-bezier(0.16,1,0.3,1)`;
      el.style.transform = "";
    });
    setTimeout(() => {
      el.style.transition = "";
      el.style.transform = "";
    }, duration + 80);
  });
}

/* =========================================================
   STATE
   ========================================================= */
const state = {
  step: 1,
  sort: "price",
  selectedFlightId: null,
  premiumAllowed: false,
  seats: {}, // id -> { type, price, selected, letter, row }
  selectedSeats: [],
};

const FLIGHTS = [
  { id: "AA118", from: "JFK", to: "KIX", depart: "21:40", arrive: "01:55+1", durationMin: 845, aircraft: "Aurora A350", price: 2450, stops: 0 },
  { id: "AA204", from: "JFK", to: "KIX", depart: "18:10", arrive: "22:30+1", durationMin: 910, aircraft: "Aurora A330neo", price: 2180, stops: 0 },
  { id: "AA330", from: "JFK", to: "KIX", depart: "09:25", arrive: "13:05+1", durationMin: 800, aircraft: "Aurora A350", price: 2890, stops: 0 },
  { id: "AA512", from: "JFK", to: "KIX", depart: "23:55", arrive: "04:40+1", durationMin: 960, aircraft: "Aurora A330neo", price: 1990, stops: 0 },
];

const SEAT_CFG = {
  rows: 5,
  cols: ["A", "B", "C", "D", "E", "F", "G", "H"],
  premiumRows: [1],
  unavailable: ["2C", "3F", "4A", "5H"],
  priceStandard: 180,
  pricePremium: 520,
  size: 34,
  gap: 10,
  aisle: 26,
  padX: 18,
  padTop: 40,
};

/* =========================================================
   THEME
   ========================================================= */
class Theme {
  constructor() {
    this.root = document.documentElement;
    this.btn = $("#themeToggle");
    this.stored = localStorage.getItem("aurora-theme");
    this.system = window.matchMedia("(prefers-color-scheme: light)");
    this.apply(this.stored || (this.system.matches ? "light" : "dark"));
    this.btn.addEventListener("click", () => {
      const next = this.root.getAttribute("data-theme") === "light" ? "dark" : "light";
      localStorage.setItem("aurora-theme", next);
      this.apply(next);
    });
    this.system.addEventListener("change", (e) => {
      if (!localStorage.getItem("aurora-theme")) this.apply(e.matches ? "light" : "dark");
    });
  }
  apply(theme) {
    this.root.setAttribute("data-theme", theme);
    const light = theme === "light";
    this.btn.setAttribute("aria-pressed", String(light));
    this.btn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
  }
}

/* =========================================================
   CUSTOM DROPDOWN (listbox + focus trap)
   ========================================================= */
class Dropdown {
  constructor({ root, onChange }) {
    this.root = root;
    this.trigger = $(".dropdown__trigger", root);
    this.list = $(".dropdown__list", root);
    this.options = $$(".dropdown__option", root);
    this.valueEl = $("#sortValue");
    this.onChange = onChange;
    this.open = false;
    this.active = 0;

    this.trigger.addEventListener("click", () => this.toggle());
    this.options.forEach((opt, i) => {
      opt.addEventListener("click", () => this.choose(i));
      opt.addEventListener("mouseenter", () => this.setActive(i));
    });
    this.list.addEventListener("keydown", (e) => this.onKey(e));
    document.addEventListener("click", (e) => {
      if (this.open && !this.root.contains(e.target)) this.close();
    });
  }

  toggle() {
    this.open ? this.close() : this.show();
  }

  show() {
    this.open = true;
    this.list.hidden = false;
    this.trigger.setAttribute("aria-expanded", "true");
    this.active = Math.max(0, this.options.findIndex((o) => o.getAttribute("aria-selected") === "true"));
    this.setActive(this.active);
    this.options[this.active].focus();
  }

  close() {
    this.open = false;
    this.list.hidden = true;
    this.trigger.setAttribute("aria-expanded", "false");
    this.trigger.focus();
  }

  setActive(i) {
    this.active = i;
    this.options.forEach((o, idx) => {
      const on = idx === i;
      o.classList.toggle("is-active", on);
      o.tabIndex = on ? 0 : -1;
    });
  }

  choose(i) {
    const opt = this.options[i];
    const value = opt.dataset.value;
    this.options.forEach((o) => o.setAttribute("aria-selected", String(o === opt)));
    this.valueEl.textContent = opt.textContent;
    this.onChange(value);
    this.close();
  }

  onKey(e) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        this.setActive((this.active + 1) % this.options.length);
        this.options[this.active].focus();
        break;
      case "ArrowUp":
        e.preventDefault();
        this.setActive((this.active - 1 + this.options.length) % this.options.length);
        this.options[this.active].focus();
        break;
      case "Home":
        e.preventDefault();
        this.setActive(0);
        this.options[0].focus();
        break;
      case "End":
        e.preventDefault();
        this.setActive(this.options.length - 1);
        this.options[this.active].focus();
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        this.choose(this.active);
        break;
      case "Escape":
        e.preventDefault();
        this.close();
        break;
      case "Tab": {
        // Focus trap inside the listbox
        e.preventDefault();
        if (e.shiftKey && this.active === 0) this.setActive(this.options.length - 1);
        else if (!e.shiftKey && this.active === this.options.length - 1) this.setActive(0);
        else this.setActive(this.active + (e.shiftKey ? -1 : 1));
        this.options[this.active].focus();
        break;
      }
    }
  }
}

/* =========================================================
   FLIGHTS (template + FLIP sort)
   ========================================================= */
class Flights {
  constructor({ list, template }) {
    this.list = list;
    this.template = template;
    this.cards = new Map();
    this.build();
  }

  build() {
    const sorted = [...FLIGHTS].sort(this.comparator());
    sorted.forEach((f) => {
      const card = this.buildCard(f);
      this.cards.set(f.id, card);
      this.list.appendChild(card);
    });
  }

  comparator() {
    return (a, b) =>
      state.sort === "price" ? a.price - b.price : a.durationMin - b.durationMin;
  }

  buildCard(flight) {
    const node = this.template.content.firstElementChild.cloneNode(true);
    node.dataset.id = flight.id;
    $("[data-depart-code]", node).textContent = flight.from;
    $("[data-depart-time]", node).textContent = flight.depart;
    $("[data-arrive-code]", node).textContent = flight.to;
    $("[data-arrive-time]", node).textContent = flight.arrive;
    $("[data-duration]", node).textContent = durationLabel(flight.durationMin);
    $("[data-stops]", node).textContent = flight.stops === 0 ? "Nonstop" : `${flight.stops} stop`;
    $("[data-aircraft]", node).textContent = flight.aircraft;
    $("[data-flight-id]", node).textContent = flight.id;
    $("[data-price]", node).textContent = flight.price.toLocaleString("en-US");

    const select = () => this.select(flight.id);
    node.addEventListener("click", select);
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        this.focusRelative(node, 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        this.focusRelative(node, -1);
      }
    });
    return node;
  }

  focusRelative(node, dir) {
    const all = $$(".flight", this.list);
    const i = all.indexOf(node);
    const next = all[i + dir];
    if (next) next.focus();
  }

  select(id) {
    state.selectedFlightId = id;
    this.cards.forEach((card, cid) => {
      card.setAttribute("aria-checked", String(cid === id));
    });
    const err = $("#flightError");
    err.hidden = true;
    err.textContent = "";
  }

  sort(key) {
    state.sort = key;
    const sorted = [...FLIGHTS].sort(this.comparator());
    const els = sorted.map((f) => this.cards.get(f.id));
    flip(els, () => els.forEach((el) => this.list.appendChild(el)));
  }
}

/* =========================================================
   SEAT MAP (inline SVG, keyboard, live region)
   ========================================================= */
class SeatMap {
  constructor() {
    this.svg = $("#seatSvg");
    this.rowsGroup = $("#seatRows");
    this.mapEl = $("#seatMap");
    this.tooltip = $("#seatTooltip");
    this.error = $("#seatError");
    this.announcer = $("#seatAnnouncer");
    this.seatEls = new Map();
    this.buildGeometry();
    this.build();
  }

  buildGeometry() {
    const { cols, size, gap, aisle, padX, padTop, rows } = SEAT_CFG;
    let x = padX;
    this.colX = {};
    cols.forEach((c) => {
      this.colX[c] = x;
      x += size + gap;
      if (c === "B" || c === "F") x += aisle;
    });
    this.width = this.colX["H"] + size + padX;
    this.rowY = (row) => padTop + (row - 1) * (size + gap);
    this.height = padTop + rows * (size + gap) + 12;
    this.svg.setAttribute("viewBox", `0 0 ${this.width} ${this.height}`);
  }

  build() {
    const { rows, cols, premiumRows, unavailable, priceStandard, pricePremium } = SEAT_CFG;
    const SVGNS = "http://www.w3.org/2000/svg";

    const fuselage = document.createElementNS(SVGNS, "rect");
    fuselage.setAttribute("class", "seat-fuselage");
    fuselage.setAttribute("x", "6");
    fuselage.setAttribute("y", "10");
    fuselage.setAttribute("width", String(this.width - 12));
    fuselage.setAttribute("height", String(this.height - 20));
    fuselage.setAttribute("rx", "42");
    this.rowsGroup.appendChild(fuselage);

    const tpl = $("#seat-template");
    const seatNode = tpl.content.querySelector(".seat");

    for (let r = 1; r <= rows; r++) {
      const rowLabel = document.createElementNS(SVGNS, "text");
      rowLabel.setAttribute("class", "seat-rowlabel");
      rowLabel.setAttribute("x", "2");
      rowLabel.setAttribute("y", String(this.rowY(r) + SEAT_CFG.size / 2 + 4));
      rowLabel.setAttribute("font-size", "11");
      rowLabel.textContent = r;
      this.rowsGroup.appendChild(rowLabel);

      cols.forEach((letter) => {
        const id = `${r}${letter}`;
        const isPremium = premiumRows.includes(r);
        const isUnavailable = unavailable.includes(id);
        const type = isUnavailable ? "unavailable" : isPremium ? "premium" : "standard";
        const price = isPremium ? pricePremium : priceStandard;

        state.seats[id] = { type, price, selected: false, letter, row: r };

        const g = seatNode.cloneNode(true);
        g.setAttribute("transform", `translate(${this.colX[letter]}, ${this.rowY(r)})`);
        g.classList.add(`seat--${type}`);
        g.dataset.id = id;
        g.setAttribute("role", "button");
        g.setAttribute("tabindex", type === "unavailable" ? "-1" : "0");
        g.setAttribute("aria-pressed", "false");
        g.setAttribute(
          "aria-label",
          `Seat ${id}, ${type}${type !== "unavailable" ? `, ${money(price)}` : ""}`
        );
        $(".seat__label", g).textContent = letter;

        const toggle = () => this.toggleSeat(id);
        g.addEventListener("click", toggle);
        g.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        });
        g.addEventListener("mouseenter", () => this.showTooltip(id, g));
        g.addEventListener("mouseleave", () => this.hideTooltip());
        g.addEventListener("focus", () => this.showTooltip(id, g));
        g.addEventListener("blur", () => this.hideTooltip());

        this.seatEls.set(id, g);
        this.rowsGroup.appendChild(g);
      });
    }
  }

  toggleSeat(id) {
    const seat = state.seats[id];
    if (!seat || seat.type === "unavailable") return;
    if (seat.type === "premium" && !state.premiumAllowed) {
      this.showError("Enable premium selection to choose premium seats.");
      return;
    }
    this.clearError();
    seat.selected = !seat.selected;
    const g = this.seatEls.get(id);
    g.classList.toggle("seat--selected", seat.selected);
    g.setAttribute("aria-pressed", String(seat.selected));
    this.announce(id, seat);
    Sidebar.render();
  }

  showError(msg) {
    this.error.hidden = false;
    this.error.textContent = msg;
  }
  clearError() {
    this.error.hidden = true;
    this.error.textContent = "";
  }

  announce(id, seat) {
    const verb = seat.selected ? "selected" : "deselected";
    this.announcer.textContent = `Seat ${id} ${verb}. Current total: ${money(this.total())}.`;
  }

  total() {
    const flight = FLIGHTS.find((f) => f.id === state.selectedFlightId);
    const base = flight ? flight.price : 0;
    const seats = state.selectedSeats
      .reduce((sum, id) => sum + (state.seats[id] ? state.seats[id].price : 0), 0);
    return base + seats;
  }

  recomputeSelection() {
    state.selectedSeats = Object.keys(state.seats).filter((id) => state.seats[id].selected);
  }

  showTooltip(id, g) {
    const seat = state.seats[id];
    const label =
      seat.type === "unavailable"
        ? `Seat ${id} · Unavailable`
        : `Seat ${id} · ${seat.type === "premium" ? "Premium" : "Available"} · ${money(seat.price)}`;
    this.tooltip.textContent = label;
    const r = g.getBoundingClientRect();
    const w = this.mapEl.getBoundingClientRect();
    this.tooltip.style.left = `${r.left - w.left + r.width / 2}px`;
    this.tooltip.style.top = `${r.top - w.top}px`;
    this.tooltip.style.transform = "translate(-50%, calc(-100% - 10px))";
    this.tooltip.classList.add("is-visible");
    this.tooltip.setAttribute("aria-hidden", "false");
  }
  hideTooltip() {
    this.tooltip.classList.remove("is-visible");
    this.tooltip.setAttribute("aria-hidden", "true");
  }
}

/* =========================================================
   SIDEBAR (selected seats + total)
   ========================================================= */
const Sidebar = {
  render() {
    SeatMapInstance.recomputeSelection();
    const list = $("#seatList");
    const totalEl = $("#seatTotal");
    list.innerHTML = "";

    if (!state.selectedSeats.length) {
      const empty = document.createElement("li");
      empty.className = "seat-side__empty";
      empty.textContent = "No seats selected yet.";
      list.appendChild(empty);
    } else {
      state.selectedSeats.forEach((id) => {
        const seat = state.seats[id];
        const li = document.createElement("li");
        li.className = "seat-chip";
        li.innerHTML = `
          <span class="seat-chip__id">${id}</span>
          <span class="seat-chip__price">${money(seat.price)}</span>
          <button class="seat-chip__remove" type="button" aria-label="Remove seat ${id}">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>
          </button>`;
        $(".seat-chip__remove", li).addEventListener("click", () => {
          SeatMapInstance.toggleSeat(id);
        });
        list.appendChild(li);
      });
    }
    totalEl.textContent = money(SeatMapInstance.total());
  },
};

/* =========================================================
   WIZARD (steps, FLIP height, progress, validation)
   ========================================================= */
class Wizard {
  constructor() {
    this.stage = $("#stage");
    this.panels = {
      1: $("#step-1"),
      2: $("#step-2"),
      3: $("#step-3"),
    };
    this.progress = $$(".progress__step");

    $$("[data-next]").forEach((b) =>
      b.addEventListener("click", () => this.next(Number(b.dataset.next)))
    );
    $$("[data-prev]").forEach((b) =>
      b.addEventListener("click", () => this.prev(Number(b.dataset.prev)))
    );
    this.updateProgress();
  }

  validate(step) {
    if (step === 1) {
      if (!state.selectedFlightId) {
        const err = $("#flightError");
        err.hidden = false;
        err.textContent = "Please select a flight to continue.";
        $(".flight", this.panels[1])?.focus();
        return false;
      }
      $("#flightError").hidden = true;
      return true;
    }
    if (step === 2) {
      SeatMapInstance.recomputeSelection();
      if (!state.selectedSeats.length) {
        SeatMapInstance.showError("Select at least one seat to continue.");
        return false;
      }
      SeatMapInstance.clearError();
      return true;
    }
    return true;
  }

  next(to) {
    if (!this.validate(state.step)) return;
    if (to === 3) Payment.populate();
    this.go(to, 1);
  }
  prev(to) {
    this.go(to, -1);
  }

  go(to, dir) {
    if (to === state.step) return;
    const stage = this.stage;
    const current = this.panels[state.step];
    const next = this.panels[to];

    if (prefersReduced()) {
      current.classList.remove("is-active");
      current.hidden = true;
      next.hidden = false;
      next.classList.add("is-active");
      state.step = to;
      this.updateProgress();
      next.scrollIntoView({ block: "start" });
      return;
    }

    const firstH = stage.offsetHeight;
    stage.dataset.dir = dir < 0 ? "back" : "forward";
    current.classList.remove("is-active");
    current.classList.add("is-leaving");
    next.hidden = false;
    next.classList.add("is-active");
    const lastH = stage.offsetHeight;

    if (firstH !== lastH) {
      stage.style.height = `${firstH}px`;
      stage.style.overflow = "hidden";
      void stage.offsetHeight;
      stage.style.transition = "height 0.5s cubic-bezier(0.16,1,0.3,1)";
      stage.style.height = `${lastH}px`;
      // Height animation only; ignore bubbling opacity transitions from the panel.
      const finish = () => {
        if (stage.dataset._finishing) return;
        stage.dataset._finishing = "1";
        stage.style.height = "";
        stage.style.transition = "";
        stage.style.overflow = "";
        current.classList.remove("is-leaving");
        current.hidden = true;
        delete stage.dataset._finishing;
      };
      setTimeout(finish, 560);
    } else {
      current.classList.remove("is-leaving");
      current.hidden = true;
    }
    state.step = to;
    this.updateProgress();
    next.scrollIntoView({ block: "start" });
  }

  updateProgress() {
    this.progress.forEach((el) => {
      const s = Number(el.dataset.step);
      el.classList.toggle("is-active", s === state.step);
      el.classList.toggle("is-done", s < state.step);
    });
  }
}

/* =========================================================
   PAYMENT (floating labels, formatting, validation)
   ========================================================= */
class Payment {
  static init() {
    this.form = $("#payForm");
    this.amountEl = $("#payAmount");
    this.success = $("#paySuccess");

    const cardNum = $("#cardNumber");
    const expiry = $("#cardExpiry");

    const debouncedSync = debounce(() => {}, 80);

    cardNum.addEventListener("input", () => {
      cardNum.value = Payment.formatCard(cardNum.value);
      debouncedSync();
    });
    expiry.addEventListener("input", () => {
      expiry.value = Payment.formatExpiry(expiry.value);
    });

    $$(".field__input", this.form).forEach((input) => {
      input.addEventListener("blur", () => Payment.validateField(input));
    });

    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      Payment.submit();
    });

    $("#payRestart").addEventListener("click", () => location.reload());
  }

  static formatCard(v) {
    return v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
  }
  static formatExpiry(v) {
    let d = v.replace(/\D/g, "").slice(0, 4);
    if (d.length >= 3) d = `${d.slice(0, 2)}/${d.slice(2)}`;
    return d;
  }

  static validateField(input) {
    const field = input.closest(".field");
    const errEl = $(`.field__error[data-for="${input.id}"]`);
    const val = input.value.trim();
    let msg = "";

    if (input.id === "cardName") {
      if (val.length < 2) msg = "Enter the cardholder name.";
    } else if (input.id === "cardNumber") {
      if (input.value.replace(/\s/g, "").length !== 16) msg = "Card number must be 16 digits.";
    } else if (input.id === "cardExpiry") {
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(val)) msg = "Use MM/YY format.";
    } else if (input.id === "cardCvc") {
      if (!/^\d{3,4}$/.test(val)) msg = "CVC must be 3–4 digits.";
    }

    field.classList.toggle("is-error", Boolean(msg));
    errEl.textContent = msg;
    return !msg;
  }

  static populate() {
    const flight = FLIGHTS.find((f) => f.id === state.selectedFlightId);
    SeatMapInstance.recomputeSelection();
    const seatsTotal = state.selectedSeats.reduce(
      (s, id) => s + (state.seats[id] ? state.seats[id].price : 0),
      0
    );
    const total = (flight ? flight.price : 0) + seatsTotal;

    $("#reviewItinerary").innerHTML = `
      <div><dt>Flight</dt><dd>${flight.id} · ${flight.from} → ${flight.to}</dd></div>
      <div><dt>Departs</dt><dd>${flight.depart}</dd></div>
      <div><dt>Arrives</dt><dd>${flight.arrive}</dd></div>
      <div><dt>Aircraft</dt><dd>${flight.aircraft}</dd></div>
      <div><dt>Seats</dt><dd>${state.selectedSeats.join(", ") || "—"}</dd></div>
      <div><dt>Base fare</dt><dd>${money(flight.price)}</dd></div>
      <div><dt>Seats</dt><dd>${money(seatsTotal)}</dd></div>`;
    Payment.amountEl.textContent = money(total);
  }

  static submit() {
    const inputs = $$(".field__input", Payment.form);
    const invalid = inputs.filter((i) => !Payment.validateField(i));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    const flight = FLIGHTS.find((f) => f.id === state.selectedFlightId);
    SeatMapInstance.recomputeSelection();
    const total = SeatMapInstance.total();
    Payment.form.hidden = true;
    Payment.success.hidden = false;
    $("#paySuccessMsg").textContent = `Flight ${flight.id} to ${flight.to}, seats ${state.selectedSeats.join(
      ", "
    )}. Total charged ${money(total)}.`;
    Payment.success.scrollIntoView({ block: "center" });
  }
}

/* =========================================================
   BOOT
   ========================================================= */
let SeatMapInstance;

document.addEventListener("DOMContentLoaded", () => {
  new Theme();

  const flights = new Flights({
    list: $("#flightList"),
    template: $("#flight-template"),
  });

  new Dropdown({
    root: $("#sortDropdown"),
    onChange: (value) => flights.sort(value),
  });

  SeatMapInstance = new SeatMap();
  Sidebar.render();

  $("#premiumToggle").addEventListener("change", (e) => {
    state.premiumAllowed = e.target.checked;
    if (!state.premiumAllowed) {
      // Deselect any premium seats that are no longer allowed
      Object.keys(state.seats).forEach((id) => {
        const seat = state.seats[id];
        if (seat.type === "premium" && seat.selected) {
          SeatMapInstance.toggleSeat(id);
        }
      });
    }
    SeatMapInstance.clearError();
    Sidebar.render();
  });

  new Wizard();
  Payment.init();
});
