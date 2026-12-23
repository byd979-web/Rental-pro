(() => {
  const C = window.RP_CONFIG || {}, tg = window.Telegram && window.Telegram.WebApp, inTG = !!(tg && tg.initData);
  let sb = null, uid = null, ro = true, doneFn, chan = null;
  const ready = new Promise((r) => doneFn = r);
  const cache = {}, subs = {}, BL = {}, BP = {};
  let rt = 0;
  const $ = (s) => document.querySelector(s);
  const say = (t, bad) => {
    const m = $("#lmsg");
    if (m) {
      m.textContent = t;
      m.className = bad ? "bad" : "";
    }
  };
  async function finish(session) {
    uid = session.user.id;
    const wk = "rp-ws-" + session.user.id;
    const rk = "rp-ro-" + session.user.id;
    const cw = localStorage.getItem(wk);
    if (cw) uid = cw;
    ro = true;
    const [w, r] = await Promise.allSettled([sb.rpc("rp_ws"), sb.rpc("rp_ro")]);
    if (w.status === "fulfilled" && w.value.data) {
      uid = w.value.data;
      localStorage.setItem(wk, uid);
    }
    if (w.status === "fulfilled" && !w.value.error && w.value.data && r.status === "fulfilled" && !r.value.error && typeof r.value.data === "boolean") {
      ro = r.value.data;
      localStorage.setItem(rk, ro ? "1" : "0");
    }
    if (ro) document.documentElement.classList.add("ro");
    document.documentElement.classList.add("authed");
    document.dispatchEvent(new Event("rp-authed"));
    doneFn();
  }
  async function exchange(payload) {
    const r = await fetch(C.url + "/functions/v1/rp-auth", { method: "POST", headers: { "content-type": "application/json", apikey: C.key }, body: JSON.stringify(payload) });
    let j = {};
    try {
      j = await r.json();
    } catch (e) {
    }
    if (!r.ok) throw new Error(j.error || "HTTP " + r.status);
    const { data, error } = await sb.auth.verifyOtp({ token_hash: j.token_hash, type: "magiclink" });
    if (error) throw error;
    finish(data.session);
  }
  window.onTelegramAuth = (user2) => {
    say("\u041A\u0438\u0440\u0438\u043B\u043C\u043E\u049B\u0434\u0430\u2026");
    exchange({ widget: user2 }).catch((e) => say(msg(e), true));
  };
  const msg = (e) => {
    const s = String(e && e.message || e);
    return s === "not_allowed" ? "\u0411\u0443 Telegram \u04B3\u0438\u0441\u043E\u0431\u0438\u0433\u0430 \u04B3\u0430\u043B\u0438 \u0440\u0443\u0445\u0441\u0430\u0442 \u0431\u0435\u0440\u0438\u043B\u043C\u0430\u0433\u0430\u043D. \u042D\u0433\u0430\u0433\u0430 \u0441\u045E\u0440\u043E\u0432 \u044E\u0431\u043E\u0440\u0438\u043B\u0434\u0438: \u0443 \u0431\u043E\u0442\u0434\u0430 \u0442\u0430\u0441\u0434\u0438\u049B\u043B\u0430\u0433\u0430\u0447, \u049B\u0430\u0439\u0442\u0430 \u043E\u0447\u0438\u043D\u0433." : s === "bad_signature" || s === "expired" ? "Telegram \u043C\u0430\u044A\u043B\u0443\u043C\u043E\u0442\u0438 \u044D\u0441\u043A\u0438\u0440\u0433\u0430\u043D. \u049A\u0430\u0439\u0442\u0430 \u0443\u0440\u0438\u043D\u0438\u0431 \u043A\u045E\u0440\u0438\u043D\u0433." : "\u041A\u0438\u0440\u0438\u0431 \u0431\u045E\u043B\u043C\u0430\u0434\u0438: " + s;
  };
  window.RPDB = { get sb() {
    return sb;
  }, get uid() {
    return uid;
  } };
  async function init() {
    if (!C.url || !C.key || !window.supabase) {
      say("\u0421\u0430\u0439\u0442 \u04B3\u0430\u043B\u0438 \u0441\u043E\u0437\u043B\u0430\u043D\u043C\u0430\u0433\u0430\u043D (config.js).", true);
      return;
    }
    sb = window.supabase.createClient(C.url, C.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "rp-auth" } });
    let session = null;
    try {
      ({ data: { session } } = await sb.auth.getSession());
    } catch (e) {
    }
    if (!session && !navigator.onLine) {
      try {
        const raw = JSON.parse(localStorage.getItem("rp-auth") || "null");
        if (raw && raw.user) session = { user: raw.user };
      } catch (e) {
      }
    }
    if (inTG) {
      try {
        tg.ready();
        tg.expand();
        tg.setHeaderColor && tg.setHeaderColor(tg.colorScheme === "dark" ? "#191D20" : "#F2F3F5");
      } catch (e) {
      }
      const tid = tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.id;
      if (session && String(session.user.user_metadata && session.user.user_metadata.tg_id) === String(tid)) return finish(session);
      say("\u041A\u0438\u0440\u0438\u043B\u043C\u043E\u049B\u0434\u0430\u2026");
      try {
        await exchange({ initData: tg.initData });
      } catch (e) {
        say(msg(e), true);
      }
      return;
    }
    if (session) return finish(session);
    const box = $("#tglogin");
    if (!C.bot) say("Telegram \u0431\u043E\u0442 \u04B3\u0430\u043B\u0438 \u0443\u043B\u0430\u043D\u043C\u0430\u0433\u0430\u043D.", true);
    if (box && C.bot) {
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://telegram.org/js/telegram-widget.js?22";
      s.setAttribute("data-telegram-login", C.bot);
      s.setAttribute("data-size", "large");
      s.setAttribute("data-radius", "14");
      s.setAttribute("data-onauth", "onTelegramAuth(user)");
      s.setAttribute("data-request-access", "write");
      box.append(s);
    }
  }
  const collOf = (p) => String(p).split("/").pop();
  function emit(c) {
    const docs = Object.entries(cache[c] || {}).map(([id, v]) => ({ id, data: () => JSON.parse(JSON.stringify(v)) }));
    (subs[c] || []).forEach((f) => {
      try {
        f({ docs });
      } catch (e) {
        console.error(e);
      }
    });
  }
  async function loadCollNet(c, delta) {
    let all = [], from = 0;
    for (; ; ) {
      const { data, error } = await sb.from("rp_docs").select("id,data").eq("coll", c).order("id").range(from, from + 999);
      if (error) throw error;
      all = all.concat(data);
      if (data.length < 1e3) break;
      from += 1e3;
    }
    cache[c] = Object.fromEntries(all.map((r) => [r.id, r.data]));
    Object.assign(cache[c], delta);
  }
  const snapKey = (c) => "rp-snap-" + uid + "-" + c, H = document.documentElement;
  const loading = /* @__PURE__ */ new Map(), stale = /* @__PURE__ */ new Set();
  function loadColl(c) {
    if (loading.has(c)) return loading.get(c).promise;
    const job = { delta: /* @__PURE__ */ Object.create(null) };
    loading.set(c, job);
    job.promise = refresh(c, job.delta).finally(() => loading.delete(c));
    return job.promise;
  }
  async function refresh(c, delta) {
    try {
      await loadCollNet(c, delta);
      stale.delete(c);
      try {
        localStorage.setItem(snapKey(c), JSON.stringify(cache[c]));
      } catch (e) {
      }
      ;
      if (!stale.size) H.classList.remove("offline");
    } catch (e) {
      stale.add(c);
      H.classList.add("offline");
      if (cache[c]) return;
      let s = null;
      try {
        s = localStorage.getItem(snapKey(c));
      } catch (e2) {
      }
      if (s) {
        cache[c] = JSON.parse(s);
        H.classList.add("offline");
        return;
      }
      throw e;
    }
  }
  addEventListener("online", () => {
    if (uid) Object.keys(subs).forEach((c) => loadColl(c).then(() => emit(c)).catch(() => {
    }));
  });
  addEventListener("offline", () => H.classList.add("offline"));
  function live() {
    if (chan) return;
    chan = sb.channel("rp-" + uid).on("postgres_changes", { event: "*", schema: "public", table: "rp_docs", filter: "user_id=eq." + uid }, (p) => {
      const r = p.new && p.new.coll ? p.new : null;
      if (!r) return;
      if (loading.has(r.coll)) loading.get(r.coll).delta[r.id] = r.data;
      if (!cache[r.coll]) return;
      cache[r.coll][r.id] = r.data;
      emit(r.coll);
    }).subscribe();
  }
  addEventListener("visibilitychange", () => {
    if (!document.hidden && uid) Object.keys(subs).forEach((c) => loadColl(c).then(() => emit(c)).catch(() => {
    }));
  });
  const db = { collection: (p) => {
    const c = collOf(p);
    return {
      doc: (id) => ({
        set: async (v) => {
          if (ro) throw new Error("\u0421\u0438\u0437\u0434\u0430 \u0444\u0430\u049B\u0430\u0442 \u043A\u045E\u0440\u0438\u0448 \u04B3\u0443\u049B\u0443\u049B\u0438 \u0431\u043E\u0440.");
          const { error } = await sb.from("rp_docs").upsert({ user_id: uid, coll: c, id, data: v, updated_at: (/* @__PURE__ */ new Date()).toISOString() }, { onConflict: "user_id,coll,id" });
          if (error) throw error;
          if (loading.has(c)) loading.get(c).delta[id] = v;
          (cache[c] = cache[c] || {})[id] = JSON.parse(JSON.stringify(v));
          emit(c);
        },
        // Фақат янги ёзув. Рақам банд бўлса (бошқа телефон ёки қайта уриниш) устидан ёзмайди: PK (user_id,coll,id) буни базанинг ўзида тўсади.
        create: async (v) => {
          if (ro) throw new Error("\u0421\u0438\u0437\u0434\u0430 \u0444\u0430\u049B\u0430\u0442 \u043A\u045E\u0440\u0438\u0448 \u04B3\u0443\u049B\u0443\u049B\u0438 \u0431\u043E\u0440.");
          const { error } = await sb.from("rp_docs").insert({ user_id: uid, coll: c, id, data: v, updated_at: (/* @__PURE__ */ new Date()).toISOString() });
          if (error) {
            if (error.code === "23505") {
              loadColl(c).then(() => emit(c)).catch(() => {
              });
              throw Object.assign(new Error("exists"), { exists: true });
            }
            throw error;
          }
          if (loading.has(c)) loading.get(c).delta[id] = v;
          (cache[c] = cache[c] || {})[id] = JSON.parse(JSON.stringify(v));
          emit(c);
        }
      }),
      onSnapshot: (f, err) => {
        (subs[c] = subs[c] || []).push(f);
        if (!cache[c]) {
          try {
            const s = localStorage.getItem(snapKey(c));
            if (s) {
              cache[c] = JSON.parse(s);
              emit(c);
            }
          } catch (e) {
          }
        }
        loadColl(c).then(() => emit(c)).catch((e) => {
          console.error(e);
          err && err(e);
        });
        live();
        return () => {
          subs[c] = subs[c].filter((x) => x !== f);
        };
      }
    };
  } };
  const assets = { upload: async (blob) => {
    if (ro) throw new Error("\u0424\u0430\u049B\u0430\u0442 \u043A\u045E\u0440\u0438\u0448 \u04B3\u0443\u049B\u0443\u049B\u0438 \u0431\u043E\u0440.");
    if (!(blob == null ? void 0 : blob.size) || blob.size > 15728640) throw new Error("\u0424\u0430\u0439\u043B \u04B3\u0430\u0436\u043C\u0438 \u043C\u043E\u0441 \u044D\u043C\u0430\u0441.");
    const head = Array.from(new Uint8Array(await blob.slice(0, 12).arrayBuffer()), (x) => x.toString(16).padStart(2, "0")).join("");
    const type = head.startsWith("25504446") ? "application/pdf" : head.startsWith("89504e470d0a1a0a") ? "image/png" : head.startsWith("ffd8ff") ? "image/jpeg" : /^52494646.{8}57454250/.test(head) ? "image/webp" : "";
    if (!type) throw new Error("PDF, JPG, PNG \u0451\u043A\u0438 WEBP \u043A\u0435\u0440\u0430\u043A.");
    const id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/[^\w-]/g, "");
    const { error } = await sb.storage.from("rp-files").upload(uid + "/" + id, blob, { contentType: type, upsert: false });
    if (error) throw error;
    return { id };
  } };
  const PX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  window.assetData = async (id) => {
    if (!sb || !uid || !id) return "";
    const { data, error } = await sb.storage.from("rp-files").download(uid + "/" + id);
    if (error || !data) return "";
    return await new Promise((ok) => {
      const fr = new FileReader();
      fr.onload = () => ok(String(fr.result || ""));
      fr.onerror = () => ok("");
      fr.readAsDataURL(data);
    });
  };
  const BQ = /* @__PURE__ */ new Set();
  let bqT = 0;
  const bFlush = () => {
    bqT = 0;
    const ids = [...BQ];
    BQ.clear();
    for (let i = 0; i < ids.length; i += 100) {
      const part = ids.slice(i, i + 100), pre = uid + "/";
      sb.storage.from("rp-files").createSignedUrls(part.map((x) => pre + x), 60 * 60 * 24 * 7).then(({ data }) => {
        let any = false;
        for (const r of data || []) {
          const id = String(r && r.path || "").slice(pre.length);
          if (r && r.signedUrl && !r.error && id) {
            BL[id] = r.signedUrl;
            any = true;
          }
        }
        if (any) {
          clearTimeout(rt);
          rt = setTimeout(() => {
            if (typeof render === "function" && !(document.activeElement && document.activeElement.closest("form"))) render();
          }, 60);
        }
      }).catch(() => {
      });
    }
  };
  window.B = (id) => {
    if (BL[id]) return BL[id];
    if (!BP[id] && sb && uid) {
      BP[id] = 1;
      BQ.add(id);
      if (!bqT) bqT = setTimeout(bFlush, 20);
    }
    return PX;
  };
  const downloads = { save: async ({ filename, data }) => {
    const isX = /\.(xlsx|pdf)$/.test(filename), type = /\.pdf$/.test(filename) ? "application/pdf" : isX ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : /\.json$/.test(filename) ? "application/json" : /\.html?$/.test(filename) ? "text/html" : "text/csv";
    const blob = isX ? new Blob([data], { type }) : new Blob([data], { type: type + ";charset=utf-8" });
    let bot = false;
    if (isX) {
      try {
        const { data: { session } } = await sb.auth.getSession();
        const fd = new FormData();
        fd.append("file", new File([blob], filename, { type }));
        fd.append("caption", "\u{1F4CE} Rent Manzul \xB7 " + filename);
        const r = await fetch(C.url + "/functions/v1/rp-sendfile", { method: "POST", headers: { authorization: "Bearer " + session.access_token, apikey: C.key }, body: fd });
        bot = r.ok;
      } catch (e) {
      }
    }
    if (bot) return { bot: true };
    if (inTG) {
      const path = uid + "/exports/" + Date.now() + "-" + filename;
      const { error } = await sb.storage.from("rp-files").upload(path, blob, { contentType: type, upsert: true });
      if (error) throw error;
      const { data: u } = await sb.storage.from("rp-files").createSignedUrl(path, 600, { download: filename });
      tg.openLink(u.signedUrl);
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.append(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 2e3);
  } };
  const user = { id: async () => uid };
  window.claude = { use: async (k) => {
    await ready;
    return { db, user, assets, downloads }[k] || null;
  } };
  window.RP = { inTG, tg, ready, logout: async () => {
    try {
      await sb.auth.signOut();
    } catch (e) {
    }
    localStorage.removeItem("rp-auth");
    location.reload();
  } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init().catch((e) => say(msg(e), true)));
  else init().catch((e) => say(msg(e), true));
})();
