const SB = "https://rcrytkdwqacvrzzqlpxw.supabase.co";
const KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjcnl0a2R3cWFjdnJ6enFscHh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5MzY1MDAsImV4cCI6MjExMTUxMjUwMH0.z9ixPwyiiYQ05HgVr3_Cxja5rbvinty2YLUMMNbVm3I";
const BOT = /facebookexternalhit|facebot|whatsapp|telegrambot|twitterbot|slackbot|linkedinbot|discordbot|snap url preview|skypeuripreview|pinterest|embedly|vkshare|googlebot|bingbot|bot\b|crawler|spider|preview/i;
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

module.exports = async (req, res) => {
  const id = String(req.query.id || "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) { res.statusCode = 404; return res.end("Not found"); }
  const h = { apikey: KEY, Authorization: "Bearer " + KEY };
  let a = null;
  try {
    const r = await fetch(`${SB}/rest/v1/mega_files?id=eq.${id}&select=name,description,file_url,image_url&limit=1`, { headers: h });
    a = r.ok ? (await r.json())[0] : null;
  } catch (e) {}
  if (!a) { res.statusCode = 404; return res.end("Not found"); }

  const ua = req.headers["user-agent"] || "";
  if (BOT.test(ua)) {
    // سۆشیاڵ میدیا: پێشبینین بە وێنە و دەق
    const desc = esc((a.description || a.name).slice(0, 300));
    const url = `https://${req.headers.host}/f/${id}`;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=300");
    return res.end(`<!DOCTYPE html><html lang="ckb" dir="rtl"><head><meta charset="utf-8"><title>${esc(a.name)}</title>
<meta name="description" content="${desc}">
<meta property="og:type" content="website"><meta property="og:site_name" content="کورد مێگا">
<meta property="og:title" content="${esc(a.name)}"><meta property="og:description" content="${desc}">
<meta property="og:image" content="${esc(a.image_url)}"><meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(a.image_url)}">
</head><body>${esc(a.name)}</body></html>`);
  }

  // مرۆڤ: APK یەکسەر دەبەزێت
  try {
    await fetch(`${SB}/rest/v1/rpc/inc_dl`, { method: "POST", headers: { ...h, "Content-Type": "application/json" }, body: JSON.stringify({ app_id: id }) });
  } catch (e) {}
  res.statusCode = 302;
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Location", a.file_url + "?download=" + encodeURIComponent(a.name + ".apk"));
  res.end();
};
