const box223 = {
  apiKey: localStorage.getItem("namangan_owm_key") || "",
  unit: localStorage.getItem("namangan_unit") || "metric",
  theme: localStorage.getItem("namangan_theme") || "dark",
  city: localStorage.getItem("namangan_city") || "Namangan",
  recent: JSON.parse(localStorage.getItem("namangan_recent") || '["Namangan","Tashkent","Samarkand"]'),
  favorites: JSON.parse(localStorage.getItem("namangan_favs") || '["Namangan"]'),
  weatherData: null,
  forecastData: null,
  airData: null,
  activeChart: "temp",
  activeLayer: "temp",
  clockInterval: null,
  map: null,
  tileLayer: null,
  cityMarker: null,
  chartInstance: null
};

function box224(ms, u) {
  if (ms === null || ms === undefined || Number.isNaN(ms)) return "--";
  const val = u === "imperial" ? (ms * 9) / 5 + 32 : ms;
  return `${Math.round(val)}°`;
}

function box225(speedMs, u) {
  if (speedMs === null || speedMs === undefined || Number.isNaN(speedMs)) return "--";
  if (u === "imperial") {
    return `${(speedMs * 2.23694).toFixed(1)} mph`;
  }
  return `${speedMs.toFixed(1)} m/s`;
}

function box226(deg) {
  if (deg === null || deg === undefined) return "--";
  const dirs = ["Shimol", "Shimoli-sharq", "Sharq", "Janubi-sharq", "Janub", "Janubi-g‘arb", "G‘arb", "Shimoli-g‘arb"];
  return dirs[Math.round(deg / 45) % 8];
}

function box227(unixSec, tzOffsetSec = 18000) {
  if (!unixSec) return "--:--";
  const d = new Date((unixSec + tzOffsetSec) * 1000);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function box228(mainCondition) {
  const m = (mainCondition || "").toLowerCase();
  if (m.includes("rain") || m.includes("drizzle") || m.includes("thunder")) return "fa-cloud-showers-heavy";
  if (m.includes("snow")) return "fa-snowflake";
  if (m.includes("clear")) return "fa-sun";
  if (m.includes("cloud")) return "fa-cloud-sun";
  return "fa-smog";
}

function box229(mainCondition) {
  const bg = document.getElementById("box159");
  const rain = document.getElementById("box160");
  const m = (mainCondition || "").toLowerCase();
  if (m.includes("clear")) {
    bg.style.backgroundImage = 'url("https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=85")';
    rain.style.opacity = "0";
  } else if (m.includes("cloud") || m.includes("mist") || m.includes("haze")) {
    bg.style.backgroundImage = 'url("https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=1920&q=85")';
    rain.style.opacity = "0.12";
  } else {
    bg.style.backgroundImage = 'url("https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1920&q=85")';
    rain.style.opacity = "0.52";
  }
}

function box230(show) {
  const el = document.getElementById("box185");
  if (show) el.classList.add("box66");
  else el.classList.remove("box66");
}

function box231(msg) {
  const box = document.getElementById("box181");
  const text = document.getElementById("box182");
  if (msg) {
    text.textContent = msg;
    box.classList.add("box62");
  } else {
    box.classList.remove("box62");
  }
}

function box232(title, desc) {
  const box = document.getElementById("box177");
  if (title && desc) {
    document.getElementById("box178").textContent = title;
    document.getElementById("box179").textContent = desc;
    box.classList.add("box62");
  } else {
    box.classList.remove("box62");
  }
}

function box233() {
  document.getElementById("box149").classList.toggle("box17", box223.unit === "metric");
  document.getElementById("box150").classList.toggle("box17", box223.unit === "imperial");
  document.getElementById("box155").classList.toggle("box17", box223.unit === "metric");
  document.getElementById("box156").classList.toggle("box17", box223.unit === "imperial");
}

function box234(u) {
  box223.unit = u;
  localStorage.setItem("namangan_unit", u);
  box233();
  if (box223.weatherData && box223.forecastData) {
    box235();
    box236();
    box237();
    box238();
  }
}

function box239() {
  const isLight = box223.theme === "light";
  document.body.classList.toggle("box2", isLight);
  const iconClass = isLight ? "fa-moon" : "fa-sun";
  document.querySelectorAll("#box151 i, #box157 i").forEach((ic) => {
    ic.className = `fa-solid ${iconClass}`;
  });
}

function box240() {
  box223.theme = box223.theme === "dark" ? "light" : "dark";
  localStorage.setItem("namangan_theme", box223.theme);
  box239();
  if (box223.forecastData) {
    box238();
  }
}

function box241() {
  const recentWrap = document.getElementById("box163");
  const favWrap = document.getElementById("box164");

  if (!box223.recent.length) {
    recentWrap.innerHTML = '<span class="box40">Hozircha qidiruvlar yo‘q</span>';
  } else {
    recentWrap.innerHTML = box223.recent
      .map((c) => `<button type="button" class="box39" data-city="${c}"><i class="fa-solid fa-location-dot"></i>${c}</button>`)
      .join("");
  }

  if (!box223.favorites.length) {
    favWrap.innerHTML = '<span class="box40">Sevimli shaharlar bo‘sh</span>';
  } else {
    favWrap.innerHTML = box223.favorites
      .map((c) => `<button type="button" class="box39" data-city="${c}"><i class="fa-solid fa-star" style="color:#fbbf24;"></i>${c}</button>`)
      .join("");
  }

  document.querySelectorAll(".box39[data-city]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetCity = btn.getAttribute("data-city");
      document.getElementById("box162").value = targetCity;
      box242(targetCity);
    });
  });

  const starBtn = document.getElementById("box168");
  const currentName = box223.weatherData?.name || box223.city;
  const isFav = box223.favorites.includes(currentName);
  starBtn.classList.toggle("box46", isFav);
  starBtn.innerHTML = isFav ? '<i class="fa-solid fa-star"></i>' : '<i class="fa-regular fa-star"></i>';
}

