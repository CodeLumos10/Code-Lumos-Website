// Shared navigation, with the theme retained between pages.
(() => {
  const theme = document.querySelector("#theme");
  const menu = document.querySelector(".menu");
  const links = document.querySelector(".links");
  function setTheme(dark) {
    document.body.classList.toggle("dark", dark);
    theme.textContent = dark ? "☀ Lumos" : "☾ Nox";
    theme.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    theme.setAttribute("aria-pressed", String(dark));
  }
  if (theme) {
    let dark = false;
    try { dark = localStorage.getItem("code-lumos-theme") === "dark"; } catch {}
    setTheme(dark);
    theme.addEventListener("click", () => {
      dark = !document.body.classList.contains("dark");
      setTheme(dark);
      try { localStorage.setItem("code-lumos-theme", dark ? "dark" : "light"); } catch {}
    });
  }
  if (menu && links) {
    const setOpen = open => {
      links.classList.toggle("open", open);
      menu.setAttribute("aria-expanded", String(open));
    };
    menu.addEventListener("click", () => setOpen(!links.classList.contains("open")));
    links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && links.classList.contains("open")) { setOpen(false); menu.focus(); }
    });
    document.addEventListener("click", e => {
      if (!links.contains(e.target) && !menu.contains(e.target)) setOpen(false);
    });
  }
})();

// The existing homepage modules only run on the homepage.
if (document.querySelector("#servicesGrid")) {
const services = [
  ["✧", "Custom websites", "A professional online home for your business."],
  ["◷", "Online booking", "Make scheduling easier for your customers."],
  ["◇", "Payment integration", "Connect trusted payment providers."],
  ["▦", "Admin dashboards", "Manage your content and appointments."],
  ["↻", "Website maintenance", "Keep your website updated after launch."],
  ["↗", "Search visibility", "Build a strong foundation for search engines."],
];
document.querySelector("#servicesGrid").innerHTML = services
  .map(
    ([i, t, d]) =>
      `<article class="card"><span class="symbol">${i}</span><h3>${t}</h3><p>${d}</p></article>`,
  )
  .join("");
document.querySelector("#steps").innerHTML = [
  [
    "Consultation",
    "We discuss your business, vision and goals to determine the right solution for your website.",
  ],
  [
    "Proposal",
    "You receive a detailed proposal outlining the project scope, pricing and estimated timeline.",
  ],
  [
    "Development",
    "Your website is carefully designed and developed around your brand and business needs.",
  ],
  [
    "Review",
    "You preview your website and provide feedback before we finalize the design.",
  ],
  [
    "Launch",
    "Your website is thoroughly tested and prepared for a smooth public launch.",
  ],
  [
    "Ongoing Support",
    "Optional maintenance and technical support help keep your website running smoothly.",
  ],
]
  .map(
    ([t, d], i) =>
      `<div class="step"><b>0${i + 1}</b><h3>${t}</h3><p>${d}</p></div>`,
  )
  .join("");
document.querySelector("#faqs").innerHTML = [
  [
    "Do I need coding experience?",
    "No. The technical work is handled for you.",
  ],
  [
    "How long does it take?",
    "Timing depends on scope, content and feedback. A timeline is included in your proposal.",
  ],
  [
    "Will I own my website?",
    "Ownership, source code and transfer rights are defined in your written agreement.",
  ],
  [
    "Are monthly payments required?",
    "Maintenance is optional unless agreed otherwise. Hosting and domains may have recurring costs.",
  ],
  [
    "Can I accept bookings and payments?",
    "These can be scoped into eligible custom projects.",
  ],
  [
    "What if I need changes?",
    "Revision limits and additional work are agreed in advance.",
  ],
  [
    "Will I receive email notifications from my website?",
    "Contact and inquiry forms can be configured to send submission details directly to your designated business email. Any service fees and setup requirements will be outlined in your proposal.",
  ],
]
  .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
  .join("");
const email = document.querySelector("#email"),
  feedback = document.querySelector("#email-feedback");
function validateEmail() {
  const value = email.value.trim();
  const [local] = value.split("@");
  const valid =
    value.length <= 254 && local.length <= 64 && !local.startsWith(".") &&
    !local.endsWith(".") && !local.includes("..") &&
    /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(value) &&
    !email.validity.typeMismatch;
  email.setCustomValidity(valid ? "" : "Please provide a valid email address.");
  email.setAttribute("aria-invalid", String(!valid));
  feedback.className = valid ? "email-ok" : "email-error";
  feedback.textContent = valid
    ? "Email format looks good."
    : "Please provide a valid email address (e.g. you@example.com).";
  return valid;
}
email.addEventListener("input", validateEmail);
email.addEventListener("blur", validateEmail);
email.addEventListener("invalid", validateEmail);
const form = document.querySelector("#inquiry");
const status = document.querySelector("#status");
const submit = form.querySelector('button[type="submit"]');
const verificationStatus = document.getElementById("verification-status");
const retryVerification = document.getElementById("verification-retry");
const WORKER_URL = "https://code-lumos-email.roberto-m-lumos.workers.dev";
let widgetId = null, verificationToken = "", sending = false, initializing = false;

function setStatus(message, kind = "") {
  status.textContent = message;
  status.dataset.kind = kind;
}

function updateSubmit() {
  submit.disabled = sending || !verificationToken;
  const isQuote = Boolean(form.dataset.quote);
  submit.textContent = sending ? (isQuote ? "Sending quote request…" : "Sending inquiry…")
    : (isQuote ? "Send quote request ↗" : "Send inquiry ↗");
}

function verificationFailed(message) {
  verificationToken = "";
  verificationStatus.textContent = message;
  retryVerification.hidden = false;
  updateSubmit();
}

function loadTurnstile() {
  if (window.turnstile?.render) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      script.remove();
      reject(new Error("Verification script timed out."));
    }, 15000);
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => { clearTimeout(timer); resolve(); };
    script.onerror = () => { clearTimeout(timer); script.remove(); reject(new Error("Verification failed to load.")); };
    document.head.append(script);
  });
}

