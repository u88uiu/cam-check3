let fallbackMemoryId = null;

function generateFallbackId() {
  const raw = [
    navigator.userAgent || "",
    navigator.platform || "",
    navigator.language || "",
    window.screen ? `${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}` : "",
    Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    Date.now().toString(36),
    Math.random().toString(36).slice(2, 10)
  ].join("|");

  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const hexPart = (hash >>> 0).toString(16).toUpperCase().padStart(8, "0");
  const randPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `BRW-${hexPart}-${randPart}`;
}

function getOrCreateBrowserId() {
  let id = null;

  try {
    id = window.localStorage ? window.localStorage.getItem("ibraheem_browser_id") : null;
    if (id) return id;
  } catch (_) {}

  try {
    id = window.sessionStorage ? window.sessionStorage.getItem("ibraheem_browser_id") : null;
    if (id) return id;
  } catch (_) {}

  if (fallbackMemoryId) return fallbackMemoryId;

  try {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      id = window.crypto.randomUUID();
    }
  } catch (_) {}

  if (!id) {
    id = generateFallbackId();
  }

  fallbackMemoryId = id;

  try {
    if (window.localStorage) window.localStorage.setItem("ibraheem_browser_id", id);
  } catch (_) {}

  try {
    if (window.sessionStorage) window.sessionStorage.setItem("ibraheem_browser_id", id);
  } catch (_) {}

  return id;
}

async function getDeviceInfo() {
  const browserId = getOrCreateBrowserId() || "BRW-FALLBACK";

  let batteryText = "غير متاح";
  if (navigator.getBattery) {
    try {
      const battery = await navigator.getBattery();
      const level = Math.round(battery.level * 100);
      batteryText = `${level}% (${battery.charging ? "يشحن" : "لا يشحن"})`;
    } catch (_) {}
  }

  let ipAddress = "غير متاح";
  try {
    const ipRes = await fetch("https://api.ipify.org?format=json");
    if (ipRes.ok) {
      const ipData = await ipRes.json();
      if (ipData.ip) ipAddress = ipData.ip;
    }
  } catch (_) {}

  let timeZone = "غير معروف";
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "غير معروف";
  } catch (_) {}

  return [
    "معلومات الجهاز:",
    `معرّف المتصفح: ${browserId}`,
    `البطارية: ${batteryText}`,
    `عنوان IP العام: ${ipAddress}`,
    `المنطقة الزمنية: ${timeZone}`,
    `اللغة: ${navigator.language || "غير معروف"}`,
    `المنصة: ${navigator.platform || "غير معروف"}`,
    `أبعاد الشاشة: ${window.screen.width}x${window.screen.height}`,
    `المتصفح: ${navigator.userAgent}`
  ].join("\n");
}