function box243(cityName) {
  const clean = cityName.trim();
  if (!clean) return;
  box223.recent = [clean, ...box223.recent.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
  localStorage.setItem("namangan_recent", JSON.stringify(box223.recent));
  box241();
}

function box244() {
  const name = box223.weatherData?.name || box223.city;
  if (!name) return;
  if (box223.favorites.includes(name)) {
    box223.favorites = box223.favorites.filter((item) => item !== name);
  } else {
    box223.favorites = [name, ...box223.favorites].slice(0, 6);
  }
  localStorage.setItem("namangan_favs", JSON.stringify(box223.favorites));
  box241();
}

function box245(sunriseSec, sunsetSec, tzSec) {
  if (!sunriseSec || !sunsetSec) return;
  const nowSec = Math.floor(Date.now() / 1000) + tzSec;
  const sr = sunriseSec + tzSec;
  const ss = sunsetSec + tzSec;
  let ratio = (nowSec - sr) / Math.max(1, ss - sr);
  ratio = Math.max(0, Math.min(1, ratio));

  const angle = Math.PI * (1 - ratio);
  const cx = 150 + 134 * Math.cos(angle);
  const cy = 46 - 38 * Math.sin(angle);
  const dot = document.getElementById("box176");
  const arc = document.getElementById("box175");
  dot.setAttribute("cx", cx.toFixed(1));
  dot.setAttribute("cy", cy.toFixed(1));
  const totalLen = arc.getTotalLength ? arc.getTotalLength() : 230;
  arc.style.strokeDasharray = totalLen;
  arc.style.strokeDashoffset = (totalLen * (1 - ratio)).toFixed(1);
}

function box246(tzSec = 18000) {
  if (box223.clockInterval) clearInterval(box223.clockInterval);
  const tick = () => {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    const local = new Date(utcMs + tzSec * 1000);
    const months = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr"];
    const days = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
    const dateStr = `${days[local.getDay()]}, ${local.getDate()} ${months[local.getMonth()]} ${local.getFullYear()}`;
    const hh = String(local.getHours()).padStart(2, "0");
    const mm = String(local.getMinutes()).padStart(2, "0");
    const ss = String(local.getSeconds()).padStart(2, "0");
    document.getElementById("box166").textContent = dateStr;
    document.getElementById("box167").textContent = `${hh}:${mm}:${ss}`;
    if (box223.weatherData?.sys) {
      box245(box223.weatherData.sys.sunrise, box223.weatherData.sys.sunset, tzSec);
    }
  };
  tick();
  box223.clockInterval = setInterval(tick, 1000);
}

function box235() {
  const w = box223.weatherData;
  const f = box223.forecastData;
  if (!w) return;

  const u = box223.unit;
  const tz = w.timezone || 18000;
  const condMain = w.weather?.[0]?.main || "";
  const condDesc = w.weather?.[0]?.description || "--";
  const popVal = f?.list?.[0]?.pop !== undefined ? Math.round(f.list[0].pop * 100) : 0;

  document.getElementById("box165").textContent = `${w.name}, ${w.sys?.country || ""}`;
  document.getElementById("box169").textContent = box224(w.main?.temp, u);
  document.getElementById("box170").innerHTML = `<i class="fa-solid ${box228(condMain)}"></i>`;
  document.getElementById("box171").textContent = condDesc;
  document.getElementById("box172").textContent = `His etiladi: ${box224(w.main?.feels_like, u)}`;
  document.getElementById("box173").textContent = box227(w.sys?.sunrise, tz);
  document.getElementById("box174").textContent = box227(w.sys?.sunset, tz);

  document.getElementById("box186").textContent = box224(w.main?.temp, u);
  document.getElementById("box187").textContent = `His etiladi: ${box224(w.main?.feels_like, u)}`;
  document.getElementById("box188").textContent = condMain || "--";
  document.getElementById("box189").textContent = condDesc;
  document.getElementById("box190").textContent = `${w.main?.humidity ?? "--"}%`;
  document.getElementById("box191").textContent = box225(w.wind?.speed, u);
  document.getElementById("box192").textContent = `Yo‘nalishi: ${box226(w.wind?.deg)} (${w.wind?.deg ?? "--"}°)`;
  document.getElementById("box193").textContent = `${w.main?.pressure ?? "--"} hPa`;
  document.getElementById("box194").textContent = w.visibility !== undefined ? `${(w.visibility / 1000).toFixed(1)} km` : "--";
  document.getElementById("box195").textContent = w.clouds?.all !== undefined ? `${Math.min(11, Math.max(0, Math.round((w.clouds.all / 100) * 8)))}` : "--";
  document.getElementById("box196").textContent = "Bulutlilik va quyosh burchagiga ko‘ra";
  document.getElementById("box197").textContent = `${w.clouds?.all ?? "--"}%`;
  document.getElementById("box198").textContent = `${popVal}%`;

  box229(condMain);
  box246(tz);
  box241();

  if ((w.wind?.speed || 0) > 14 || condMain.toLowerCase().includes("thunder")) {
    box232(
      "Kuchli atmosfera hodisasi haqida ogohlantirish",
      `${w.name} hududida ${condDesc} kuzatilmoqda; shamol tezligi ${box225(w.wind?.speed, u)}. Ehtiyotkorlik choralarini ko‘ring.`
    );
  } else {
    box232(null, null);
  }

  if (box223.map && w.coord) {
    box223.map.setView([w.coord.lat, w.coord.lon], 7);
    if (box223.cityMarker) {
      box223.cityMarker.setLatLng([w.coord.lat, w.coord.lon]).bindPopup(`<strong>${w.name}</strong><br>${box224(w.main?.temp, u)} • ${condDesc}`);
    }
  }
}

function box236() {
  const wrap = document.getElementById("box199");
  const list = box223.forecastData?.list || [];
  if (!list.length) {
    wrap.innerHTML = '<div class="box40">Soatlik prognoz topilmadi.</div>';
    return;
  }
  const tz = box223.forecastData?.city?.timezone || 18000;
  const slice = list.slice(0, 8);
  wrap.innerHTML = slice
    .map((item) => {
      const timeLabel = box227(item.dt, tz);
      const icon = box228(item.weather?.[0]?.main);
      const pop = Math.round((item.pop || 0) * 100);
      return `
        <div class="box83">
          <div class="box84">${timeLabel}</div>
          <div class="box85"><i class="fa-solid ${icon}"></i></div>
          <div class="box86">${box224(item.main?.temp, box223.unit)}</div>
          <div class="box87"><i class="fa-solid fa-droplet"></i> ${pop}%</div>
          <div class="box88"><i class="fa-solid fa-wind"></i> ${box225(item.wind?.speed, box223.unit)}</div>
        </div>
      `;
    })
    .join("");
}

function box237() {
  const wrap = document.getElementById("box200");
  const list = box223.forecastData?.list || [];
  if (!list.length) {
    wrap.innerHTML = '<div class="box40">7 kunlik prognoz topilmadi.</div>';
    return;
  }

  const byDay = {};
  const tz = box223.forecastData?.city?.timezone || 18000;
  list.forEach((item) => {
    const d = new Date((item.dt + tz) * 1000);
    const key = d.toISOString().slice(0, 10);
    if (!byDay[key]) {
      byDay[key] = {
        dateObj: d,
        temps: [],
        pops: [],
        winds: [],
        conds: [],
        mains: []
      };
    }
    byDay[key].temps.push(item.main.temp);
    byDay[key].pops.push(item.pop || 0);
    byDay[key].winds.push(item.wind?.speed || 0);
    byDay[key].conds.push(item.weather?.[0]?.description || "");
    byDay[key].mains.push(item.weather?.[0]?.main || "");
  });

  const daysArr = Object.values(byDay).slice(0, 7);
  const weekNames = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];

  wrap.innerHTML = daysArr
    .map((day, idx) => {
      const maxT = Math.max(...day.temps);
      const minT = Math.min(...day.temps);
      const popPct = Math.round(Math.max(...day.pops) * 100);
      const avgWind = day.winds.reduce((a, b) => a + b, 0) / Math.max(1, day.winds.length);
      const mainCond = day.mains[Math.floor(day.mains.length / 2)] || "";
      const descCond = day.conds[Math.floor(day.conds.length / 2)] || "--";
      const label = idx === 0 ? "Bugun" : weekNames[day.dateObj.getUTCDay()];
      const dateShort = `${day.dateObj.getUTCDate()}/${day.dateObj.getUTCMonth() + 1}`;
      const barWidth = Math.max(18, Math.min(100, popPct || 25));

      return `
        <div class="box90">
          <div>
            <div class="box91">${label}</div>
            <div class="box92">${dateShort}</div>
          </div>
          <div class="box93"><i class="fa-solid ${box228(mainCond)}"></i></div>
          <div class="box94">${descCond}</div>
          <div class="box95">
            <span class="box97">${box224(minT, box223.unit)}</span>
            <div class="box98"><div class="box99" style="width:${barWidth}%"></div></div>
            <span class="box96">${box224(maxT, box223.unit)}</span>
          </div>
          <div class="box87"><i class="fa-solid fa-droplet"></i> ${popPct}%</div>
          <div class="box88"><i class="fa-solid fa-wind"></i> ${box225(avgWind, box223.unit)}</div>
        </div>
      `;
    })
    .join("");
}

