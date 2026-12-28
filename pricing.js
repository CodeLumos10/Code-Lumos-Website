// Pricing configuration and quote handoff.
const CL_PRICING = {
  "plans": [
    {
      "id": "spark",
      "name": "Spark",
      "price": 500
    },
    {
      "id": "illuminate",
      "name": "Illuminate",
      "price": 1000
    },
    {
      "id": "radiance",
      "name": "Radiance",
      "price": 1800
    }
  ],
  "photos": [
    {
      "id": "first-impression",
      "name": "First Impression",
      "price": 150,
      "count": 10
    },
    {
      "id": "brand-in-focus",
      "name": "Brand in Focus",
      "price": 275,
      "count": 25
    },
    {
      "id": "full-exposure",
      "name": "Full Exposure",
      "price": 450,
      "count": 50
    }
  ],
  "extras": [
    {
      "id": "pages",
      "name": "Additional website page",
      "price": 125,
      "kind": "qty"
    },
    {
      "id": "revisions",
      "name": "Additional revision round",
      "price": 75,
      "kind": "qty"
    },
    {
      "id": "logo",
      "name": "Logo design",
      "price": 150,
      "kind": "check"
    },
    {
      "id": "copy",
      "name": "Professional copywriting",
      "price": 100,
      "kind": "qty"
    },
    {
      "id": "multilingual",
      "name": "Multilingual website",
      "price": 250,
      "kind": "check"
    },
    {
      "id": "booking",
      "name": "Online booking system",
      "price": 400,
      "kind": "check"
    },
    {
      "id": "payment",
      "name": "Payment integration",
      "price": 250,
      "kind": "check"
    },
    {
      "id": "dashboard",
      "name": "Custom admin dashboard",
      "price": 600,
      "kind": "check"
    },
    {
      "id": "database",
      "name": "Database integration",
      "price": 350,
      "kind": "check"
    },
    {
      "id": "email",
      "name": "Email automation",
      "price": 150,
      "kind": "check"
    },
    {
      "id": "seo",
      "name": "Advanced SEO setup",
      "price": 250,
      "kind": "check"
    },
    {
      "id": "extra-photos",
      "name": "Additional edited photos",
      "price": 15,
      "kind": "qty"
    },
    {
      "id": "extra-location",
      "name": "Additional photography location",
      "price": 75,
      "kind": "qty"
    }
  ],
  "care": 50
};

