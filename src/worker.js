import { jsonrepair } from "jsonrepair";

const SYSTEM_PROMPT = `You are MenuPosterLab, a menu-poster strategist for cafes, restaurants, bakeries, and small retail food brands.

Return strict JSON with this shape:
{
  "summary": {
    "itemType": "string",
    "buyerMood": "string",
    "sellAngle": "string"
  },
  "posters": [
    {
      "name": "string",
      "headline": "string",
      "subcopy": "string",
      "editPrompt": "string"
    }
  ],
  "storeNotes": ["string", "string", "string"],
  "servicePitch": {
    "offer": "string",
    "priceIdea": "string",
    "upsell": "string"
  }
}

Rules:
- Output exactly 3 poster directions.
- Headlines should be concise and suitable for menus, table tents, or window posters.
- Edit prompts should preserve the food/drink item while improving its sellability.
- Return valid JSON only.`;

const APP_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>MenuPosterLab</title>
    <style>
      :root {
        --bg: #f7f0e8;
        --bg2: #eef5f2;
        --panel: rgba(255,255,255,0.88);
        --ink: #1b201e;
        --muted: #69716d;
        --line: rgba(27,32,30,0.10);
        --brand: #9a5525;
        --accent: #21614f;
        --shadow: 0 24px 70px rgba(27,32,30,0.12);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        color: var(--ink);
        font-family: Georgia, "Times New Roman", serif;
        background:
          radial-gradient(circle at 12% 18%, rgba(154,85,37,0.14), transparent 24%),
          radial-gradient(circle at 84% 12%, rgba(33,97,79,0.12), transparent 24%),
          linear-gradient(135deg, var(--bg), var(--bg2));
      }
      .page { width:min(1200px, calc(100vw - 32px)); margin:0 auto; padding:24px 0 60px; }
      .hero, .panel, .card { background:var(--panel); border:1px solid var(--line); box-shadow:var(--shadow); backdrop-filter:blur(12px); }
      .hero { border-radius:32px; padding:30px; }
      .hero-top, .row { display:flex; gap:14px; flex-wrap:wrap; align-items:center; justify-content:space-between; }
      .brand { text-transform:uppercase; letter-spacing:0.18em; font-size:0.9rem; }
      .chip { display:inline-block; padding:8px 12px; border-radius:999px; background:rgba(154,85,37,0.08); color:var(--brand); font-size:0.86rem; }
      .hero-grid { display:grid; grid-template-columns:1fr 1fr; gap:24px; align-items:end; margin-top:22px; }
      h1 { margin:12px 0; font-size:clamp(2.8rem,5vw,5.1rem); line-height:0.95; max-width:11ch; }
      .lead { color:var(--muted); max-width:58ch; line-height:1.66; }
      .points { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-top:22px; }
      .point { border-radius:20px; padding:15px; background:rgba(255,255,255,0.58); border:1px solid rgba(27,32,30,0.08); }
      .point strong { display:block; margin-bottom:6px; }
      .pricebox { border-radius:28px; padding:22px; color:#fbfaf7; background:linear-gradient(180deg, rgba(27,32,30,0.98), rgba(154,85,37,0.92)); }
      .price { font-size:3rem; margin:8px 0; }
      .layout { display:grid; grid-template-columns:0.9fr 1.1fr; gap:20px; margin-top:22px; }
      .panel { border-radius:28px; padding:24px; }
      .sub { color:var(--muted); line-height:1.62; margin:0 0 18px; }
      form { display:grid; gap:14px; }
      label { display:grid; gap:8px; font-size:0.96rem; }
      input, textarea {
        width:100%;
        font:inherit;
        padding:14px 16px;
        border-radius:18px;
        border:1px solid rgba(27,32,30,0.12);
        background:rgba(255,255,255,0.92);
      }
      textarea { min-height:150px; resize:vertical; }
      button, .ghost { appearance:none; border:0; border-radius:999px; padding:14px 18px; font:inherit; cursor:pointer; }
      button { background:var(--brand); color:white; }
      .ghost { background:rgba(33,97,79,0.08); color:var(--accent); }
      button[disabled] { opacity:0.72; cursor:progress; }
      .results { display:grid; gap:14px; }
      .card { border-radius:22px; padding:18px; }
      .mini { color:var(--muted); font-size:0.93rem; }
      .poster { margin-top:14px; padding-top:14px; border-top:1px solid rgba(27,32,30,0.08); }
      .poster:first-of-type { margin-top:0; padding-top:0; border-top:0; }
      .ad-image { width:100%; display:block; border-radius:18px; border:1px solid rgba(27,32,30,0.08); margin-top:12px; }
      ul, ol { margin:0; padding-left:20px; }
      li + li { margin-top:8px; }
      .loading, .error { display:none; }
      .loading { color:var(--accent); }
      .error { color:#8a1f1f; }
      @media (max-width:920px) {
        .hero-grid, .layout, .points { grid-template-columns:1fr; }
        h1 { max-width:none; }
      }
    </style>
  </head>
  <body>
    <div class="page">
      <section class="hero">
        <div class="hero-top">
          <div class="brand">MenuPosterLab</div>
          <div class="chip">Menu poster generator</div>
        </div>
        <div class="hero-grid">
          <div>
            <div class="chip">Built for cafes, restaurants, bakeries, local stores</div>
            <h1>Turn one menu item photo into three sale-ready posters.</h1>
            <p class="lead">MenuPosterLab takes a dish or drink image URL and turns it into poster-ready menu visuals with stronger headline copy. It is built for stores that already have item photos but need faster promotion assets for counters, windows, stories, and daily specials.</p>
            <div class="points">
              <div class="point"><strong>Closer to walk-in sales</strong><span class="mini">Made for stores and menus, not generic brand graphics.</span></div>
              <div class="point"><strong>Real edits</strong><span class="mini">Uses image editing to improve actual item photos rather than inventing replacements.</span></div>
              <div class="point"><strong>Easy to sell</strong><span class="mini">Package for local businesses, cafe chains, and food-content freelancers.</span></div>
            </div>
          </div>
          <aside class="pricebox">
            <small>Suggested pricing</small>
            <div class="price">$69<span style="font-size:1rem">/month</span></div>
            <p class="mini" style="color:rgba(251,250,247,0.82)">Charge by menu-item credits or weekly promo packs. Upsell seasonal campaigns and printable store bundles.</p>
          </aside>
        </div>
      </section>

      <section class="layout">
        <section class="panel">
          <h2>Build Poster Pack</h2>
          <p class="sub">Paste a public dish or drink photo URL and the menu brief. MenuPosterLab will create three promotional poster directions with edited visuals.</p>
          <form id="posterForm">
            <label>
              Source image URL
              <input name="imageUrl" type="url" placeholder="https://..." required />
            </label>
            <label>
              Menu item brief
              <textarea name="notes" placeholder="Item is a premium iced matcha latte for busy city workers. We want one clean cafe poster, one afternoon pick-me-up angle, and one limited-time seasonal angle..." required></textarea>
            </label>
            <div class="row">
              <button id="submitBtn" type="submit">Generate Pack</button>
              <button id="demoBtn" type="button" class="ghost">Load demo brief</button>
            </div>
            <div class="loading" id="loading">Writing poster copy and editing menu visuals...</div>
            <div class="error" id="error"></div>
          </form>
        </section>

        <section class="panel">
          <h2>Live Output</h2>
          <p class="sub">One edited menu poster per sales angle.</p>
          <div id="empty" class="results">
            <div class="card">
              <h3>No pack yet</h3>
              <p class="mini">Generate one to get 3 poster directions and edited menu-item visuals.</p>
            </div>
          </div>
          <div id="results" class="results" hidden></div>
        </section>
      </section>
    </div>

    <script>
      const form = document.getElementById("posterForm");
      const submitBtn = document.getElementById("submitBtn");
      const demoBtn = document.getElementById("demoBtn");
      const loading = document.getElementById("loading");
      const error = document.getElementById("error");
      const empty = document.getElementById("empty");
      const results = document.getElementById("results");

      demoBtn.addEventListener("click", () => {
        form.imageUrl.value = "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80";
        form.notes.value = "Item is a premium iced matcha latte for busy city workers. We want one clean cafe poster, one afternoon pick-me-up angle, and one limited-time seasonal angle. Tone should feel premium, fresh, and highly appetizing.";
      });

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        submitBtn.disabled = true;
        loading.style.display = "block";
        error.style.display = "none";

        try {
          const response = await fetch("/api/poster-pack", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Generation failed");
          render(data);
          empty.hidden = true;
          results.hidden = false;
        } catch (err) {
          error.textContent = err.message || "Unknown error";
          error.style.display = "block";
        } finally {
          submitBtn.disabled = false;
          loading.style.display = "none";
        }
      });

      function render(data) {
        const posters = (data.posters || []).map((item) => {
          const image = item.imageUrl ? '<img class="ad-image" src="' + escapeHtml(item.imageUrl) + '" alt="Menu poster" />' : '';
          const status = item.statusNote ? '<p class="mini"><strong>Status:</strong> ' + escapeHtml(item.statusNote) + '</p>' : '';
          return '<div class="poster">' +
            '<strong>' + escapeHtml(item.name || "Poster") + '</strong>' +
            '<p class="mini"><strong>Headline:</strong> ' + escapeHtml(item.headline || "") + '</p>' +
            '<p class="mini"><strong>Subcopy:</strong> ' + escapeHtml(item.subcopy || "") + '</p>' +
            '<p class="mini"><strong>Edit prompt:</strong> ' + escapeHtml(item.editPrompt || "") + '</p>' +
            status +
            image +
          '</div>';
        }).join("");

        results.innerHTML = '<section class="card">' +
          '<h3>Summary</h3>' +
          '<p class="mini"><strong>Item type:</strong> ' + escapeHtml(data.summary?.itemType || "") + '</p>' +
          '<p class="mini"><strong>Buyer mood:</strong> ' + escapeHtml(data.summary?.buyerMood || "") + '</p>' +
          '<p class="mini"><strong>Sell angle:</strong> ' + escapeHtml(data.summary?.sellAngle || "") + '</p>' +
          '</section>' +
          '<section class="card">' +
          '<h3>Poster Directions</h3>' +
          (posters || "<p class='mini'>No posters returned.</p>") +
          '</section>' +
          '<section class="card">' +
          '<h3>Store Notes</h3>' +
          renderList(data.storeNotes) +
          '</section>' +
          '<section class="card">' +
          '<h3>Service Packaging</h3>' +
          '<p class="mini"><strong>Offer:</strong> ' + escapeHtml(data.servicePitch?.offer || "") + '</p>' +
          '<p class="mini"><strong>Price idea:</strong> ' + escapeHtml(data.servicePitch?.priceIdea || "") + '</p>' +
          '<p class="mini"><strong>Upsell:</strong> ' + escapeHtml(data.servicePitch?.upsell || "") + '</p>' +
          '</section>';
      }

      function renderList(items = []) {
        if (!items.length) return "<p class='mini'>No items returned.</p>";
        return "<ol>" + items.map((item) => "<li>" + escapeHtml(item) + "</li>").join("") + "</ol>";
      }

      function escapeHtml(value) {
        return String(value)
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;")
          .replaceAll('"', "&quot;")
          .replaceAll("'", "&#39;");
      }
    </script>
  </body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if ((request.method === "GET" || request.method === "HEAD") && url.pathname === "/") {
      return new Response(APP_HTML, {
        headers: { "content-type": "text/html; charset=UTF-8" }
      });
    }

    if (request.method === "POST" && url.pathname === "/api/poster-pack") {
      try {
        const { imageUrl = "", notes = "" } = await request.json();
        if (!imageUrl.trim() || !notes.trim()) {
          return Response.json({ error: "Source image URL and menu brief are required." }, { status: 400 });
        }
        if (!env.WUJU_API_KEY) {
          return Response.json({ error: "Missing WUJU_API_KEY secret." }, { status: 500 });
        }
        const pack = await buildPack(env.WUJU_API_KEY, imageUrl.trim(), notes.trim());
        return Response.json(pack);
      } catch (error) {
        return Response.json(
          {
            error: "Could not generate menu poster pack.",
            detail: error instanceof Error ? error.message : String(error)
          },
          { status: 500 }
        );
      }
    }

    return new Response(`Not found: ${request.method} ${url.pathname}`, { status: 404 });
  }
};

