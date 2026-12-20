// ============================================================================
// SECTION 1: SIDEBAR NAVIGATION, MOBILE MENU & SMOOTH SCROLL
// ============================================================================
const sidebar = document.getElementById("sidebar");
const mobileMenuBtn = document.getElementById("mobile-menu-btn");

if (mobileMenuBtn && sidebar) {
  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = sidebar.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    mobileMenuBtn.textContent = isOpen ? "✕" : "☰";
  });
}

function closeMobileSidebar() {
  if (sidebar && sidebar.classList.contains("open")) {
    sidebar.classList.remove("open");
    if (mobileMenuBtn) {
      mobileMenuBtn.setAttribute("aria-expanded", "false");
      mobileMenuBtn.textContent = "☰";
    }
  }
}

document.querySelectorAll("[data-target]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const target = btn.getAttribute("data-target");
    if (target) {
      e.preventDefault();
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      closeMobileSidebar();
    }
  });
});

const homeBtn = document.getElementById("home-btn");
if (homeBtn) {
  homeBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    closeMobileSidebar();
  });
}

// Highlight active sidebar link on scroll
const sections = document.querySelectorAll("#home, #services, #about, #contact");
const navItems = document.querySelectorAll(".sidebar-nav .nav-link[data-target], #home-btn");

window.addEventListener("scroll", () => {
  let current = "home";
  sections.forEach((sec) => {
    if (window.scrollY >= sec.offsetTop - 160) {
      current = sec.getAttribute("id");
    }
  });

  navItems.forEach((item) => {
    item.classList.remove("active");
    const target = item.getAttribute("data-target");
    if ((current === "home" && item.id === "home-btn") || target === `#${current}`) {
      item.classList.add("active");
    }
  });
});

// Keep footer year current
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}


// ============================================================================
// SECTION 2: LIVE WEATHER CARD (CLEAN — NO COSMIC PARTICLES)
// ============================================================================
const weatherStatusEl = document.getElementById("weather-status");

async function getWeatherData(query = "Dortmund") {
  const myApiKey = "1894d40599bd47efb88115802260906";
  const url = `https://api.weatherapi.com/v1/forecast.json?key=${myApiKey}&q=${encodeURIComponent(query)}&days=1&aqi=no`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather request failed");
    const data = await res.json();

    return {
      description: data.current.condition.text,
      temp: Math.round(data.current.temp_c),
      feels: Math.round(data.current.feelslike_c),
      humidity: data.current.humidity,
      wind: Math.round(data.current.wind_kph),
      sunrise: data.forecast.forecastday[0].astro.sunrise,
      sunset: data.forecast.forecastday[0].astro.sunset,
      isDay: data.current.is_day === 1,
      city: data.location.name,
      country: data.location.country
    };
  } catch (e) {
    console.error("Weather fetch skipped:", e);
    return null;
  }
}

async function loadWeatherSystem(query) {
  const weather = await getWeatherData(query);
  if (!weather) return;

  const cityEl = document.getElementById("wc-city");
  const tempEl = document.getElementById("wc-temp");
  const condEl = document.getElementById("wc-condition");
  const humidityEl = document.getElementById("wc-humidity");
  const windEl = document.getElementById("wc-wind");
  const feelsEl = document.getElementById("wc-feels");
  const sunriseEl = document.getElementById("wc-sunrise");
  const sunsetEl = document.getElementById("wc-sunset");
  const fillEl = document.getElementById("wc-fill");
  const dotEl = document.getElementById("wc-dot");
  const updEl = document.getElementById("wc-updated");

  if (cityEl) cityEl.textContent = `${weather.city}, ${weather.country}`;
  if (tempEl) tempEl.textContent = `${weather.temp}°C`;
  if (condEl) condEl.textContent = weather.description;
  if (humidityEl) humidityEl.textContent = weather.humidity;
  if (windEl) windEl.textContent = weather.wind;
  if (feelsEl) feelsEl.textContent = weather.feels;
  if (sunriseEl) sunriseEl.textContent = weather.sunrise;
  if (sunsetEl) sunsetEl.textContent = weather.sunset;

  if (fillEl && dotEl) {
    const pct = weather.isDay ? "65%" : "0%";
    fillEl.style.width = pct;
    dotEl.style.left = pct;
    dotEl.style.transform = "translateX(-50%)";
  }

  if (weatherStatusEl) {
    weatherStatusEl.textContent = weather.isDay
      ? `${weather.description} — good time for a focused working session.`
      : `${weather.description} — evening hours in ${weather.city}.`;
  }

  if (updEl) {
    updEl.textContent = "Updated: " + new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  }
}

const locateBtn = document.getElementById("wc-locate-btn");
if (locateBtn) {
  locateBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported in this browser.");
      return;
    }
    locateBtn.textContent = "Locating...";
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const queryStr = `${pos.coords.latitude},${pos.coords.longitude}`;
        await loadWeatherSystem(queryStr);
        locateBtn.textContent = "Location set";
        localStorage.setItem("cosmic-location", queryStr);
      },
      () => {
        locateBtn.textContent = "Use Dortmund";
      }
    );
  });
}

loadWeatherSystem(localStorage.getItem("cosmic-location") || "Dortmund");


// ============================================================================
// SECTION 3: CALENDLY BOOKING BUTTONS
// ============================================================================
function openCalendly(e) {
  e.preventDefault();
  if (typeof Calendly !== "undefined") {
    Calendly.initPopupWidget({
      url: "https://calendly.com/sadatmahmud334/30min"
    });
  }
}

["schedule-button", "hero-book-btn"].forEach((id) => {
  const btn = document.getElementById(id);
  if (btn) btn.addEventListener("click", openCalendly);
});