async function initializeVerification() {
  if (initializing || sending) return;
  initializing = true;
  retryVerification.hidden = true;
  verificationToken = "";
  updateSubmit();
  verificationStatus.textContent = "Preparing secure verification…";
  try {
    if (location.protocol !== "https:" && location.protocol !== "http:") {
      throw new Error("Open the published website to send an inquiry.");
    }
    if (widgetId !== null && window.turnstile) {
      window.turnstile.remove(widgetId);
      widgetId = null;
    }
    const response = await fetch(WORKER_URL + "/config", {
      cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error("Secure form is temporarily unavailable.");
    const data = await response.json();
    if (!data.siteKey) throw new Error("Secure form is not configured.");
    await loadTurnstile();
    widgetId = window.turnstile.render("#turnstile-widget", {
      sitekey: data.siteKey,
      action: "inquiry",
      theme: "auto",
      size: document.getElementById("turnstile-widget").clientWidth < 300 ? "compact" : "flexible",
      appearance: "always",
      "response-field": false,
      callback(token) {
        verificationToken = token;
        verificationStatus.textContent = "Security verification complete.";
        retryVerification.hidden = true;
        updateSubmit();
      },
      "expired-callback"() { verificationFailed("Verification expired. Please verify again."); },
      "error-callback"() { verificationFailed("Verification could not be completed. Please try again."); },
      "timeout-callback"() { verificationFailed("Verification timed out. Please try again."); }
    });
    if (!verificationToken) verificationStatus.textContent = "Complete the security verification if prompted.";
  } catch {
    verificationFailed("Secure form unavailable. Retry verification or email us at roberto.m.lumos@gmail.com.");
  } finally {
    initializing = false;
  }
}
retryVerification.addEventListener("click", initializeVerification);
updateSubmit();
initializeVerification();

form.addEventListener("submit", async e => {
  e.preventDefault();
  if (sending || !validateEmail() || !form.reportValidity()) return;
  if (!verificationToken) {
    setStatus("Please complete the security verification first.", "error");
    return;
  }
  const values = new FormData(form);
  const quote = form.dataset.quote ? JSON.parse(form.dataset.quote) : null;
  const payload = {
    name: String(values.get("name") || "").trim(),
    business: String(values.get("business") || "").trim(),
    email: String(values.get("email") || "").trim(),
    type: quote ? form.elements.namedItem("type").value : String(values.get("type") || ""),
    message: String(values.get("message") || "").trim(),
    honeypot: String(values.get("_honey") || ""),
    quote,
    token: verificationToken
  };
  sending = true;
  form.setAttribute("aria-busy", "true");
  updateSubmit();
  setStatus(quote ? "Sending your quote request…" : "Sending your inquiry…");
  let accepted = false;
  try {
    const response = await fetch(WORKER_URL + "/inquiry", {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000)
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) {
      setStatus(result.message || "Your inquiry could not be sent. Please try again.", "error");
      return;
    }
    accepted = true;
  } catch {
    setStatus("We could not confirm delivery. Please contact us at roberto.m.lumos@gmail.com if needed.", "error");
  } finally {
    sending = false;
    form.removeAttribute("aria-busy");
    verificationToken = "";
    if (accepted) {
      form.reset();
      form.dispatchEvent(new Event("cl:clear-quote"));
      feedback.textContent = "Please enter an email address you can access.";
      feedback.className = "";
      email.setCustomValidity("");
      email.removeAttribute("aria-invalid");
      setStatus(quote
        ? "Thank you! Your quote request was submitted. We look forward to discussing your project."
        : "Thank you! Your inquiry was submitted. We look forward to discussing your project.", "success");
      // A verified token is single-use. Prepare a fresh widget for the next inquiry.
      initializeVerification();
    } else {
      verificationStatus.textContent = "Please complete a fresh verification before retrying.";
      retryVerification.hidden = false;
    }
    updateSubmit();
  }
});
form.addEventListener("cl:quote-changed", updateSubmit);
form.addEventListener("input", () => {
  if (status.dataset.kind === "success") setStatus("");
});

// CODE LUMOS — animated statistics and continuous testimonials
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!reduced.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          observer.unobserve(target);
          const end = Number(target.dataset.count),
            start = performance.now();
          function tick(now) {
            const progress = Math.min((now - start) / 1100, 1);
            target.textContent = Math.round(
              end * (1 - Math.pow(1 - progress, 3)),
            );
            if (progress < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      },
      { threshold: 0.5 },
    );
    document
      .querySelectorAll(".cl-stat [data-count]")
      .forEach((el) => observer.observe(el));
  }
  // Add genuine approved reviews here: {name:'...', business:'...', quote:'...', rating:5}
  const reviews = [
    {
      name: "Carlos Rodriguez",
      business: "LosTheHairDoctor",
      quote: "Working with Roberto was the best! He made it so simple to follow along with the process to building my website and was so patient with all my questions. ",
      rating: 5
    },
    {
      name: "Carlos Rodriguez",
      business: "LosTheHairDoctor",
      quote: "Working with Roberto was the best! He made it so simple to follow along with the process to building my website and was so patient with all my questions. ",
      rating: 5
    },
    {
      name: "Carlos Rodriguez",
      business: "LosTheHairDoctor",
      quote: "Working with Roberto was the best! He made it so simple to follow along with the process to building my website and was so patient with all my questions. ",
      rating: 5
    }
  ];
  // Preview with index.html?previewReviews=1. Never shown by default.
  const preview =
    false;
  const samples = [
    {
      name: "Website design",
      business: "Sample layout",
      quote: "Space for a genuine review about the website design experience.",
    },
    {
      name: "Communication",
      business: "Sample layout",
      quote:
        "Space for genuine feedback about collaboration and communication.",
    },
    {
      name: "Custom solutions",
      business: "Sample layout",
      quote:
        "Space for a genuine review about business tools and functionality.",
    },
  ];
  const items = preview ? samples : reviews;
  if (!items.length) return;
  const section = document.querySelector("#testimonials");
  const track = document.querySelector("#cl-review-track");
  const layout = section.querySelector(".cl-review-layout");
  
  section.hidden = false;
  document.querySelector("#cl-review-note").hidden = !preview;
  const group = document.createElement("div");
  group.className = "cl-review-group";
  items.forEach((review) => {
    const card = document.createElement("article");
    card.className = "card cl-review-card";
    const stars = document.createElement("div");
    stars.className = "cl-review-stars";
    if (
      Number.isInteger(review.rating) &&
      review.rating >= 1 &&
      review.rating <= 5
    ) {
      stars.textContent = "★".repeat(review.rating);
      stars.setAttribute("aria-label", `${review.rating} out of 5 stars`);
      card.append(stars);
    }
    const quote = document.createElement("p");
    quote.textContent = review.quote;
    const name = document.createElement("strong");
    name.textContent = review.name;
    const business = document.createElement("small");
    business.style.display = "block";
    business.textContent = review.business;
    card.append(quote, name, business);
    group.append(card);
  });
  track.append(group);
  const clone = group.cloneNode(true);
  clone.setAttribute("aria-hidden", "true");
  track.append(clone);
  // Avoid blank space when only a few reviews are available.
  function updateMotion() {
    const enough =
      group.offsetHeight >=
      section.querySelector(".cl-review-window").clientHeight;

      layout.classList.toggle(
        "is-paused",
      !enough || reduced.matches);  
  }
  window.addEventListener("resize", updateMotion);
  reduced.addEventListener("change", updateMotion);
  updateMotion();
})();