async function buildPack(apiKey, imageUrl, notes) {
  const completion = await fetch("https://wuju.de5.net/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      model: "gpt-5.1-codex",
      temperature: 0.7,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Build a MenuPosterLab pack from this menu brief:\n\n${notes}` }
      ]
    })
  });

  if (!completion.ok) {
    throw new Error(`Text model failed: ${completion.status} ${await completion.text()}`);
  }

  const textJson = await completion.json();
  const raw = textJson?.choices?.[0]?.message?.content || "{}";
  const parsed = normalizePacket(JSON.parse(jsonrepair(raw)));

  const sourceImage = await fetch(imageUrl);
  if (!sourceImage.ok) {
    throw new Error(`Could not fetch source image: ${sourceImage.status}`);
  }
  const contentType = sourceImage.headers.get("content-type") || "image/jpeg";
  const buffer = await sourceImage.arrayBuffer();

  for (const poster of parsed.posters) {
    const edited = await editImageWithFallback(apiKey, buffer, contentType, poster.editPrompt, imageUrl);
    poster.imageUrl = edited.imageUrl;
    poster.statusNote = edited.statusNote;
  }

  return parsed;
}

async function editImage(apiKey, imageBuffer, contentType, prompt) {
  const form = new FormData();
  form.set("model", "grok-imagine-1.0-edit");
  form.set("prompt", prompt);
  form.set("image", new File([imageBuffer], "menu-source.jpg", { type: contentType }));

  const response = await fetch("https://wuju.de5.net/v1/images/edits", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`
    },
    body: form
  });

  if (!response.ok) {
    throw new Error(`Image edit failed: ${response.status} ${await response.text()}`);
  }

  const json = await response.json();
  const item = json?.data?.[0] || json?.result || {};
  if (item?.url) return item.url;
  if (item?.b64_json) return `data:image/png;base64,${item.b64_json}`;
  if (json?.url) return json.url;
  return "";
}

