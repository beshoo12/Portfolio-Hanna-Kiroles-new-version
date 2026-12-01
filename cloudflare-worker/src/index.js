const ALLOWED_ORIGIN = "https://www.math-teacher-kw.com";
const ALLOWED_ORIGINS = new Set([
  "https://math-teacher-kw.com",
  "https://www.math-teacher-kw.com"
]);

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "https://math-teacher-kw.com",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin) }
  });
}

function clean(value, max = 180) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") {
      if (origin && !ALLOWED_ORIGINS.has(origin)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/api/leads") {
      return json({ success: false, error: "Not found" }, 404, origin);
    }
    if (!ALLOWED_ORIGINS.has(origin)) return json({ success: false, error: "Origin not allowed" }, 403, origin);
    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
      return json({ success: false, error: "Server is not configured" }, 503, origin);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ success: false, error: "Invalid JSON" }, 400, origin);
    }

    // Honeypot: silently accept automated submissions without forwarding them.
    if (clean(body.website, 200)) return json({ success: true }, 200, origin);

    const name = clean(body.name, 100);
    const phone = clean(body.phone, 25);
    const email = clean(body.email, 150);
    const address = clean(body.address, 180);
    const message = clean(body.message, 500) || "طلب تسجيل / تواصل من الموقع";
    const source = clean(body.source, 80) || "الموقع";
    const trackCode = clean(body.trackCode, 40) || "غير متاح";

    if (!name || !phone || !/^[+0-9()\s.-]{7,25}$/.test(phone)) {
      return json({ success: false, error: "Name and a valid phone number are required" }, 422, origin);
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ success: false, error: "Invalid email" }, 422, origin);
    }

    const lines = [
      "🔔 <b>طلب جديد من معهد درة الأقصى</b>",
      "━━━━━━━━━━━━━━━━━━━━━━",
      "🏫 <b>المعهد:</b> معهد درة الأقصى للتدريب الأهلي",
      "📄 <b>المصدر:</b> " + escapeHtml(source),
      "━━━━━━━━━━━━━━━━━━━━━━",
      "👤 <b>الاسم:</b> " + escapeHtml(name),
      "📱 <b>الهاتف:</b> " + escapeHtml(phone || "لم يتم الإدخال"),
      "✉️ <b>البريد الإلكتروني:</b> " + escapeHtml(email || "لم يتم الإدخال"),
      "📍 <b>العنوان:</b> " + escapeHtml(address || "لم يتم الإدخال"),
      "📝 <b>الاستفسار:</b> " + escapeHtml(message),
      "🆔 <b>كود المتابعة:</b> <code>" + escapeHtml(trackCode) + "</code>",
      "━━━━━━━━━━━━━━━━━━━━━━",
      "⏰ <b>الوقت:</b> " + new Date().toLocaleString("ar-KW", { timeZone: "Asia/Kuwait" }),
      "📍 <b>الموقع:</b> الكويت - حولي"
    ];

    const telegramResponse = await fetch(
      "https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: lines.join("\n"),
          parse_mode: "HTML",
          disable_web_page_preview: true
        })
      }
    );

    if (!telegramResponse.ok) {
      return json({ success: false, error: "Telegram delivery failed" }, 502, origin);
    }
    const telegramResult = await telegramResponse.json();
    if (!telegramResult.ok) return json({ success: false, error: "Telegram rejected the message" }, 502, origin);

    return json({ success: true }, 200, origin);
  }
};