/* =================================
   CODE LUMOS - PROJECT PORTFOLIO
================================= */

(() => {

  const projects = [
    {
      title: "Los The Hair Doctor",
      category: "Barber & Booking Website",
      status: "In Development",
      image: "assets/projects/los-homepage.png",
      description:
        "A custom barber website designed to create a professional online presence and simplify the appointment booking experience.",
      features: [
        "Online booking",
        "Photo gallery",
        "Admin dashboard",
        "Responsive design",
        "Appointment management"
      ]
    },

    {
      title: "Business Website Concept",
      category: "Small Business Website",
      status: "Concept",
      image: "assets/projects/business-homepage.png",
      description:
        "A modern website concept designed to help small businesses showcase their services, establish credibility and generate customer inquiries.",
      features: [
        "Responsive design",
        "Service pages",
        "Contact forms",
        "Professional branding",
        "SEO foundation"
      ]
    }, 

    {
      title: "Rosey Bakery",
      category: "Small Business Website",
      status: "Concept",
      image: "assets/projects/business-homepage.png",
      description:
        "A modern website concept designed to help small businesses showcase their services, establish credibility and generate customer inquiries.",
      features: [
        "Responsive design",
        "Service pages",
        "Contact forms",
        "Professional branding",
        "SEO foundation"
      ]
    }
  ];

  const track = document.getElementById("portfolio-track");
  const modal = document.getElementById("project-modal");

  const prev = document.getElementById("portfolio-prev");
  const next = document.getElementById("portfolio-next");

  if (!track || !modal || !prev || !next) return;

  const title = document.getElementById("project-title");
  const image = document.getElementById("project-image");
  const placeholder =
    document.getElementById("project-placeholder");

  const status = document.getElementById("project-status");
  const description =
    document.getElementById("project-description");

  const features =
    document.getElementById("project-features");

  let previousOverflow = "";
  let activeCard = null;

  modal.setAttribute("aria-labelledby", "project-title");

  /* Generate project cards */

  projects.forEach((project, index) => {

    const card = document.createElement("button");

    card.type = "button";
    card.className = "portfolio-card";
    card.setAttribute("aria-haspopup", "dialog");

    card.innerHTML = `
      <div class="portfolio-thumbnail">
        <img loading="lazy" hidden>
        <span class="portfolio-placeholder"></span>
      </div>

      <div class="portfolio-info">
        <span class="portfolio-category"></span>
        <h3></h3>
        <p></p>
        <span class="portfolio-status"></span>
      </div>

      <div class="portfolio-card-footer">
        <span>Preview project</span>
        <span aria-hidden="true">↗</span>
      </div>
    `;

    card.querySelector("h3").textContent =
      project.title;

    card.querySelector("p").textContent =
      project.description;

    card.querySelector(".portfolio-category").textContent =
      project.category;

    card.querySelector(".portfolio-status").textContent =
      project.status;

    const thumbnail = card.querySelector("img");

    const fallback =
      card.querySelector(".portfolio-placeholder");

    fallback.textContent = project.title;

    thumbnail.alt = `${project.title} homepage`;

    thumbnail.onload = () => {
      thumbnail.hidden = false;
      fallback.hidden = true;
    };

    thumbnail.onerror = () => {
      thumbnail.hidden = true;
      fallback.hidden = false;
    };

    if (project.image) {
      thumbnail.src = project.image;
    }

    card.addEventListener("click", () => {
      activeCard = card;
      openProject(index);
    });

    track.appendChild(card);

  });

  /* Open project preview */

  function openProject(index) {

    const project = projects[index];

    title.textContent = project.title;
    status.textContent = project.status;
    description.textContent = project.description;

    image.hidden = true;
    placeholder.hidden = false;

    image.alt = `${project.title} homepage preview`;

    image.onload = () => {
      image.hidden = false;
      placeholder.hidden = true;
    };

    image.onerror = () => {
      image.hidden = true;
      placeholder.hidden = false;
    };

    if (project.image) {
      image.src = project.image;

      if (image.complete && image.naturalWidth > 0) {
        image.hidden = false;
        placeholder.hidden = true;
      }
    } else {
      image.removeAttribute("src");
    }

    features.replaceChildren();

    project.features.forEach(feature => {
      const tag = document.createElement("span");
      tag.className = "project-feature";
      tag.textContent = feature;
      features.appendChild(tag);
    });

    previousOverflow = document.body.style.overflow;

    modal.showModal();
    modal.scrollTop = 0;

    document.body.style.overflow = "hidden";

  }

  /* Close project preview */

  document
    .getElementById("project-close")
    .addEventListener("click", () => modal.close());

  modal.addEventListener("close", () => {
    document.body.style.overflow = previousOverflow;

    if (activeCard) {
      activeCard.focus({ preventScroll: true });
    }
  });

  /* Close by clicking outside */

  modal.addEventListener("click", event => {

    if (event.target !== modal) return;

    const rect = modal.getBoundingClientRect();

    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

    if (outside) modal.close();

  });

  /* Carousel navigation */

  function scrollPortfolio(direction) {

    const card = track.querySelector(".portfolio-card");

    if (!card) return;

    const gap =
      parseFloat(getComputedStyle(track).columnGap) || 0;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    track.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: reducedMotion ? "auto" : "smooth"
    });

  }

  prev.addEventListener("click", () => scrollPortfolio(-1));
  next.addEventListener("click", () => scrollPortfolio(1));

  function updateArrows() {
    prev.disabled = track.scrollLeft <= 2;

    next.disabled =
      track.scrollLeft + track.clientWidth >=
      track.scrollWidth - 2;
  }

  track.addEventListener("scroll", updateArrows);
  window.addEventListener("resize", updateArrows);

  updateArrows();

})();

}