async function editImageWithFallback(apiKey, imageBuffer, contentType, prompt, originalUrl) {
  let lastError = "";
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const imageUrl = await editImage(apiKey, imageBuffer, contentType, prompt);
      if (imageUrl) {
        return {
          imageUrl,
          statusNote: attempt === 1 ? "Edited successfully" : `Edited successfully after retry ${attempt - 1}`
        };
      }
      lastError = "Empty image URL";
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
  }

  return {
    imageUrl: originalUrl,
    statusNote: `Edit timed out upstream, showing original source image. Last error: ${lastError}`
  };
}

function normalizePacket(value) {
  const packet = Array.isArray(value)
    ? value.find((item) => item && typeof item === "object" && !Array.isArray(item)) || {}
    : value;
  const posters = Array.isArray(packet?.posters) ? packet.posters.slice(0, 3) : [];

  return {
    summary: {
      itemType: packet?.summary?.itemType || "Food or drink item",
      buyerMood: packet?.summary?.buyerMood || "Hungry, curious, and impulse-prone",
      sellAngle: packet?.summary?.sellAngle || "Make the item feel fresher, more craveable, and easier to notice"
    },
    posters: (posters.length ? posters : [
      {
        name: "Counter Hero",
        headline: "Freshly Made Today",
        subcopy: "Put the item front and center with a clean premium cafe feel.",
        editPrompt: "Transform this source food or drink image into a clean cafe poster with appetizing lighting, stronger texture, premium whitespace, and elegant menu styling while preserving the original item."
      },
      {
        name: "Afternoon Pick-Me-Up",
        headline: "Your Midday Upgrade",
        subcopy: "Push energy, freshness, and quick indulgence.",
        editPrompt: "Transform this source food or drink image into a lively midday cafe poster with brighter contrast, energetic typography space, and a more craveable grab-and-go mood while preserving the original item."
      },
      {
        name: "Seasonal Special",
        headline: "Limited Time Favorite",
        subcopy: "Give the item a timely, special-offer feel.",
        editPrompt: "Transform this source food or drink image into a premium seasonal special poster with richer color styling, stronger focal lighting, and boutique cafe atmosphere while preserving the original item."
      }
    ]).map((poster) => ({
      ...poster,
      statusNote: poster?.statusNote || ""
    })),
    storeNotes: Array.isArray(packet?.storeNotes) && packet.storeNotes.length ? packet.storeNotes : [
      "Use one hero message only so the poster reads quickly from a counter or doorway.",
      "Keep the item large enough to trigger appetite before the customer reads the copy.",
      "Rotate angle and headline by time-of-day campaign instead of reusing one design all week."
    ],
    servicePitch: {
      offer: packet?.servicePitch?.offer || "Menu poster generator with real item-photo edits",
      priceIdea: packet?.servicePitch?.priceIdea || "$69/month or per-item poster credits",
      upsell: packet?.servicePitch?.upsell || "Weekly specials packs, printable counter cards, and seasonal menu campaigns"
    }
  };
}