function box247() {
  const item = box223.airData?.list?.[0];
  if (!item) return;
  const aqi = item.main?.aqi || 1;
  const comp = item.components || {};
  const labels = {
    1: { status: "A’lo (Good)", pct: "20%", tip: "Havo sifati juda toza. Ochiq havoda sayr va sport mashqlari uchun eng qulay holat." },
    2: { status: "Yaxshi (Fair)", pct: "40%", tip: "Havo sifati qoniqarli. Ko‘pchilik aholi uchun hech qanday cheklov yo‘q." },
    3: { status: "O‘rtacha (Moderate)", pct: "60%", tip: "Sezgir guruhlar uzoq muddat ochiq havoda bo‘lganda ehtiyotkorlik tavsiya etiladi." },
    4: { status: "Yomon (Poor)", pct: "80%", tip: "Nafas yo‘llari sezgirligi bor insonlar uchun tashqi faollikni kamaytirish tavsiya etiladi." },
    5: { status: "Juda yomon (Very Poor)", pct: "100%", tip: "Ochiq havoda bo‘lishni cheklang va derazalarni yopiq holda saqlang." }
  };
  const info = labels[aqi] || labels[1];

  document.getElementById("box209").textContent = aqi;
  document.getElementById("box210").textContent = info.status;
  document.getElementById("box211").style.width = info.pct;
  document.getElementById("box212").textContent = info.tip;
  document.getElementById("box213").textContent = `${comp.pm2_5 ?? "--"} µg/m³`;
  document.getElementById("box214").textContent = `${comp.pm10 ?? "--"} µg/m³`;
  document.getElementById("box215").textContent = `${comp.o3 ?? "--"} µg/m³`;
  document.getElementById("box216").textContent = `${comp.no2 ?? "--"} µg/m³`;
}

