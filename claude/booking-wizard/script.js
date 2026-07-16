/* =========================================================
   AURORA AIR — Reserve a Journey (Round 3)
   Multi-step booking SPA · vanilla ES6+, no dependencies
   ========================================================= */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     Utilities
     --------------------------------------------------------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function debounce(fn, wait) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  // FLIP: First, Last, Invert, Play
  function flip(elements, mutate) {
    if (reduceMotion) {
      mutate();
      return;
    }
    const first = elements.map((el) => el.getBoundingClientRect());
    mutate();
    const last = elements.map((el) => el.getBoundingClientRect());
    elements.forEach((el, i) => {
      const dx = first[i].left - last[i].left;
      const dy = first[i].top - last[i].top;
      if (!dx && !dy) return;
      el.classList.add("flip-anim");
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      el.getBoundingClientRect(); // force reflow
      requestAnimationFrame(() => {
        el.style.transform = "";
      });
      el.addEventListener(
        "transitionend",
        function te() {
          el.classList.remove("flip-anim");
          el.style.transform = "";
          el.removeEventListener("transitionend", te);
        },
        { once: true }
      );
    });
  }

  const money = (n) => "$" + n.toLocaleString("en-US");

  /* ---------------------------------------------------------
     State
     --------------------------------------------------------- */
  class Store {
    constructor() {
      this.flights = [
        { id: "AA104", from: "JFK", to: "KIX", depart: "21:40", arrive: "11:25", arrivePlus: true, durationMin: 885, aircraft: "Boeing 777-300ER", stops: 0, price: 2450 },
        { id: "AA210", from: "JFK", to: "KIX", depart: "12:10", arrive: "16:30", arrivePlus: false, durationMin: 1040, aircraft: "Airbus A350-900", stops: 1, price: 1980 },
        { id: "AA318", from: "JFK", to: "KIX", depart: "18:55", arrive: "09:40", arrivePlus: true, durationMin: 945, aircraft: "Boeing 787-9", stops: 0, price: 2720 },
        { id: "AA402", from: "JFK", to: "KIX", depart: "09:30", arrive: "14:05", arrivePlus: true, durationMin: 1175, aircraft: "Airbus A380-800", stops: 1, price: 1640 }
      ];
      this.sort = "price";
      this.selectedFlightId = null;
      this.seats = new Map(); // id -> { id, type, price }
      this.premiumEnabled = false;
      this.step = 1;
    }
    get selectedFlight() {
      return this.flights.find((f) => f.id === this.selectedFlightId) || null;
    }
    get baseFare() {
      return this.selectedFlight ? this.selectedFlight.price : 0;
    }
    get premiumTotal() {
      let t = 0;
      this.seats.forEach((s) => (t += s.price));
      return t;
    }
    get total() {
      return this.baseFare + this.premiumTotal;
    }
    get seatCount() {
      return this.seats.size;
    }
  }

  /* ---------------------------------------------------------
     Theme toggle
     --------------------------------------------------------- */
  class Theme {
    constructor() {
      this.html = document.documentElement;
      this.btn = $("#themeToggle");
      this.key = "aurora-theme";
      this.sync();
      this.btn.addEventListener("click", () => this.toggle());
      const mq = window.matchMedia("(prefers-color-scheme: light)");
      const onChange = (e) => {
        let stored = null;
        try { stored = localStorage.getItem(this.key); } catch (err) {}
        if (!stored) {
          this.html.setAttribute("data-theme", e.matches ? "light" : "dark");
          this.sync();
        }
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
    sync() {
      const light = this.html.getAttribute("data-theme") === "light";
      this.btn.setAttribute("aria-pressed", String(light));
      this.btn.setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
    }
    toggle() {
      const next = this.html.getAttribute("data-theme") === "light" ? "dark" : "light";
      this.html.setAttribute("data-theme", next);
      try { localStorage.setItem(this.key, next); } catch (e) {}
      this.sync();
    }
  }

  /* ---------------------------------------------------------
     Sortable flight list (template + FLIP)
     --------------------------------------------------------- */
  class FlightList {
    constructor(store, onSelect) {
      this.store = store;
      this.onSelect = onSelect;
      this.root = $("#flightResults");
      this.tpl = $("#tpl-flight");
      this.count = $("#resultsCount");
      this.render();
    }
    sorted() {
      const f = this.store.flights.slice();
      if (this.store.sort === "price") f.sort((a, b) => a.price - b.price);
      else f.sort((a, b) => a.durationMin - b.durationMin);
      return f;
    }
    render() {
      const data = this.sorted();
      this.root.innerHTML = "";
      data.forEach((f) => this.root.appendChild(this.buildCard(f)));
      this.count.textContent = `${data.length} flights found`;
    }
    resort() {
      const cards = $$(".flight", this.root);
      flip(cards, () => {
        const ordered = this.sorted();
        ordered.forEach((f) => {
          const card = $(`.flight[data-id="${f.id}"]`, this.root);
          if (card) this.root.appendChild(card);
        });
      });
    }
    buildCard(f) {
      const node = this.tpl.content.firstElementChild.cloneNode(true);
      node.dataset.id = f.id;
      node.setAttribute("aria-label", `Flight ${f.id}, ${f.from} to ${f.to}, departing ${f.depart}`);
      $(".flight__img", node).src = "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=720&h=420&q=80";
      $("[data-depart]", node).textContent = f.depart;
      $("[data-arrive]", node).textContent = f.arrive + (f.arrivePlus ? "+1" : "");
      $("[data-from]", node).textContent = f.from;
      $("[data-to]", node).textContent = f.to;
      $("[data-dur]", node).textContent = this.fmtDur(f.durationMin);
      $("[data-stops]", node).textContent = f.stops === 0 ? "Non-stop" : f.stops + " stop";
      $("[data-aircraft]", node).textContent = f.aircraft;
      $("[data-id]", node).textContent = f.id;
      $("[data-price]", node).textContent = f.price.toLocaleString("en-US");

      const select = () => this.onSelect(f.id, node);
      node.addEventListener("click", select);
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          select();
        }
      });
      if (this.store.selectedFlightId === f.id) node.classList.add("is-selected");
      return node;
    }
    fmtDur(min) {
      const h = Math.floor(min / 60);
      const m = min % 60;
      return `${h}h ${m.toString().padStart(2, "0")}m`;
    }
  }

  /* ---------------------------------------------------------
     Accessible custom dropdown (listbox + focus trap)
     --------------------------------------------------------- */
  class SortDropdown {
    constructor(store, onChange) {
      this.store = store;
      this.onChange = onChange;
      this.root = $("#sortDropdown");
      this.trigger = $("#sortTrigger");
      this.menu = $("#sortMenu");
      this.valueEl = $("#sortValue");
      this.options = $$(".dropdown__opt", this.menu);
      this.open = false;
      this.activeIndex = 0;

      this.trigger.addEventListener("click", () => this.toggle());
      this.options.forEach((opt, i) => {
        opt.addEventListener("click", () => this.choose(i));
        opt.addEventListener("mousemove", () => this.setActive(i));
      });
      document.addEventListener("click", (e) => {
        if (this.open && !this.root.contains(e.target)) this.close();
      });
      document.addEventListener("keydown", (e) => {
        if (this.open) this.onKey(e);
      });
    }
    toggle() {
      this.open ? this.close() : this.show();
    }
    show() {
      this.open = true;
      this.menu.hidden = false;
      this.trigger.setAttribute("aria-expanded", "true");
      this.activeIndex = this.options.findIndex((o) => o.dataset.value === this.store.sort);
      if (this.activeIndex < 0) this.activeIndex = 0;
      this.setActive(this.activeIndex);
      this.options[this.activeIndex].focus();
    }
    close() {
      this.open = false;
      this.menu.hidden = true;
      this.trigger.setAttribute("aria-expanded", "false");
      this.trigger.focus();
    }
    setActive(i) {
      this.activeIndex = i;
      this.options.forEach((o, idx) => o.classList.toggle("is-active", idx === i));
      this.options[i].scrollIntoView({ block: "nearest" });
    }
    choose(i) {
      const opt = this.options[i];
      this.options.forEach((o) => {
        o.classList.remove("is-selected");
        o.setAttribute("aria-selected", "false");
      });
      opt.classList.add("is-selected");
      opt.setAttribute("aria-selected", "true");
      const label = opt.textContent.split(" — ")[0];
      this.valueEl.textContent = label;
      this.store.sort = opt.dataset.value;
      this.close();
      this.onChange();
    }
    onKey(e) {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          this.setActive((this.activeIndex + 1) % this.options.length);
          this.options[this.activeIndex].focus();
          break;
        case "ArrowUp":
          e.preventDefault();
          this.setActive((this.activeIndex - 1 + this.options.length) % this.options.length);
          this.options[this.activeIndex].focus();
          break;
        case "Home":
          e.preventDefault();
          this.setActive(0);
          this.options[0].focus();
          break;
        case "End":
          e.preventDefault();
          this.setActive(this.options.length - 1);
          this.options[this.options.length - 1].focus();
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          this.choose(this.activeIndex);
          break;
        case "Escape":
          e.preventDefault();
          this.close();
          break;
        case "Tab":
          // focus trap: keep focus inside the menu
          e.preventDefault();
          this.options[this.activeIndex].focus();
          break;
      }
    }
  }

  /* ---------------------------------------------------------
     Seat map (SVG generation + keyboard + tooltip)
     --------------------------------------------------------- */
  class SeatMap {
    constructor(store, hooks) {
      this.store = store;
      this.hooks = hooks; // { onChange, onError }
      this.svg = $("#seatMap");
      this.wrap = $(".seatmap-wrap");
      this.tooltip = $("#seatTooltip");
      this.errorEl = $("#seatError");
      this.layout = [
        ["A", "B"],
        ["C", "D", "E", "F"],
        ["G", "H"]
      ];
      this.rows = [11, 12, 13, 14, 15];
      this.x = { A: 30, B: 72, C: 134, D: 176, E: 218, F: 260, G: 322, H: 364 };
      this.y0 = 54;
      this.dy = 56;
      this.size = 34;
      this.premiumRows = new Set([11]);
      this.unavailable = new Set(["11C", "12F", "14B", "15G", "13E"]);
      this.build();
    }
    seatState(id, row) {
      if (this.unavailable.has(id)) return "unavailable";
      if (this.premiumRows.has(row)) return "premium";
      return "available";
    }
    build() {
      const SVGNS = "http://www.w3.org/2000/svg";
      this.rows.forEach((row, rIdx) => {
        // row number label
        const rl = document.createElementNS(SVGNS, "text");
        rl.setAttribute("x", "8");
        rl.setAttribute("y", this.y0 + rIdx * this.dy + this.size / 2 + 4);
        rl.setAttribute("class", "seat__label");
        rl.setAttribute("fill", "var(--text-faint)");
        rl.textContent = row;
        this.svg.appendChild(rl);

        this.layout.forEach((group) => {
          group.forEach((col) => {
            const id = row + col;
            const state = this.seatState(id, row);
            const g = document.createElementNS(SVGNS, "g");
            g.setAttribute("class", `seat seat--${state}`);
            g.dataset.id = id;
            g.dataset.state = state;
            if (state !== "unavailable") {
              g.setAttribute("tabindex", "0");
              g.setAttribute("role", "button");
              g.setAttribute(
                "aria-label",
                `Seat ${id}, ${state === "premium" ? "premium, plus $480" : "available"}`
              );
            }
            const rect = document.createElementNS(SVGNS, "rect");
            rect.setAttribute("class", "seat__rect");
            rect.setAttribute("x", this.x[col]);
            rect.setAttribute("y", this.y0 + rIdx * this.dy);
            rect.setAttribute("width", this.size);
            rect.setAttribute("height", this.size);
            rect.setAttribute("rx", "4");
            const label = document.createElementNS(SVGNS, "text");
            label.setAttribute("class", "seat__label");
            label.setAttribute("x", this.x[col] + this.size / 2);
            label.setAttribute("y", this.y0 + rIdx * this.dy + this.size / 2 + 4);
            label.textContent = col;
            g.appendChild(rect);
            g.appendChild(label);
            this.svg.appendChild(g);

            if (state !== "unavailable") this.wireSeat(g, id, state);
          });
        });
      });
    }
    wireSeat(g, id, state) {
      const price = state === "premium" ? 480 : 0;
      const showTip = () => this.showTip(g, id, state, price);
      const hideTip = () => this.hideTip();
      g.addEventListener("mouseenter", showTip);
      g.addEventListener("mouseleave", hideTip);
      g.addEventListener("focus", showTip);
      g.addEventListener("blur", hideTip);
      g.addEventListener("click", () => this.toggle(g, id, state, price));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.toggle(g, id, state, price);
        }
      });
    }
    showTip(g, id, state, price) {
      if (this.store.seats.has(id)) return; // selected handled by label
      const wrapRect = this.wrap.getBoundingClientRect();
      const r = g.getBoundingClientRect();
      this.tooltip.hidden = false;
      this.tooltip.innerHTML =
        state === "premium"
          ? `Seat <strong>${id}</strong> · Premium +${money(price)}`
          : `Seat <strong>${id}</strong> · Included`;
      this.tooltip.style.left = r.left - wrapRect.left + r.width / 2 + "px";
      this.tooltip.style.top = r.top - wrapRect.top + "px";
    }
    hideTip() {
      this.tooltip.hidden = true;
    }
    toggle(g, id, state, price) {
      this.clearError();
      if (state === "premium" && !this.store.premiumEnabled) {
        this.showError("Enable premium selection to choose this seat.");
        return;
      }
      if (this.store.seats.has(id)) {
        this.store.seats.delete(id);
        g.classList.remove("seat--selected");
        g.classList.add(`seat--${state}`);
        this.announce(`${id} removed.`);
      } else {
        this.store.seats.set(id, { id, type: state, price });
        g.classList.remove(`seat--${state}`);
        g.classList.add("seat--selected");
        this.announce(`${id} selected.`);
      }
      this.hooks.onChange();
    }
    showError(msg) {
      this.errorEl.textContent = msg;
      this.errorEl.hidden = false;
    }
    clearError() {
      this.errorEl.hidden = true;
      this.errorEl.textContent = "";
    }
  }

  /* ---------------------------------------------------------
     Seat sidebar (selected list + total + live region)
     --------------------------------------------------------- */
  class SeatSidebar {
    constructor(store) {
      this.store = store;
      this.list = $("#seatList");
      this.empty = $("#seatEmpty");
      this.totalEl = $("#seatTotal");
      this.live = $("#seatLive");
      this.bar = $("#seatSidebar");
      this.bar.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        if (window.matchMedia("(max-width: 900px)").matches) {
          this.bar.dataset.open = this.bar.dataset.open === "true" ? "false" : "true";
        }
      });
    }
    render() {
      this.list.innerHTML = "";
      if (this.store.seatCount === 0) {
        this.empty.hidden = false;
        this.list.hidden = true;
      } else {
        this.empty.hidden = true;
        this.list.hidden = false;
        this.store.seats.forEach((s) => {
          const li = document.createElement("li");
          li.className = "seat-item";
          li.innerHTML = `
            <span><span class="seat-item__id">${s.id}</span>
            <span class="seat-item__type">${s.type === "premium" ? "Premium" : "Standard"}</span></span>
            <span class="seat-item__price">${s.price ? "+" + money(s.price) : "Included"}</span>
            <button class="seat-item__remove" type="button" aria-label="Remove seat ${s.id}">&times;</button>`;
          li.querySelector(".seat-item__remove").addEventListener("click", () => {
            this.store.seats.delete(s.id);
            const seat = $(`.seat[data-id="${s.id}"]`);
            if (seat) {
              const st = seat.dataset.state;
              seat.classList.remove("seat--selected");
              seat.classList.add(`seat--${st}`);
            }
            this.render();
            this.announce(`${s.id} removed.`);
          });
          this.list.appendChild(li);
        });
      }
      this.totalEl.textContent = money(this.store.total);
    }
    announce(msg) {
      this.live.textContent = `${msg} Current total: ${money(this.store.total)}.`;
    }
  }

  /* ---------------------------------------------------------
     Payment form (floating labels + card formatting + validation)
     --------------------------------------------------------- */
  class PaymentForm {
    constructor(store, onValidPay) {
      this.store = store;
      this.onValidPay = onValidPay;
      this.form = $("#payForm");
      this.fields = {
        name: $("#ccName"),
        number: $("#ccNumber"),
        exp: $("#ccExp"),
        cvc: $("#ccCvc")
      };
      this.errors = {
        name: $("#err-name"),
        number: $("#err-number"),
        exp: $("#err-exp"),
        cvc: $("#err-cvc")
      };
      this.payBtn = $("#payBtn");
      this.payLabel = $("#payLabel");
      this.originalLabel = this.payLabel.innerHTML;
      this.bind();
    }
    bind() {
      const debouncedSync = debounce(() => this.syncModel(), 120);
      // immediate formatting + debounced model sync
      this.fields.number.addEventListener("input", () => {
        this.formatCard(this.fields.number);
        debouncedSync();
        if (this.isInvalid("number")) this.validateField("number");
      });
      this.fields.exp.addEventListener("input", () => {
        this.formatExp(this.fields.exp);
        debouncedSync();
        if (this.isInvalid("exp")) this.validateField("exp");
      });
      this.fields.cvc.addEventListener("input", () => {
        this.fields.cvc.value = this.fields.cvc.value.replace(/\D/g, "").slice(0, 4);
        debouncedSync();
        if (this.isInvalid("cvc")) this.validateField("cvc");
      });
      this.fields.name.addEventListener("input", () => {
        debouncedSync();
        if (this.isInvalid("name")) this.validateField("name");
      });
      // validate on blur (no :invalid pseudo-class)
      Object.keys(this.fields).forEach((k) => {
        this.fields[k].addEventListener("blur", () => this.validateField(k));
      });
      this.form.addEventListener("submit", (e) => this.submit(e));
    }
    syncModel() {
      // normalised values kept for the (simulated) payment payload
      this.model = {
        name: this.fields.name.value.trim(),
        number: this.fields.number.value.replace(/\s/g, ""),
        exp: this.fields.exp.value,
        cvc: this.fields.cvc.value
      };
    }
    formatCard(el) {
      const pos = el.selectionStart || 0;
      const digits = el.value.replace(/\D/g, "").slice(0, 16);
      const grouped = digits.replace(/(.{4})/g, "$1 ").trim();
      const dBefore = el.value.slice(0, pos).replace(/\D/g, "").length;
      const newPos = dBefore + Math.floor((dBefore - 1) / 4);
      el.value = grouped;
      try {
        el.setSelectionRange(newPos, newPos);
      } catch (e) {}
    }
    formatExp(el) {
      const pos = el.selectionStart || 0;
      let d = el.value.replace(/\D/g, "").slice(0, 4);
      if (d.length >= 3) d = d.slice(0, 2) + "/" + d.slice(2);
      el.value = d;
      try {
        el.setSelectionRange(Math.min(pos + (d.includes("/") && pos > 2 ? 1 : 0), d.length), Math.min(pos + (d.includes("/") && pos > 2 ? 1 : 0), d.length));
      } catch (e) {}
    }
    isInvalid(k) {
      return this.fields[k].closest(".field").classList.contains("is-invalid");
    }
    validateField(k) {
      const v = this.fields[k].value.trim();
      let msg = "";
      if (k === "name") {
        if (!v) msg = "Please enter the cardholder name.";
      } else if (k === "number") {
        const digits = v.replace(/\s/g, "");
        if (!digits) msg = "Card number is required.";
        else if (digits.length < 16) msg = "Card number must be 16 digits.";
      } else if (k === "exp") {
        const m = v.match(/^(\d{2})\/(\d{2})$/);
        if (!m) msg = "Use MM/YY format.";
        else {
          const mm = +m[1];
          if (mm < 1 || mm > 12) msg = "Invalid month.";
        }
      } else if (k === "cvc") {
        if (!/^\d{3,4}$/.test(v)) msg = "CVC must be 3–4 digits.";
      }
      const field = this.fields[k].closest(".field");
      if (msg) {
        field.classList.add("is-invalid");
        this.errors[k].textContent = msg;
        this.errors[k].hidden = false;
      } else {
        field.classList.remove("is-invalid");
        this.errors[k].textContent = "";
        this.errors[k].hidden = true;
      }
      return !msg;
    }
    validateAll() {
      let ok = true;
      Object.keys(this.fields).forEach((k) => {
        if (!this.validateField(k)) ok = false;
      });
      return ok;
    }
    submit(e) {
      e.preventDefault();
      if (!this.validateAll()) {
        const firstBad = $(".field.is-invalid .field__input");
        if (firstBad) firstBad.focus();
        return;
      }
      this.payBtn.classList.add("is-loading");
      this.payBtn.setAttribute("aria-busy", "true");
      setTimeout(() => {
        this.payBtn.classList.remove("is-loading");
        this.payBtn.removeAttribute("aria-busy");
        this.onValidPay();
      }, 1800);
    }
  }

  /* ---------------------------------------------------------
     Wizard controller (step transitions + FLIP)
     --------------------------------------------------------- */
  class Wizard {
    constructor(store, hooks) {
      this.store = store;
      this.hooks = hooks;
      this.panels = {
        1: $("#step-1"),
        2: $("#step-2"),
        3: $("#step-3"),
        done: $("#step-done")
      };
      this.progressSteps = $$(".progress__step");
      this.fill = $("#progressFill");
      this.maxStep = 1;

      $("#toStep2").addEventListener("click", () => this.go(2, "next"));
      $("#toStep3").addEventListener("click", () => this.go(3, "next"));
      $("#backTo1").addEventListener("click", () => this.go(1, "prev"));
      $("#backTo2").addEventListener("click", () => this.go(2, "prev"));
      $("#restart").addEventListener("click", () => this.restart());
      $$(".progress__btn").forEach((b) =>
        b.addEventListener("click", () => {
          const n = +b.dataset.goto;
          if (n <= this.maxStep) this.go(n, n > this.store.step ? "next" : "prev");
        })
      );
    }
    go(n, dir) {
      const current = this.panels[this.store.step] || this.panels[1];
      const next = this.panels[n];
      if (next === current) return;
      this.store.step = n;
      this.maxStep = Math.max(this.maxStep, n);

      next.hidden = false;
      next.classList.add("is-active");
      current.classList.remove("is-active");
      current.hidden = true;

      if (!reduceMotion) {
        next.classList.add("flip-anim");
        const fromX = dir === "prev" ? -40 : 40;
        next.style.opacity = "0";
        next.style.transform = `translateX(${fromX}px)`;
        next.getBoundingClientRect();
        requestAnimationFrame(() => {
          next.style.opacity = "1";
          next.style.transform = "";
        });
        next.addEventListener(
          "transitionend",
          function te() {
            next.classList.remove("flip-anim");
            next.style.opacity = "";
            next.style.transform = "";
            next.removeEventListener("transitionend", te);
          },
          { once: true }
        );
      }

      document.body.classList.toggle("has-docked", n === 2 && window.matchMedia("(max-width: 900px)").matches);
      this.updateProgress();
      // focus the new step for screen readers / keyboard
      const heading = next.querySelector("h1, h2");
      if (heading) heading.setAttribute("tabindex", "-1");
      (next.querySelector("[tabindex='-1']") || next).focus();
    }
    goDone() {
      const current = this.panels[3];
      const done = this.panels.done;
      done.hidden = false;
      done.classList.add("is-active");
      current.classList.remove("is-active");
      current.hidden = true;
      document.body.classList.remove("has-docked");
      this.progressSteps.forEach((s) => s.classList.add("is-done"));
      this.fill.style.width = "100%";
      done.focus();
    }
    updateProgress() {
      this.progressSteps.forEach((s) => {
        const n = +s.dataset.step;
        s.classList.toggle("is-active", n === this.store.step);
        s.classList.toggle("is-done", n < this.store.step);
      });
      const pct = this.store.step === 3 ? 100 : (this.store.step / 3) * 100;
      this.fill.style.width = pct + "%";
    }
    restart() {
      location.reload();
    }
  }

  /* ---------------------------------------------------------
     Bootstrap
     --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    new Theme();
    const store = new Store();

    const sidebar = new SeatSidebar(store);
    const seatMap = new SeatMap(store, {
      onChange: () => sidebar.render(),
      onError: (msg) => seatMap.showError(msg)
    });
    sidebar.render();

    const flightList = new FlightList(store, (id, card) => {
      store.selectedFlightId = id;
      $$(".flight", flightList.root).forEach((c) => {
        const on = c.dataset.id === id;
        c.classList.toggle("is-selected", on);
        c.setAttribute("aria-pressed", String(on));
      });
      const btn = $("#toStep2");
      btn.disabled = false;
      $("#flightHint").textContent = `Selected ${store.selectedFlight.id} · ${money(store.selectedFlight.price)}`;
    });

    new SortDropdown(store, () => flightList.resort());

    const wizard = new Wizard(store, {});

    const pay = new PaymentForm(store, () => {
      const ref = "AA-" + Math.floor(100000 + Math.random() * 899999);
      $("#bookingRef").textContent = ref;
      $("#doneNote").textContent =
        `Your ${store.selectedFlight.aircraft} to ${store.selectedFlight.to} awaits. ` +
        `${store.seatCount} seat${store.seatCount === 1 ? "" : "s"} reserved · ${money(store.total)} charged.`;
      wizard.goDone();
    });

    // keep pay button amount in sync with running total
    const syncPay = () => {
      $("#payAmount").textContent = money(store.total);
    };
    syncPay();
    const obs = new MutationObserver(syncPay);
    obs.observe($("#seatTotal"), { childList: true, characterData: true, subtree: true });
  });
})();