(() => {
  const cfg = CL_PRICING;
  const $ = id => document.getElementById(id);
  const money = n => new Intl.NumberFormat("en-US", {
    style: "currency", currency: "USD", maximumFractionDigits: 2,
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2
  }).format(n);
  const planFor = id => cfg.plans.find(p => p.id === id) || cfg.plans[1];
  const photoFor = id => cfg.photos.find(p => p.id === id) || null;
  const included = (plan, id) => plan.id === "radiance" && ["booking", "dashboard", "email"].includes(id);
  const needsPhoto = id => ["extra-photos", "extra-location"].includes(id);
  const qty = n => Number.isFinite(Number(n)) ? Math.min(99, Math.max(0, Math.floor(Number(n)))) : 0;
  function calculate(planId, photoId, extras, care) {
    const plan = planFor(planId), photo = photoFor(photoId);
    const selected = cfg.extras.flatMap(extra => {
      if (included(plan, extra.id) || (needsPhoto(extra.id) && !photo)) return [];
      const count = extra.kind === "qty" ? qty(extras[extra.id]) : (extras[extra.id] === "1" ? 1 : 0);
      return count ? [{ ...extra, count, cost: count * extra.price }] : [];
    });
    return {
      plan, photo, selected, care: Boolean(care),
      total: plan.price + (photo?.price || 0) + selected.reduce((sum, item) => sum + item.cost, 0),
      monthly: care ? cfg.care : 0
    };
  }
  function fromParams(params) {
    return calculate(params.get("plan"), params.get("photo"),
      Object.fromEntries(cfg.extras.map(e => [e.id, params.get(e.id)])),
      params.get("care") === "1");
  }
  function toParams(estimate) {
    const params = new URLSearchParams({ quote: "1", plan: estimate.plan.id, photo: estimate.photo?.id || "none", care: estimate.care ? "1" : "0" });
    estimate.selected.forEach(e => params.set(e.id, String(e.count)));
    return params;
  }
  const params = new URLSearchParams(location.search);
  const plan = $("estimate-plan"), photo = $("estimate-photo"), care = $("estimate-care");
  if (plan && photo && care) {
    const inputs = [...document.querySelectorAll("[data-extra]")];
    const quote = $("estimate-quote");
    const starting = fromParams(params);
    plan.value = starting.plan.id;
    photo.value = starting.photo?.id || "none";
    care.checked = starting.care;
    for (const input of inputs) {
      const count = starting.selected.find(e => e.id === input.dataset.extra)?.count || 0;
      if (input.type === "checkbox") input.checked = count > 0;
      else input.value = count;
      if (count) input.closest("details").open = true;
    }
    function update() {
      const selectedPlan = planFor(plan.value), selectedPhoto = photoFor(photo.value);
      const values = {};
      for (const input of inputs) {
        const id = input.dataset.extra;
        const isIncluded = included(selectedPlan, id);
        const requiresPhoto = needsPhoto(id) && !selectedPhoto;
        input.disabled = isIncluded || requiresPhoto;
        const note = document.querySelector('[data-note="' + id + '"]');
        note.textContent = isIncluded ? "Basic version included in Radiance" : requiresPhoto ? "Select a photography package first" : "";
        if (input.disabled) {
          if (input.type === "checkbox") input.checked = false;
          else input.value = 0;
        }
        if (input.type === "checkbox") values[id] = input.checked ? "1" : "0";
        else values[id] = String(qty(input.value));
      }
      const estimate = calculate(plan.value, photo.value, values, care.checked);
      document.querySelectorAll("[data-builder-plan]").forEach(b => {
        const selected = b.dataset.builderPlan === plan.value;
        b.classList.toggle("selected", selected);
        b.setAttribute("aria-pressed", String(selected));
      });
      const items = $("estimate-items");
      if (items) {
        const rows = [{name: estimate.plan.name + " package", cost: estimate.plan.price, variable: true}];
        if (estimate.photo) rows.push({name: estimate.photo.name + " photography", cost: estimate.photo.price});
        estimate.selected.forEach(e => rows.push({name: e.name + (e.count > 1 ? " × " + e.count : ""), cost: e.cost, variable: e.id !== "extra-photos"}));
        items.replaceChildren(...rows.map(row => {
          const div = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
          dt.textContent = row.name; dd.textContent = money(row.cost) + (row.variable ? "+" : "");
          div.append(dt, dd); return div;
        }));
      }
      $("estimate-total").textContent = money(estimate.total) + "+";
      $("estimate-deposit").textContent = money(estimate.total * .5);
      $("estimate-approval").textContent = money(estimate.total * .25);
      $("estimate-final").textContent = money(estimate.total * .25);
      $("estimate-monthly").textContent = estimate.monthly ? money(estimate.monthly) + "+/mo" : "$0/mo";
      quote.href = "index.html?" + toParams(estimate).toString() + "#contact";
    }
    document.querySelectorAll("[data-builder-plan]").forEach(b => b.addEventListener("click", () => {
      plan.value = b.dataset.builderPlan; update();
    }));
    document.querySelectorAll("[data-select-plan]").forEach(a => a.addEventListener("click", () => {
      plan.value = a.dataset.selectPlan;
      update();
    }));
    document.querySelectorAll("[data-select-photo]").forEach(a => a.addEventListener("click", () => {
      photo.value = a.dataset.selectPhoto;
      update();
    }));
    document.querySelectorAll("[data-select-care]").forEach(a => a.addEventListener("click", () => {
      care.checked = true;
      update();
    }));
    [plan, photo, care, ...inputs].forEach(input => {
      input.addEventListener("input", update);
      input.addEventListener("change", () => {
        if (input.type === "number") input.value = qty(input.value);
        update();
      });
    });
    $("estimate-reset").addEventListener("click", () => {
      plan.value = "illuminate"; photo.value = "none"; care.checked = false;
      for (const input of inputs) {
        if (input.type === "checkbox") input.checked = false;
        else input.value = 0;
      }
      update();
    });
    update();
  }
  const form = $("inquiry");
  if (form && params.get("quote") === "1") {
    const estimate = fromParams(params);
    const quoteData = {
      plan: estimate.plan.id,
      photo: estimate.photo?.id || "none",
      extras: Object.fromEntries(estimate.selected.map(e => [e.id, e.count])),
      care: estimate.care
    };
    // Send selections (not browser-calculated prices). The Worker recalculates the estimate.
    form.dataset.quote = JSON.stringify(quoteData);
    const type = form.elements.namedItem("type");
    const message = form.elements.namedItem("message");
    if (type) type.value = ({spark:"Single-page website",illuminate:"Business website",radiance:"Booking or custom application"})[estimate.plan.id];
    if (message) {
      message.required = false;
      message.placeholder = "Tell us anything else about your project (optional).";
      document.getElementById("message-label").textContent = "Additional project details (optional)";
      const summary = document.createElement("details");
      summary.className = "cl-inquiry-estimate";
      const title = document.createElement("summary");
      title.textContent = estimate.plan.name + " quote · " + money(estimate.total) + "+";
      const list = document.createElement("dl");
      list.className = "cl-price-list";
      const rows = [
        [estimate.plan.name + " package", money(estimate.plan.price) + "+"],
        ["Photography", estimate.photo ? estimate.photo.name + " — " + money(estimate.photo.price) : "None"],
        ...estimate.selected.map(e => [e.name + " × " + e.count, money(e.cost)]),
        ["Initial deposit (50%)", money(estimate.total * .5)],
        ["Design approval (25%)", money(estimate.total * .25)],
        ["Before launch (25%)", money(estimate.total * .25)],
        ["Monthly care", estimate.care ? money(estimate.monthly) + "+/mo" : "Not selected"]
      ];
      for (const [label, value] of rows) {
        const row = document.createElement("div");
        const dt = document.createElement("dt"), dd = document.createElement("dd");
        dt.textContent = label; dd.textContent = value; row.append(dt, dd); list.append(row);
      }
      const note = document.createElement("small");
      note.textContent = "Starting estimate only; final price is subject to scope, applicable taxes and third-party fees.";
      summary.append(title, list, note);
      const edit = document.createElement("a");
      edit.href = "pricing.html?" + toParams(estimate).toString() + "#estimator";
      edit.className = "cl-edit-estimate";
      edit.textContent = "← Edit your pricing estimate";
      message.closest("label").before(summary, edit);
    }
  }
})();