function box238() {
  const ctx = document.getElementById("box217").getContext("2d");
  const list = box223.forecastData?.list || [];
  if (!list.length) return;

  const tz = box223.forecastData?.city?.timezone || 18000;
  const samples = list.slice(0, 8);
  const labels = samples.map((s) => box227(s.dt, tz));

  let seriesData = [];
  let seriesLabel = "";
  let color = "#10b981";

  if (box223.activeChart === "temp") {
    seriesLabel = box223.unit === "imperial" ? "Harorat (°F)" : "Harorat (°C)";
    seriesData = samples.map((s) =>
      box223.unit === "imperial" ? Math.round((s.main.temp * 9) / 5 + 32) : Math.round(s.main.temp)
    );
    color = "#10b981";
  } else if (box223.activeChart === "rain") {
    seriesLabel = "Yog‘in ehtimoli (%)";
    seriesData = samples.map((s) => Math.round((s.pop || 0) * 100));
    color = "#38bdf8";
  } else if (box223.activeChart === "wind") {
    seriesLabel = box223.unit === "imperial" ? "Shamol (mph)" : "Shamol (m/s)";
    seriesData = samples.map((s) =>
      box223.unit === "imperial" ? Number(((s.wind?.speed || 0) * 2.23694).toFixed(1)) : Number((s.wind?.speed || 0).toFixed(1))
    );
    color = "#eab308";
  } else {
    seriesLabel = "Namlik (%)";
    seriesData = samples.map((s) => s.main?.humidity ?? 0);
    color = "#34d399";
  }

  const textColor = box223.theme === "light" ? "#0f1714" : "#f1f5f3";
  const gridColor = box223.theme === "light" ? "rgba(15,23,20,0.08)" : "rgba(241,245,243,0.08)";

  if (box223.chartInstance) {
    box223.chartInstance.destroy();
  }

  box223.chartInstance = new Chart(ctx, {
    type: box223.activeChart === "rain" ? "bar" : "line",
    data: {
      labels,
      datasets: [
        {
          label: seriesLabel,
          data: seriesData,
          borderColor: color,
          backgroundColor: box223.activeChart === "rain" ? color : "rgba(16, 185, 129, 0.16)",
          borderWidth: 2.5,
          tension: 0.38,
          fill: true,
          pointRadius: 4,
          pointBackgroundColor: color
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: textColor } }
      },
      scales: {
        x: { ticks: { color: textColor }, grid: { color: gridColor } },
        y: { ticks: { color: textColor }, grid: { color: gridColor } }
      }
    }
  });
}

