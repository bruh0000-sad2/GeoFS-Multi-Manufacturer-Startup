// ==UserScript==
// @name         GeoFS Multi-Manufacturer Startup
// @namespace    https://github.com/bruh0000-sad2/GeoFS-Multi-Manufacturer-Startup
// @version      1.4.0
// @updateURL    https://raw.githubusercontent.com/bruh0000-sad2/GeoFS-Multi-Manufacturer-Startup/main/GeoFS_Multi_Manufacturer_Startup.user.js
// @downloadURL  https://raw.githubusercontent.com/bruh0000-sad2/GeoFS-Multi-Manufacturer-Startup/main/GeoFS_Multi_Manufacturer_Startup.user.js
// @description  Manufacturer-specific overhead checklist, cabin signs, startup sequence and fire-warning audio.
// @author       bruh0000-sad2
// @match        https://www.geo-fs.com/*
// @match        https://geo-fs.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(() => {
  "use strict";

  if (window.__GEOFS_MULTI_MANUFACTURER_STARTUP__) return;
  window.__GEOFS_MULTI_MANUFACTURER_STARTUP__ = true;

  // Real Wikimedia Commons photographs; no generated panel illustrations.
  const PHOTO = {
    airbus: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/Overhead_panel_of_an_Airbus_A320_during_cruise.jpg", caption: "Airbus A320 overhead panel photograph" },
    boeing: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/Overhead_Panel_(4870339136).jpg", caption: "Boeing 737 overhead panel photograph" },
    mcdonnellDouglas: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/DC-10_Cockpit.jpg", caption: "McDonnell Douglas DC-10 full cockpit photograph" },
    bombardier: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/CRJ_cockpit.jpg", caption: "Bombardier CRJ full cockpit photograph" },
    embraer: { url: "https://commons.wikimedia.org/wiki/Special:FilePath/Embraer_E195-E2_cockpit.jpg", caption: "Embraer E195-E2 full cockpit photograph" },
    generic: null
  };

  const MANUFACTURERS = {
    airbus: { label: "AIRBUS", photo: PHOTO.airbus },
    boeing: { label: "BOEING", photo: PHOTO.boeing },
    mcdonnellDouglas: { label: "McDONNELL DOUGLAS", photo: PHOTO.mcdonnellDouglas },
    bombardier: { label: "BOMBARDIER", photo: PHOTO.bombardier },
    embraer: { label: "EMBRAER", photo: PHOTO.embraer },
    cessna: { label: "CESSNA", photo: "" },
    piper: { label: "PIPER", photo: "" },
    beechcraft: { label: "BEECHCRAFT", photo: "" },
    saab: { label: "SAAB", photo: "" },
    fokker: { label: "FOKKER", photo: "" },
    bae: { label: "BAE SYSTEMS", photo: "" },
    dehavilland: { label: "DE HAVILLAND", photo: "" },
    lockheed: { label: "LOCKHEED", photo: "" },
    douglas: { label: "DOUGLAS", photo: PHOTO.mcdonnellDouglas },
    tupolev: { label: "TUPOLEV", photo: "" },
    antonov: { label: "ANTONOV", photo: "" },
    atr: { label: "AIRBUS (ATR)", photo: PHOTO.airbus },
    unknown: { label: "UNKNOWN MANUFACTURER", photo: "" }
  };

  const SYSTEM_GROUPS = {
    airbus: [
      { title: "ELECTRICAL POWER", items: ["External power", "BAT 1", "BAT 2", "GEN 1", "GEN 2", "APU GEN", "Emergency electrical power"] },
      { title: "FIRE PROTECTION", items: ["PLAY AIRBUS MASTER WARNING", "ENG 1 fire test", "APU fire test", "ENG 2 fire test", "Cargo smoke test"] },
      { title: "APU", items: ["APU MASTER", "APU START", "APU BLEED"] },
      { title: "ADIRS", items: ["ADR 1", "ADR 2", "ADR 3", "IR 1", "IR 2", "IR 3"] },
      { title: "AIRCRAFT SYSTEMS", items: ["Fuel pumps", "Hydraulic systems", "Pneumatic / bleed air", "Air conditioning", "Pressurisation", "Probe / window heat", "Anti-ice", "Exterior lights", "SEAT BELTS — OFF / ON", "NO SMOKING — OFF / AUTO / ON"] }
    ],
    boeing: [
      { title: "ELECTRICAL POWER", items: ["External power", "Battery", "GEN 1", "GEN 2", "APU GEN", "Standby power"] },
      { title: "FIRE PROTECTION", items: ["PLAY BOEING ENGINE FIRE WARNING", "Engine 1 fire test", "APU fire test", "Engine 2 fire test", "Wheel well fire test"] },
      { title: "APU", items: ["APU switch", "APU START", "APU BLEED"] },
      { title: "IRS", items: ["IRS L", "IRS R", "IRS mode selectors"] },
      { title: "AIRCRAFT SYSTEMS", items: ["Fuel pumps", "Hydraulic pumps", "Packs / bleed air", "Pressurisation", "Window heat", "Anti-ice", "Passenger signs", "Exterior lights"] }
    ],
    mcdonnellDouglas: [
      { title: "ELECTRICAL POWER", items: ["External power", "Battery power", "AC generators", "APU generator", "Standby electrical power"] },
      { title: "FIRE PROTECTION", items: ["PLAY ENGINE 1 FIRE", "PLAY ENGINE 2 FIRE", "PLAY ENGINE 3 FIRE", "PLAY ENGINE FIRE BELL", "Engine 1 fire test", "Engine 2 fire test", "Engine 3 fire test", "APU fire test"] },
      { title: "APU", items: ["APU control", "APU start", "APU generator"] },
      { title: "INERTIAL / AIR DATA", items: ["IRS / INS 1", "IRS / INS 2", "Air data reference"] },
      { title: "AIRCRAFT SYSTEMS", items: ["Fuel pumps", "Hydraulic systems", "Pneumatic / bleed air", "Air conditioning", "Pressurisation", "Window heat", "Anti-ice", "Exterior lights", "Passenger signs"] }
    ],
    generic: [
      { title: "ELECTRICAL POWER", items: ["External power", "Battery", "Generators"] },
      { title: "FIRE PROTECTION", items: ["Fire detection test"] },
      { title: "APU", items: ["APU controls"] },
      { title: "INERTIAL / AIR DATA", items: ["IRS / ADIRS"] },
      { title: "AIRCRAFT SYSTEMS", items: ["Fuel pumps", "Hydraulics", "Air conditioning", "Anti-ice", "Exterior lights"] }
    ]
  };

  const FIRE_AUDIO = {
    airbus: { "PLAY AIRBUS MASTER WARNING": "https://bruh0000-sad2.github.io/GeoFS-Multi-Manufacturer-Startup/airbus-master-warning-sound-high-quality.wav" },
    boeing: { "PLAY BOEING ENGINE FIRE WARNING": "https://bruh0000-sad2.github.io/GeoFS-Multi-Manufacturer-Startup/boeing_737_engine_fire.wav" },
    mcdonnellDouglas: {
      "PLAY ENGINE 1 FIRE": "https://bruh0000-sad2.github.io/GeoFS-Multi-Manufacturer-Startup/engine-1-fire.wav",
      "PLAY ENGINE 2 FIRE": "https://bruh0000-sad2.github.io/GeoFS-Multi-Manufacturer-Startup/engine-2-fire.wav",
      "PLAY ENGINE 3 FIRE": "https://bruh0000-sad2.github.io/GeoFS-Multi-Manufacturer-Startup/engine-3-fire.wav",
      "PLAY ENGINE FIRE BELL": "https://bruh0000-sad2.github.io/GeoFS-Multi-Manufacturer-Startup/engine-fire-bell.wav"
    }
  };

  let currentFireAudio = null;
  function playFireAudio(manufacturer, item) {
    const url = FIRE_AUDIO[manufacturer] && FIRE_AUDIO[manufacturer][item];
    if (!url) return false;
    try {
      if (currentFireAudio) { currentFireAudio.pause(); currentFireAudio.currentTime = 0; }
      currentFireAudio = new Audio(url);
      currentFireAudio.preload = "auto";
      currentFireAudio.play().catch(error => {
        console.warn("[GFMMS] Fire warning audio could not play:", error);
        alert("Audio could not play. Check the audio URL and browser audio permissions.");
      });
    } catch (error) {
      console.warn("[GFMMS] Fire warning audio error:", error);
      alert("Fire warning audio could not be started.");
    }
    return true;
  }

  const state = {
    aircraftKey: "",
    manufacturer: "unknown",
    engineCount: 2,
    detectedName: "Waiting for aircraft…",
    manualManufacturer: "auto",
    open: true,
    switches: Object.create(null)
  };

  const norm = value => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

  function getAircraft() {
    try {
      return window.geofs && window.geofs.aircraft && window.geofs.aircraft.instance || null;
    } catch (_) {
      return null;
    }
  }

  function getAircraftId(aircraft) {
    if (!aircraft) return null;
    const fields = ["aircraftId", "aircraft_id", "modelId", "model_id", "typeId", "type_id", "id"];
    const queue = [{ value: aircraft, depth: 0 }];
    const seen = new WeakSet();
    while (queue.length) {
      const item = queue.shift();
      const obj = item.value;
      if (!obj || (typeof obj !== "object" && typeof obj !== "function") || seen.has(obj) || item.depth > 2) continue;
      seen.add(obj);
      for (const field of fields) {
        try {
          const value = obj[field];
          if ((typeof value === "string" && value.trim()) || (typeof value === "number" && Number.isFinite(value))) {
            return String(value).trim();
          }
        } catch (_) {}
      }
      for (const key of ["definition", "config", "data", "metadata", "aircraftData", "info", "options"]) {
        try {
          const child = obj[key];
          if (child && typeof child === "object") queue.push({ value: child, depth: item.depth + 1 });
        } catch (_) {}
      }
    }
    return null;
  }

  function getAircraftCatalogueName(aircraftId) {
    if (aircraftId === null || aircraftId === undefined) return "";
    const geofs = window.geofs;
    if (!geofs) return "";
    const sources = [
      geofs.aircraftList, geofs.aircrafts, geofs.aircraftData,
      geofs.aircraft && geofs.aircraft.list,
      geofs.aircraft && geofs.aircraft.aircraftList,
      geofs.aircraft && geofs.aircraft.aircrafts,
      geofs.aircraft && geofs.aircraft.data,
      window.aircraftList, window.aircraftData
    ].filter(Boolean);
    const idFields = ["id", "aircraftId", "aircraft_id", "modelId", "model_id", "typeId", "type_id"];
    const nameFields = ["name", "aircraftName", "aircraft_name", "displayName", "display_name", "fullName", "full_name", "title", "label", "model"];
    const target = String(aircraftId);
    const seen = new WeakSet();
    const queue = sources.map(value => ({ value, depth: 0 }));

    while (queue.length) {
      const item = queue.shift();
      const obj = item.value;
      if (!obj || typeof obj !== "object" || seen.has(obj) || item.depth > 6) continue;
      seen.add(obj);

      let matched = false;
      for (const field of idFields) {
        try {
          if (obj[field] !== undefined && String(obj[field]) === target) {
            matched = true;
            break;
          }
        } catch (_) {}
      }
      if (matched) {
        for (const field of nameFields) {
          try {
            if (typeof obj[field] === "string" && obj[field].trim()) return obj[field].trim();
          } catch (_) {}
        }
      }

      // Some GeoFS catalogues are dictionaries keyed by the aircraft ID.
      try {
        if (Object.prototype.hasOwnProperty.call(obj, target)) {
          const entry = obj[target];
          if (entry && typeof entry === "object") {
            for (const field of nameFields) {
              if (typeof entry[field] === "string" && entry[field].trim()) return entry[field].trim();
            }
          } else if (typeof entry === "string" && entry.trim()) {
            return entry.trim();
          }
        }
      } catch (_) {}

      if (item.depth < 6) {
        let keys = [];
        try { keys = Object.keys(obj); } catch (_) {}
        for (const key of keys) {
          try {
            const child = obj[key];
            if (child && typeof child === "object") queue.push({ value: child, depth: item.depth + 1 });
          } catch (_) {}
        }
      }
    }
    return "";
  }

  function getAircraftText(aircraft) {
    if (!aircraft) return "";
    const nameValues = [];
    const fallbackValues = [];
    const nameFields = ["name","aircraftName","aircraft_name","displayName","display_name"];
    const fallbackFields = ["label","title","fullName","full_name","model","type","description","shortName","short_name","fileName","filename","manufacturer","icao"];
    const childFields = ["definition","config","data","metadata","aircraftData","aircraft","info","options","modelData","specs"];
    const queue = [{ value: aircraft, depth: 0 }];
    const seen = new WeakSet();

    while (queue.length) {
      const item = queue.shift();
      const obj = item.value;
      if (!obj || (typeof obj !== "object" && typeof obj !== "function") || seen.has(obj) || item.depth > 4) continue;
      seen.add(obj);

      for (const field of nameFields) {
        try {
          const value = obj[field];
          if (typeof value === "string" && value.trim()) nameValues.push(value.trim());
          else if (value && typeof value === "object") queue.push({ value, depth: item.depth + 1 });
        } catch (_) {}
      }

      for (const field of fallbackFields) {
        try {
          const value = obj[field];
          if (typeof value === "string" && value.trim()) fallbackValues.push(value.trim());
          else if (value && typeof value === "object") queue.push({ value, depth: item.depth + 1 });
        } catch (_) {}
      }

      if (item.depth < 4) {
        for (const key of childFields) {
          try {
            const child = obj[key];
            if (child && typeof child === "object") queue.push({ value: child, depth: item.depth + 1 });
          } catch (_) {}
        }
      }
    }

    // Prefer a direct display name, then resolve the instance ID against GeoFS aircraft catalogue data.
    const names = [...new Set(nameValues)];
    if (names.length) return names.join(" ");
    const aircraftId = getAircraftId(aircraft);
    const catalogueName = getAircraftCatalogueName(aircraftId);
    if (catalogueName) return catalogueName;
    return [...new Set(fallbackValues)].join(" ");
  }

  function formatAircraftName(text) {
    const s = norm(text);
    if (/\b737\s*700\b/.test(s)) return "Boeing 737-700";
    if (/\b737\s*800\b/.test(s)) return "Boeing 737-800";
    if (/\b747\s*400\b/.test(s)) return "Boeing 747-400";
    if (/\b747\s*8\b/.test(s)) return "Boeing 747-8";
    if (/\ba\s*380\b/.test(s)) return "Airbus A380";
    if (/\bdc\s*10\s*40\b/.test(s)) return "McDonnell Douglas DC-10-40";
    if (/\bdc\s*10\b/.test(s)) return "McDonnell Douglas DC-10";
    if (/\bmd\s*11\b/.test(s)) return "McDonnell Douglas MD-11";
    return text || "Waiting for aircraft…";
  }

  function detectManufacturer(text) {
    const s = norm(text);
    // GeoFS aircraft labels may use hyphens, spaces, or omit the maker name.
    if (/\batr\b|atr 42|atr 72/.test(s)) return "atr";
    if (/airbus|\ba ?220\b|\ba ?300\b|\ba ?310\b|\ba ?318\b|\ba ?319\b|\ba ?320\b|\ba ?321\b|\ba ?330\b|\ba ?340\b|\ba ?350\b|\ba ?380\b/.test(s)) return "airbus";
    if (/boeing|\b737(?:\s|$)|\b747(?:\s|$)|\b757(?:\s|$)|\b767(?:\s|$)|\b777(?:\s|$)|\b787(?:\s|$)|\b707(?:\s|$)|\b727(?:\s|$)/.test(s)) return "boeing";
    if (/mcdonnell|mc donnell|\bmd ?11\b|\bmd ?80\b|\bmd ?90\b|\bdc ?9\b|\bdc ?10(?:\s|$)|\bdc ?8\b/.test(s)) return "mcdonnellDouglas";
    if (/bombardier|\bcrj\b|challenger|global express|dash 8|q400/.test(s)) return "bombardier";
    if (/embraer|\berj\b|\be ?jet\b|\be ?17[05]\b|\be ?19[05]\b|phenom|legacy/.test(s)) return "embraer";
    if (/cessna|citation|172 skyhawk|208 caravan/.test(s)) return "cessna";
    if (/piper|cherokee|seneca|pa ?28|pa ?34/.test(s)) return "piper";
    if (/beechcraft|king air|baron|bonanza/.test(s)) return "beechcraft";
    if (/saab|\b340b?\b|\b2000\b/.test(s)) return "saab";
    if (/fokker|\bf ?27\b|\bf ?28\b|\bf ?50\b|\bf ?70\b|\bf ?100\b/.test(s)) return "fokker";
    if (/bae|british aerospace|avro|\b146\b|jetstream/.test(s)) return "bae";
    if (/de havilland|dash 7|\bdhc\b/.test(s)) return "dehavilland";
    if (/lockheed|l ?1011|tristar|constellation|hercules/.test(s)) return "lockheed";
    if (/douglas/.test(s)) return "douglas";
    if (/tupolev|tu ?154|tu ?134|tu ?204/.test(s)) return "tupolev";
    if (/antonov|an ?2|an ?24|an ?124|an ?225/.test(s)) return "antonov";
    return "unknown";
  }

  function detectEngineCount(aircraft, text) {
    const s = norm(text);
    // Four-engine types: Airbus A380, all Boeing 747 variants, A340 and other listed aircraft.
    if (/a380|\b747(?:\s|$)|an 124|an 225|a340|\b707\b|\b720\b|dc 8/.test(s)) return 4;
    // Three-engine types: DC-10 family (including DC-10-40), MD-11 and other trijets.
    if (/\bdc ?10(?:\s*40|\s|$)|\bmd ?11\b|l 1011|tristar|yak 42/.test(s)) return 3;
    if (/a320|a319|a321|a318|a220|a330|a350|737|757|767|777|787|atr 42|atr 72|crj|dash 8|q400|embraer|erj|e170|e175|e190|e195|fokker 70|fokker 100|cessna|piper|king air|saab 340/.test(s)) return 2;
    const candidates = [
      aircraft && aircraft.engines,
      aircraft && aircraft.engineCount,
      aircraft && aircraft.numberOfEngines,
      aircraft && aircraft.engine && aircraft.engine.count
    ];
    for (const candidate of candidates) {
      if (Array.isArray(candidate) && candidate.length) return Math.max(1, Math.min(8, candidate.length));
      const n = Number(candidate);
      if (Number.isFinite(n) && n >= 1 && n <= 8) return Math.round(n);
    }
    return 2;
  }

  function ensureStyles() {
    if (document.getElementById("gfmms-style")) return;
    const style = document.createElement("style");
    style.id = "gfmms-style";
    style.textContent = `
      #gfmms-root{position:fixed;right:14px;top:90px;z-index:999999;width:min(390px,calc(100vw - 28px));max-height:calc(100vh - 110px);color:#eaf0f7;background:#111923;border:1px solid #405064;border-radius:12px;box-shadow:0 10px 34px #0009;font:13px/1.4 Arial,sans-serif;overflow:hidden}
      #gfmms-root *{box-sizing:border-box}
      #gfmms-head{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:#1b2938;border-bottom:1px solid #405064}
      #gfmms-head strong{font-size:14px;letter-spacing:.6px}
      #gfmms-body{padding:11px;overflow:auto;max-height:calc(100vh - 165px)}
      .gfmms-muted{color:#aab8c8;font-size:11px}
      .gfmms-row{display:flex;gap:8px;align-items:center;justify-content:space-between;margin:7px 0}
      .gfmms-pill{display:inline-block;padding:3px 8px;border-radius:20px;background:#263b50;color:#bde1ff;font-weight:700;font-size:11px}
      .gfmms-photo-stage{position:relative;margin:8px 0;background:#070b10;border:1px solid #39495a;border-radius:8px;overflow:hidden}
      .gfmms-photo-link{display:block;margin:0;border-radius:8px;cursor:zoom-in;outline-offset:3px}.gfmms-photo-link:focus-visible{outline:2px solid #8bc8ff}
      .gfmms-photo{display:block;width:100%;max-height:390px;min-height:240px;object-fit:contain;background:#070b10;border:0;border-radius:8px;margin:0}
      .gfmms-hotspot-layer{position:absolute;inset:0;pointer-events:none}
      .gfmms-hotspot{position:absolute;transform:translate(-50%,-50%);pointer-events:auto;border:1px solid #8bc8ff;background:#102c48d9;color:#fff;border-radius:5px;padding:5px 7px;font-size:10px;font-weight:800;letter-spacing:.3px;cursor:pointer;box-shadow:0 1px 8px #000b}
      .gfmms-hotspot:hover,.gfmms-hotspot.active{background:#126a55;border-color:#6df0c0}
      .gfmms-hotspot.done{background:#185b49;border-color:#36b48b}
      .gfmms-photo-link:hover .gfmms-photo{filter:brightness(1.04)}
      .gfmms-systems-hint{font-size:10px;color:#9fb3c8;margin:4px 0 8px}
      #gfmms-fullscreen{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#05080df5;padding:56px 18px 18px}
      #gfmms-fullscreen .gfmms-fullscreen-stage{width:min(96vw,1500px);height:min(88vh,1000px);display:flex;align-items:center;justify-content:center;border:1px solid #52677d;box-shadow:0 10px 45px #000c}
      #gfmms-fullscreen .gfmms-fullscreen-photo{width:100%;height:100%;max-height:none;min-height:0;object-fit:contain}
      #gfmms-fullscreen-close{position:absolute;top:12px;right:16px;border:1px solid #8294a8;border-radius:8px;background:#1b2938;color:#fff;padding:10px 16px;font-size:15px;font-weight:700;cursor:pointer}
      .gfmms-placeholder{height:112px;display:flex;align-items:center;justify-content:center;text-align:center;color:#9caec1;background:linear-gradient(135deg,#202e3e,#0b1119);border:1px dashed #53677d;border-radius:8px;margin:8px 0;padding:14px}
      .gfmms-section{margin-top:12px;padding-top:10px;border-top:1px solid #354557}
      .gfmms-system-group{margin:8px 0 12px}.gfmms-system-group h4{margin:0 0 6px;color:#9fc9ec;font-size:11px;letter-spacing:.45px}
      .gfmms-system-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid #293848}
      .gfmms-system-row span{font-size:12px}.gfmms-system-row button{min-width:104px;padding:5px 7px;font-size:10px}
      .gfmms-system-row button.checked{background:#185b49;border-color:#36b48b}
      .gfmms-section h3{font-size:12px;margin:0 0 8px;color:#cfe4f8;letter-spacing:.5px}
      .gfmms-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
      .gfmms-btn{border:1px solid #52677d;background:#26384a;color:#f2f7fc;border-radius:7px;padding:8px 9px;cursor:pointer;font-weight:600}
      .gfmms-btn:hover{background:#35516c}
      .gfmms-btn:disabled{opacity:.45;cursor:not-allowed}
      .gfmms-btn.on{background:#185b49;border-color:#36b48b}
      .gfmms-select{width:100%;background:#0d151f;color:#eaf0f7;border:1px solid #52677d;border-radius:7px;padding:7px}
      .gfmms-engine{display:flex;align-items:center;justify-content:space-between;gap:7px;padding:6px 0;border-bottom:1px solid #293848}
      .gfmms-engine:last-child{border-bottom:0}
      .gfmms-engine button{padding:6px 9px}
      #gfmms-hide{background:transparent;border:0;color:#dce8f4;font-size:18px;cursor:pointer}
      #gfmms-toggle{position:fixed;right:14px;top:90px;z-index:999998;border:1px solid #405064;border-radius:9px;background:#1b2938;color:#fff;padding:9px 12px;cursor:pointer}
      .gfmms-warning{color:#ffd28a;font-size:11px;margin-top:6px}
    `;
    document.head.appendChild(style);
  }

  function openPanelFullscreen(src, label, manufacturer) {
    const existing = document.getElementById("gfmms-fullscreen");
    if (existing) existing.remove();
    const overlay = document.createElement("div");
    overlay.id = "gfmms-fullscreen";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", label + " overhead panel fullscreen");
    const stage = document.createElement("div");
    stage.className = "gfmms-photo-stage gfmms-fullscreen-stage";
    const image = document.createElement("img");
    image.className = "gfmms-photo gfmms-fullscreen-photo";
    image.src = src;
    image.alt = label + " cockpit overhead reference";
    image.referrerPolicy = "no-referrer";
    stage.appendChild(image);
    renderHotspots(stage, manufacturer);
    const close = document.createElement("button");
    close.id = "gfmms-fullscreen-close";
    close.type = "button";
    close.textContent = "CLOSE ✕";
    const closeViewer = () => {
      overlay.remove();
      document.removeEventListener("keydown", onKeyDown, true);
    };
    const onKeyDown = event => {
      if (event.key === "Escape") closeViewer();
    };
    close.addEventListener("click", closeViewer);
    overlay.addEventListener("click", event => {
      if (event.target === overlay) closeViewer();
    });
    document.addEventListener("keydown", onKeyDown, true);
    overlay.appendChild(stage);
    overlay.appendChild(close);
    document.body.appendChild(overlay);
    close.focus();
  }

  function buildUI() {
    if (document.getElementById("gfmms-root")) return;
    ensureStyles();
    const root = document.createElement("section");
    root.id = "gfmms-root";
    root.innerHTML = `
      <header id="gfmms-head"><strong>GEOFS MULTI-MANUFACTURER STARTUP</strong><button id="gfmms-hide" title="Minimise">−</button></header>
      <div id="gfmms-body">
        <div class="gfmms-row"><span class="gfmms-muted">DETECTED AIRCRAFT</span><span class="gfmms-pill" id="gfmms-count">2 ENGINES</span></div>
        <div id="gfmms-aircraft" style="font-weight:700">Waiting for aircraft…</div>
        <div class="gfmms-row"><span class="gfmms-muted">OVERHEAD PANEL</span><span class="gfmms-pill" id="gfmms-manufacturer">AUTO</span></div>
        <div id="gfmms-photo-wrap"></div>
        <div class="gfmms-muted" id="gfmms-photo-note">Real aircraft reference photograph. Some manufacturers show a full cockpit view where an isolated overhead photo is unavailable. Click to view fullscreen.</div>
        <div class="gfmms-section">
          <h3 id="gfmms-systems-heading">CLICKABLE OVERHEAD CONTROLS</h3>
          <div class="gfmms-systems-hint">Select a highlighted panel section to open its individual checklist. Click the photo to enlarge it.</div>
          <div id="gfmms-systems"></div>
          <div class="gfmms-warning">These are clickable simulator checklist markers only. They do not operate real aircraft systems or change GeoFS electrical, fire, APU, ADIRS/IRS, fuel, hydraulic or pneumatic systems.</div>
        </div>
        <div class="gfmms-section">
          <h3>MANUFACTURER OVERRIDE</h3>
          <select class="gfmms-select" id="gfmms-manual">
            <option value="auto">Automatic detection</option>
            <option value="airbus">Airbus</option><option value="boeing">Boeing</option>
            <option value="mcdonnellDouglas">McDonnell Douglas</option><option value="bombardier">Bombardier</option>
            <option value="embraer">Embraer</option><option value="cessna">Cessna</option>
            <option value="piper">Piper</option><option value="beechcraft">Beechcraft</option>
            <option value="saab">Saab</option><option value="fokker">Fokker</option>
            <option value="bae">BAE Systems</option><option value="dehavilland">De Havilland</option>
            <option value="lockheed">Lockheed</option><option value="douglas">Douglas</option>
            <option value="tupolev">Tupolev</option><option value="antonov">Antonov</option>
            <option value="unknown">Unknown / generic</option>
          </select>
        </div>
        <div class="gfmms-section">
          <h3>ENGINE START — SIMULATOR CONTROLS</h3>
          <div id="gfmms-engines"></div>
          <div class="gfmms-warning">Starter buttons call the GeoFS aircraft engine API when available. This is a simulator add-on, not real-aircraft operating guidance.</div>
        </div>
        <div class="gfmms-section">
          <h3>STARTUP CHECKLIST</h3>
          <label><input type="checkbox"> Aircraft model detected</label><br>
          <label><input type="checkbox"> Correct manufacturer panel selected</label><br>
          <label><input type="checkbox"> Engine count detected</label><br>
          <label><input type="checkbox"> Engine start commands issued in GeoFS</label>
        </div>
      </div>`;
    document.body.appendChild(root);
    const toggle = document.createElement("button");
    toggle.id = "gfmms-toggle";
    toggle.textContent = "OPEN STARTUP";
    toggle.style.display = "none";
    document.body.appendChild(toggle);

    root.querySelector("#gfmms-hide").addEventListener("click", () => {
      root.style.display = "none";
      toggle.style.display = "block";
    });
    toggle.addEventListener("click", () => {
      root.style.display = "block";
      toggle.style.display = "none";
    });
    root.querySelector("#gfmms-manual").addEventListener("change", event => {
      state.manualManufacturer = event.target.value;
      render();
    });
  }

  function issueEngineStart(index) {
    const aircraft = getAircraft();
    if (!aircraft) return alert("GeoFS aircraft is not ready yet.");
    if (typeof aircraft.startEngines !== "function") {
      return alert("This GeoFS aircraft does not expose startEngines().");
    }
    try {
      aircraft.startEngines(index);
      const status = document.getElementById("gfmms-engine-status-" + index);
      if (status) status.textContent = "START COMMAND SENT";
    } catch (error) {
      console.warn("[GFMMS] Engine start command failed:", error);
      alert("GeoFS rejected the engine start command. See the browser console for details.");
    }
  }



  const HOTSPOT_LAYOUTS = {
    airbus: [
      { id: "FIRE PROTECTION", label: "FIRE", x: 50, y: 14 },
      { id: "ELECTRICAL POWER", label: "ELEC / BAT", x: 28, y: 34 },
      { id: "APU", label: "APU", x: 69, y: 35 },
      { id: "ADIRS", label: "ADIRS", x: 84, y: 35 },
      { id: "AIRCRAFT SYSTEMS", label: "FUEL / HYD", x: 32, y: 69 },
      { id: "AIRCRAFT SYSTEMS", label: "AIR / ICE / LIGHTS", x: 70, y: 82 }
    ],
    boeing: [
      { id: "FIRE PROTECTION", label: "FIRE", x: 50, y: 16 },
      { id: "ELECTRICAL POWER", label: "ELEC / BAT", x: 26, y: 35 },
      { id: "APU", label: "APU", x: 76, y: 32 },
      { id: "IRS", label: "IRS", x: 80, y: 54 },
      { id: "AIRCRAFT SYSTEMS", label: "FUEL / HYD", x: 30, y: 68 },
      { id: "AIRCRAFT SYSTEMS", label: "AIR / ICE / LIGHTS", x: 69, y: 83 }
    ],
    mcdonnellDouglas: [
      { id: "FIRE PROTECTION", label: "FIRE", x: 50, y: 15 },
      { id: "ELECTRICAL POWER", label: "ELEC / BAT", x: 24, y: 36 },
      { id: "APU", label: "APU", x: 77, y: 34 },
      { id: "INERTIAL / AIR DATA", label: "IRS / INS", x: 78, y: 57 },
      { id: "AIRCRAFT SYSTEMS", label: "FUEL / HYD", x: 30, y: 70 },
      { id: "AIRCRAFT SYSTEMS", label: "AIR / ICE / LIGHTS", x: 70, y: 84 }
    ]
  };

  function renderHotspots(stage, manufacturer) {
    const old = stage.querySelector(".gfmms-hotspot-layer");
    if (old) old.remove();
    const layer = document.createElement("div");
    layer.className = "gfmms-hotspot-layer";
    const groups = HOTSPOT_LAYOUTS[manufacturer] || HOTSPOT_LAYOUTS.airbus;
    for (const spot of groups) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gfmms-hotspot";
      button.textContent = spot.label;
      button.style.left = spot.x + "%";
      button.style.top = spot.y + "%";
      button.title = "Open " + spot.id + " checklist";
      button.setAttribute("aria-label", "Open " + spot.id + " checklist");
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        const root = document.getElementById("gfmms-root");
        if (!root) return;
        const heading = root.querySelector("#gfmms-systems-heading");
        heading.textContent = (MANUFACTURERS[manufacturer] || MANUFACTURERS.unknown).label + " — " + spot.id;
        renderSystems(root, manufacturer, spot.id);
        root.querySelector("#gfmms-systems").scrollIntoView({ behavior: "smooth", block: "nearest" });
        layer.querySelectorAll(".gfmms-hotspot").forEach(item => item.classList.remove("active"));
        button.classList.add("active");
      });
      layer.appendChild(button);
    }
    stage.appendChild(layer);
  }

  function renderSystems(root, manufacturer, filterTitle) {
    const host = root.querySelector("#gfmms-systems");
    if (!host) return;
    const groups = SYSTEM_GROUPS[manufacturer] || SYSTEM_GROUPS.generic;
    const visibleGroups = filterTitle ? groups.filter(group => group.title === filterTitle) : groups;
    root.querySelector("#gfmms-systems-heading").textContent =
      (MANUFACTURERS[manufacturer] || MANUFACTURERS.unknown).label + " — " + (filterTitle || "OVERHEAD SYSTEMS");
    host.innerHTML = "";
    for (const group of visibleGroups) {
      const section = document.createElement("div");
      section.className = "gfmms-system-group";
      const heading = document.createElement("h4");
      heading.textContent = group.title;
      section.appendChild(heading);
      for (const item of group.items) {
        const key = manufacturer + "::" + item;
        const row = document.createElement("div");
        row.className = "gfmms-system-row";
        const label = document.createElement("span");
        label.textContent = item;
        const button = document.createElement("button");
        const isAudio = !!(FIRE_AUDIO[manufacturer] && FIRE_AUDIO[manufacturer][item]);
        const checked = !!state.switches[key];
        button.type = "button";
        button.className = "gfmms-btn" + (checked ? " checked" : "");
        button.textContent = isAudio ? "▶ PLAY AUDIO" : (checked ? "✓ CHECKED" : "MARK CHECKED");
        button.setAttribute("aria-pressed", checked ? "true" : "false");
        button.addEventListener("click", () => {
          if (isAudio) { playFireAudio(manufacturer, item); return; }
          state.switches[key] = !state.switches[key];
          renderSystems(root, manufacturer, filterTitle);
        });
        row.appendChild(label);
        row.appendChild(button);
        section.appendChild(row);
      }
      host.appendChild(section);
    }
  }

  function render() {
    const aircraft = getAircraft();
    const text = getAircraftText(aircraft);
    const detected = detectManufacturer(text);
    const manufacturer = state.manualManufacturer === "auto" ? detected : state.manualManufacturer;
    const count = detectEngineCount(aircraft, text);
    const key = norm(text) || "no-aircraft";

    // The displayed panel is manufacturer-based. A model change from A320 to A380
    // does not replace the Airbus panel; only a manufacturer change does.
    const changedModel = key !== state.aircraftKey;
    const changedManufacturer = manufacturer !== state.manufacturer;
    if (changedModel || changedManufacturer) {
      state.aircraftKey = key;
      const aircraftId = getAircraftId(aircraft);
      state.detectedName = text ? formatAircraftName(text) : (aircraftId !== null ? "Loading aircraft data (ID: " + aircraftId + ")…" : "Waiting for aircraft…");
      state.engineCount = count;
      state.manufacturer = manufacturer;
      state.switches = Object.create(null);
    }
    state.engineCount = count;

    const meta = MANUFACTURERS[manufacturer] || MANUFACTURERS.unknown;
    const root = document.getElementById("gfmms-root");
    if (!root) return;
    root.querySelector("#gfmms-aircraft").textContent = state.detectedName;
    root.querySelector("#gfmms-count").textContent = count + (count === 1 ? " ENGINE" : " ENGINES");
    root.querySelector("#gfmms-manufacturer").textContent = meta.label;
    const photoWrap = root.querySelector("#gfmms-photo-wrap");
    if (meta.photo && meta.photo.url) {
      photoWrap.innerHTML = "";
      const img = document.createElement("img");
      img.className = "gfmms-photo";
      img.alt = meta.photo.caption;
      img.src = meta.photo.url;
      img.referrerPolicy = "no-referrer";
      const stage = document.createElement("div");
      stage.className = "gfmms-photo-stage";
      const link = document.createElement("a");
      link.className = "gfmms-photo-link";
      link.href = meta.photo.url;
      link.title = "View full-size " + meta.photo.caption + " fullscreen";
      link.setAttribute("aria-label", "View full-size " + meta.photo.caption + " fullscreen in this tab");
      link.addEventListener("click", event => {
        event.preventDefault();
        openPanelFullscreen(meta.photo.url, meta.label, manufacturer);
      });
      img.onerror = () => {
        photoWrap.innerHTML = '<div class="gfmms-placeholder">Panel reference photo could not be loaded.<br>See README for the source image.</div>';
      };
      link.appendChild(img);
      stage.appendChild(link);
      renderHotspots(stage, manufacturer);
      photoWrap.appendChild(stage);
    } else {
      photoWrap.innerHTML = '<div class="gfmms-placeholder">' + meta.label + '<br>No verified photograph available yet.</div>';
    }

    renderSystems(root, manufacturer);

    const engines = root.querySelector("#gfmms-engines");
    engines.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const row = document.createElement("div");
      row.className = "gfmms-engine";
      row.innerHTML = '<div><strong>ENGINE ' + (i + 1) + '</strong><div class="gfmms-muted" id="gfmms-engine-status-' + i + '">READY</div></div>';
      const button = document.createElement("button");
      button.className = "gfmms-btn";
      button.textContent = "START";
      button.addEventListener("click", () => issueEngineStart(i));
      row.appendChild(button);
      engines.appendChild(row);
    }
    root.querySelector("#gfmms-manual").value = state.manualManufacturer;
  }

  function start() {
    buildUI();
    render();
    window.setInterval(() => {
      const aircraft = getAircraft();
      const key = norm(getAircraftText(aircraft)) || ("aircraft-id-" + (getAircraftId(aircraft) ?? "unknown"));
      const detected = state.manualManufacturer === "auto" ? detectManufacturer(getAircraftText(aircraft)) : state.manualManufacturer;
      if (key !== state.aircraftKey || detected !== state.manufacturer) render();
      else {
        const newCount = detectEngineCount(aircraft, getAircraftText(aircraft));
        if (newCount !== state.engineCount) render();
      }
    }, 1500);
    console.info("[GFMMS] Multi-Manufacturer Startup loaded.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