function box248() {
  if (box223.map) return;
  box223.map = L.map("box204", { zoomControl: false }).setView([41.0011, 71.6683], 6);

  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: "&copy; OpenStreetMap &copy; CARTO",
    maxZoom: 18
  }).addTo(box223.map);

  box223.cityMarker = L.marker([41.0011, 71.6683]).addTo(box223.map).bindPopup("<strong>Namangan</strong><br>O‘zbekiston").openPopup();
  box249("temp");
}

function box249(layerName) {
  box223.activeLayer = layerName;
  document.querySelectorAll(".box103[data-layer]").forEach((btn) => {
    btn.classList.toggle("box104", btn.getAttribute("data-layer") === layerName);
  });

  const owmLayerMap = {
    temp: "temp_new",
    precipitation: "precipitation_new",
    clouds: "clouds_new",
    wind: "wind_new"
  };

  const legendMap = {
    temp: { title: "Temperature", min: "-10°C", max: "+40°C", grad: "linear-gradient(90deg, #38bdf8, #10b981, #eab308, #f43f5e)" },
    precipitation: { title: "Rain / Precipitation", min: "0 mm", max: "50 mm", grad: "linear-gradient(90deg, rgba(56,189,248,0.2), #38bdf8, #2563eb, #7c3aed)" },
    clouds: { title: "Cloud Coverage", min: "0%", max: "100%", grad: "linear-gradient(90deg, rgba(241,245,243,0.15), #94a3b8, #f8fafc)" },
    wind: { title: "Wind Speed", min: "0 m/s", max: "25 m/s", grad: "linear-gradient(90deg, #10b981, #38bdf8, #eab308, #f43f5e)" }
  };

  const leg = legendMap[layerName] || legendMap.temp;
  document.getElementById("box205").textContent = `Faol qatlam: ${leg.title} • Namangan markazi`;
  document.getElementById("box206").textContent = leg.min;
  document.getElementById("box208").textContent = leg.max;
  document.getElementById("box207").style.background = leg.grad;

  if (!box223.map) return;
  if (box223.tileLayer) {
    box223.map.removeLayer(box223.tileLayer);
    box223.tileLayer = null;
  }

  if (box223.apiKey) {
    const code = owmLayerMap[layerName] || "temp_new";
    box223.tileLayer = L.tileLayer(`https://tile.openweathermap.org/map/${code}/{z}/{x}/{y}.png?appid=${box223.apiKey}`, {
      opacity: 0.65,
      maxZoom: 18
    }).addTo(box223.map);
  }
}

async function box242(cityQuery) {
  const target = (cityQuery || box223.city || "Namangan").trim();
  box223.city = target;
  localStorage.setItem("namangan_city", target);

  if (!box223.apiKey) {
    box231("OpenWeatherMap API kaliti kiritilmagan. Real ob-havo ma’lumotlarini yuklash uchun yuqoridagi 'API Key' tugmasi orqali kalitni kiriting.");
    return;
  }

  box231(null);
  box230(true);

  try {
    const wRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(target)}&units=metric&appid=${encodeURIComponent(box223.apiKey)}`
    );
    if (!wRes.ok) {
      const errJson = await wRes.json().catch(() => ({}));
      throw new Error(errJson.message || `API xatosi (${wRes.status})`);
    }
    const wData = await wRes.json();

    const fRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(target)}&units=metric&appid=${encodeURIComponent(box223.apiKey)}`
    );
    if (!fRes.ok) {
      throw new Error(`Prognoz API xatosi (${fRes.status})`);
    }
    const fData = await fRes.json();

    box223.weatherData = wData;
    box223.forecastData = fData;
    box243(wData.name || target);

    box235();
    box236();
    box237();
    box238();

    if (wData.coord) {
      const aRes = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${wData.coord.lat}&lon=${wData.coord.lon}&appid=${encodeURIComponent(box223.apiKey)}`
      );
      if (aRes.ok) {
        box223.airData = await aRes.json();
        box247();
      }
    }
  } catch (err) {
    box231(`Ma’lumot yuklashda xatolik: ${err.message}. API kalit yoki shahar nomini tekshiring.`);
  } finally {
    box230(false);
  }
}

function box250(open) {
  const modal = document.getElementById("box218");
  const inp = document.getElementById("box220");
  if (open) {
    inp.value = box223.apiKey;
    modal.classList.add("box141");
    inp.focus();
  } else {
    modal.classList.remove("box141");
  }
}

function box251() {
  box233();
  box239();
  box241();
  box248();

  document.getElementById("box161").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("box162").value.trim();
    if (val) box242(val);
  });

  document.getElementById("box148").addEventListener("click", () => {
    document.getElementById("box162").scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => document.getElementById("box162").focus(), 350);
  });

  document.getElementById("box168").addEventListener("click", box244);

  document.getElementById("box149").addEventListener("click", () => box234("metric"));
  document.getElementById("box150").addEventListener("click", () => box234("imperial"));
  document.getElementById("box155").addEventListener("click", () => box234("metric"));
  document.getElementById("box156").addEventListener("click", () => box234("imperial"));

  document.getElementById("box151").addEventListener("click", box240);
  document.getElementById("box157").addEventListener("click", box240);

  document.getElementById("box152").addEventListener("click", () => box250(true));
  document.getElementById("box158").addEventListener("click", () => {
    document.getElementById("box154").classList.remove("box21");
    box250(true);
  });
  document.getElementById("box183").addEventListener("click", () => box250(true));
  document.getElementById("box184").addEventListener("click", () => box242(box223.city));
  document.getElementById("box180").addEventListener("click", () => box232(null, null));

  document.getElementById("box219").addEventListener("click", () => box250(false));
  document.getElementById("box221").addEventListener("click", () => {
    box223.apiKey = "";
    localStorage.removeItem("namangan_owm_key");
    document.getElementById("box220").value = "";
    box249(box223.activeLayer);
  });
  document.getElementById("box222").addEventListener("click", () => {
    const keyVal = document.getElementById("box220").value.trim();
    box223.apiKey = keyVal;
    if (keyVal) {
      localStorage.setItem("namangan_owm_key", keyVal);
    } else {
      localStorage.removeItem("namangan_owm_key");
    }
    box250(false);
    box249(box223.activeLayer);
    box242(box223.city);
  });

  const drawer = document.getElementById("box154");
  document.getElementById("box153").addEventListener("click", () => {
    drawer.classList.toggle("box21");
  });
  drawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => drawer.classList.remove("box21"));
  });

  document.querySelectorAll(".box103[data-layer]").forEach((btn) => {
    btn.addEventListener("click", () => box249(btn.getAttribute("data-layer")));
  });
  document.getElementById("box201").addEventListener("click", () => {
    if (box223.map) box223.map.setView([41.0011, 71.6683], 7);
  });
  document.getElementById("box202").addEventListener("click", () => {
    if (box223.map) box223.map.zoomIn();
  });
  document.getElementById("box203").addEventListener("click", () => {
    if (box223.map) box223.map.zoomOut();
  });

  document.querySelectorAll(".box122[data-chart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".box122[data-chart]").forEach((b) => b.classList.remove("box123"));
      btn.classList.add("box123");
      box223.activeChart = btn.getAttribute("data-chart");
      box238();
    });
  });

  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".box11");
  window.addEventListener("scroll", () => {
    let currentId = "home";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 120;
      if (window.scrollY >= top) currentId = sec.id;
    });
    navLinks.forEach((link) => {
      link.classList.toggle("box12", link.getAttribute("href") === `#${currentId}`);
    });
  });

  box246(18000);
  box242(box223.city);
}

window.addEventListener("DOMContentLoaded", box251);
