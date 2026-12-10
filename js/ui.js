      /* ---------- labels and panel ---------- */
      const M = (lon, lat) => [
        (lon - 90.342) * 101860,
        -(lat - 23.785) * 110720,
      ];
      const ICONS = {
        compass:
          '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.500l-2 5-5 2 2-5z"/>',
        moon: '<path d="M20 14.5A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M19.100 4.900l-1.400 1.400M6.300 17.700l-1.400 1.400"/>',
        tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.500" cy="8.500" r="1.300"/>',
        flat: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
        cube: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
        mosque:
          '<path d="M4 21v-8h13v8M5 13c0-3 3-4 5.500-7 2.500 3 5.500 4 5.500 7M20 21V7l-1-3-1 3v6M9 21v-3a1.500 1.500 0 0 1 3 0v3M2 21h20"/>',
        temple:
          '<path d="M12 5V2l4 1.500L12 5c-1 4-4 5-5 8h10c-1-3-4-4-5-8M6 13v8M18 13v8M10 21v-4a2 2 0 0 1 4 0v4M3 21h18"/>',
        boat: '<path d="M3 14h18l-2.500 5h-13zM7 14c0-4 2-6 5-6s5 2 5 6M3 22c2 0 2-1 4.500-1s2.500 1 4.500 1 2-1 4.500-1 2.500 1 4.500 1"/>',
        pin: '<path d="M12 22s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="10" r="2.500"/>',
        close: '<path d="M6 6l12 12M18 6L6 18"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        minus: '<path d="M5 12h14"/>',
        left: '<path d="M4 4v6h6M4.500 10a8 8 0 1 1 .5 6"/>',
        right: '<path d="M20 4v6h-6M19.500 10a8 8 0 1 0-.5 6"/>',
        up: '<path d="M5 4h14M12 20V8M7 13l5-5 5 5"/>',
        down: '<path d="M5 20h14M12 4v12M7 11l5 5 5-5"/>',
        home: '<path d="M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6"/>',
        school:
          '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',
        building:
          '<path d="M4 21V4h10v17M14 9h6v12M2 21h20M7 8h1M10 8h1M7 12h1M10 12h1M7 16h1M10 16h1M17 13h1M17 17h1"/>',
        users:
          '<circle cx="9" cy="8" r="3.2"/><circle cx="16.5" cy="9" r="2.7"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M14.5 20c.3-2.6 2.2-4.6 4.8-4.6 1.1 0 2 .3 2.7.9"/>',
        chev: '<path d="M6 9l6 6 6-6"/>',
      };
      const icon = (n) =>
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + "</svg>";
      const face = (id, n, t) => {
        document.getElementById(id).innerHTML =
          icon(n) + "<span>" + t + "</span>";
      };
      const labels = [],
        $ = (id) => document.getElementById(id);
      let goal = null,
        hide = false,
        active = null,
        flat = false,
        followDuo = false;
      function glide(t, off, dur) {
        const from = { t: ctl.target.clone(), p: cam.position.clone() },
          d = from.t.distanceTo(t);
        goal = {
          t,
          p: t.clone().add(off),
          from,
          u: 0,
          dur: dur || Math.min(2, 0.8 + d / 700),
        };
      }
      const small = () => isRot90() || VW() <= 640 || VH() <= 520;
      const groupsUI = {};
      function openGroup(k) {
        for (const q in groupsUI) {
          const on = q === k;
          groupsUI[q].d.classList.toggle("open", on);
          groupsUI[q].sm.setAttribute("aria-expanded", on);
        }
      }
      for (const [k, ic, t, tint] of [
        ["friends", "users", "আকাশ ও সজীব", "#d97706"],
        ["mosque", "mosque", "মসজিদ", "#2e8b57"],
        ["temple", "temple", "মন্দির", "#d9622b"],
        ["khalek", "building", "খালেক সিটি", "#3a2b8a"],
        ["shop", "school", "শিক্ষা ও দোকান", "#b4503c"],
        ["water", "boat", "নদী ও ঘাট", "#2b7a9e"],
        ["place", "pin", "এলাকা ও অন্যান্য", "#8a5aa8"],
      ]) {
        const d = document.createElement("div"),
          sm = document.createElement("button"),
          body = document.createElement("div"),
          inner = document.createElement("div"),
          count = document.createElement("em");
        d.className = "acc";
        d.style.setProperty("--tint", tint);
        body.className = "body";
        sm.innerHTML = "<i>" + icon(ic) + "</i><b>" + t + "</b>";
        sm.append(count);
        sm.insertAdjacentHTML("beforeend", icon("chev"));
        body.appendChild(inner);
        d.append(sm, body);
        $("marks").appendChild(d);
        groupsUI[k] = { d, sm, inner, count, n: 0 };
        sm.onclick = () => {
          openGroup(d.classList.contains("open") ? null : k);
          setTimeout(() => {
            if (d.classList.contains("open"))
              d.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }, 340);
        };
      }
      openGroup("friends");
      function mkLabel(name, x, z, y, own) {
        const b = document.createElement("div");
        b.className = own ? "l own" : "l";
        const go = document.createElement("button");
        go.textContent = name;
        b.appendChild(go);
        document.body.appendChild(b);
        const o = { b, go, v: new T.Vector3(x, y, z), own };
        go.onclick = () => fly(o);
        return o;
      }
      function row(o, name, parent) {
        const r = document.createElement("div");
        r.className = "item";
        const j = document.createElement("button");
        j.textContent = name;
        j.onclick = () => {
          fly(o);
          if (small()) openPanel(false);
        };
        r.appendChild(j);
        if (parent) parent.appendChild(r);
        o.j = j;
        o.row = r;
        return r;
      }
      function label(name, x, z, y, kind) {
        const o = mkLabel(name, x, z, y);
        labels.push(o);
        const g = groupsUI[kind];
        row(o, name, g.inner).style.setProperty("--i", g.n);
        g.count.textContent = ++g.n;
      }
      function fly(o) {
        const isDuo = o && o.vip;
        followDuo = !!isDuo;
        const s = new T.Spherical().setFromVector3(
            cam.position.clone().sub(ctl.target),
          ),
          t = new T.Vector3(o.v.x, isDuo ? 3.5 : 6, o.v.z),
          th =
            isDuo && typeof duo !== "undefined" && duo.camTheta !== null
              ? duo.camTheta
              : s.theta;
        glide(
          t,
          offs(isDuo ? 46 : 150, flat ? 0.001 : isDuo ? 1.05 : 1.0, flat ? 0 : th),
        );
        if (active) {
          active.b.classList.remove("on");
          if (active.j) active.j.classList.remove("on");
        }
        active = o;
        o.b.classList.add("on");
        labels.forEach((l) => l !== o && l.b.classList.remove("open"));
        if (o.j) o.j.classList.add("on");
      }

      /* Live clickable landmark for Akash & Sojib */
      const duoLabel = mkLabel("আকাশ ও সজীব", duo.x, duo.z, 8.6, false);
      duoLabel.vip = true;
      duoLabel.b.classList.add("vip");
      labels.unshift(duoLabel);
      {
        const fg = groupsUI.friends;
        const r = row(duoLabel, "আকাশ ও সজীব", fg.inner);
        r.style.setProperty("--i", fg.n);
        fg.count.textContent = ++fg.n;
      }

      D.w
        .filter((o) => !o.en.includes("Coat Bari"))
        .forEach((o) =>
          label(
            info(o)[0],
            o.c[0],
            o.c[1],
            o.s * (o.t === "mosque" ? 1.35 : 1.1) + 9,
            o.t,
          ),
        );
      [
        ["তুরাগ নদী", 90.3369, 23.7866, 6, "water"],
        ["গাবতলী ল্যান্ডিং স্টেশন", 90.33654, 23.78455, 12, "water"],
        ["মেলারটেক ঘাট", 90.33782, 23.78848, 10, "water"],
        ["আমিনবাজার ব্রিজ", 90.3355, 23.784, 30, "water"],
        ["বাগবাড়ি", 90.34218, 23.7842, 22, "place"],
        ["বড় বাজার", 90.34028, 23.78708, 22, "place"],
        ["বড় বাজার ইকোপার্ক", 90.33902, 23.78701, 14, "place"],
        ["গাবতলী গরুর হাট", 90.33751, 23.78204, 14, "place"],
        ["গাবতলী বাস টার্মিনাল", 90.34002, 23.78227, 14, "place"],
      ].forEach(([n, a, b, y, k]) => label(n, ...M(a, b), y, k));

      D.sites
        .filter((o) => o.n)
        .forEach((o) =>
          label(
            o.k === "gate" ? "খালেক সিটি গেট" : o.n,
            o.c[0],
            o.c[1],
            {
              college: 30,
              primary: 20,
              coaching: 19,
              pharmacy: 15,
              butcher: 12,
              kabab: 12,
              saloon: 12,
              tong: 10,
              university: 34,
              mall: 28,
              gate: 22,
              field: 10,
            }[o.k] || 14,
            /mall|gate|field/.test(o.k) ? "khalek" : "shop",
          ),
        );
      for (const [f, n] of [
        [14, "১৪ তলা"],
        [10, "১০ তলা"],
        [6, "৬ তলা"],
      ]) {
        const l = D.sites.filter((o) => o.k === "tower" && o.f === f),
          o = l[l.length >> 1];
        if (o)
          label(
            "খালেক সিটি " + n + " ভবন",
            o.c[0],
            o.c[1],
            f * 3.1 + 11,
            "khalek",
          );
      }

      /* the viewer's own names, kept in this browser; older saves are converted */
      const get = (k) => {
        try {
          return JSON.parse(localStorage.getItem(k));
        } catch (e) {
          return null;
        }
      };
      let mine =
        get("names2") ||
        (get("names") || []).map(([n, x, y]) => [
          n,
          ...M(90.33904 + (x - 464) * 1.074e-5, 23.78771 - (y - 69) * 9.78e-6),
        ]);
      const save = () => {
        try {
          localStorage.setItem("names2", JSON.stringify(mine));
        } catch (e) {}
      };
      const HINT = $("hint")?.textContent || "";
      let placing = null;
      function addMine(entry) {
        const [n, x, z] = entry,
          o = mkLabel(n, x, z, 20, true);
        labels.unshift(o);
        const r = row(o, n, $("list"));
        const remove = () => {
          o.b.remove();
          r.remove();
          labels.splice(labels.indexOf(o), 1);
          mine.splice(mine.indexOf(entry), 1);
          if (active === o) active = null;
          save();
        };
        for (const [host, cls] of [
          [o.b, "x"],
          [r, "del"],
        ]) {
          const del = document.createElement("button");
          del.className = cls;
          del.innerHTML = icon("close");
          del.setAttribute("aria-label", n + " মুছুন");
          del.onclick = remove;
          host.appendChild(del);
        }
        o.go.onclick = () => {
          const open = !o.b.classList.contains("open");
          labels.forEach((l) => l.b.classList.remove("open"));
          o.b.classList.toggle("open", open);
        };
      }
      mine.forEach(addMine);
      function openPanel(v) {
        $("panel").classList.toggle("open", v);
        $("explore").classList.toggle("on", v);
        $("explore").setAttribute("aria-expanded", v);
        $("nav").style.visibility = v && VW() <= 540 ? "hidden" : "";
        if (v) $("help").style.opacity = 0;
      }
      $("explore").onclick = () =>
        openPanel(!$("panel").classList.contains("open"));
      if ($("close")) $("close").onclick = () => openPanel(false);
      document.querySelectorAll("#tabs [data-p]").forEach(
        (b) =>
          (b.onclick = () => {
            document
              .querySelectorAll("#tabs [data-p]")
              .forEach((q) => q.classList.toggle("on", q === b));
            document
              .querySelectorAll(".page")
              .forEach((p) => p.classList.toggle("show", p.id === b.dataset.p));
          }),
      );
      if ($("form"))
        $("form").onsubmit = (e) => {
          e.preventDefault();
          const n = $("nm").value.trim();
          if (!n) {
            if ($("hint")) $("hint").textContent = "আগে একটি নাম লিখুন।";
            return;
          }
          placing = n;
          $("nm").blur();
          $("help").textContent = "ম্যাপে ট্যাপ করুন: “" + n + "”";
          $("help").style.opacity = 1;
          if ($("hint"))
            $("hint").textContent = "এবার ম্যাপে জায়গাটিতে ট্যাপ করুন।";
          if (small()) openPanel(false);
        };
      $("tog").onclick = () => {
        hide = !hide;
        face("tog", "tag", hide ? "নাম দেখান" : "নাম লুকান");
      };
      const ray = new T.Raycaster(),
        el = R.domElement;
      let down;
      const hit = (e, obj) => {
        ray.setFromCamera(
          {
            x: (e.clientX / VW()) * 2 - 1,
            y: 1 - (e.clientY / VH()) * 2,
          },
          cam,
        );
        return ray.intersectObject(obj)[0];
      };
      el.addEventListener("pointerdown", (e) => {
        labels.forEach((l) => l.b.classList.remove("open"));
        down = [e.clientX, e.clientY];
        goal = null;
        followDuo = false;
        $("help").style.opacity = 0;
        if (small() && $("panel").classList.contains("open")) openPanel(false);
      });
      el.addEventListener("pointerup", (e) => {
        if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8)
          return;
        if (!placing) {
          if (typeof duo !== "undefined" && hit(e, duo.hit)) fly(duoLabel);
          return;
        }
        const h = hit(e, ground);
        if (!h) return;
        const entry = [placing, h.point.x, h.point.z];
        mine.push(entry);
        save();
        addMine(entry);
        placing = null;
        if ($("nm")) $("nm").value = "";
        if ($("hint")) $("hint").textContent = HINT;
        openPanel(true);
      });

      /* ---------- movement ---------- */
      ctl.screenSpacePanning = false;
      ctl.dampingFactor = 0.09;
      ctl.rotateSpeed = 0.55;
      ctl.panSpeed = 1;
      function controls() {
        ctl.enableRotate = !flat;
        ctl.mouseButtons = {
          LEFT: flat ? T.MOUSE.PAN : T.MOUSE.ROTATE,
          MIDDLE: T.MOUSE.DOLLY,
          RIGHT: T.MOUSE.PAN,
        };
        ctl.touches = {
          ONE: flat ? T.TOUCH.PAN : T.TOUCH.ROTATE,
          TWO: T.TOUCH.DOLLY_PAN,
        };
        const coarse = matchMedia("(pointer:coarse)").matches;
        $("help").textContent = flat
          ? coarse
            ? "টেনে সরান · দুই আঙুলে জুম"
            : "টেনে সরান · স্ক্রলে জুম"
          : coarse
            ? "এক আঙুলে ঘোরান · দুই আঙুলে সরান ও জুম"
            : "টেনে ঘোরান · ডান বোতামে টেনে সরান · স্ক্রলে জুম";
        document
          .querySelectorAll(
            "#nav [data-a=left],#nav [data-a=right],#nav [data-a=up],#nav [data-a=down]",
          )
          .forEach((b) => {
            b.disabled = flat;
            b.style.opacity = flat ? 0.4 : 1;
          });
      }
      controls();
      $("dim").onclick = () => {
        flat = !flat;
        face("dim", flat ? "cube" : "flat", flat ? "3D" : "2D");
        controls();
        const s = new T.Spherical().setFromVector3(
          cam.position.clone().sub(ctl.target),
        );
        glide(
          ctl.target.clone(),
          offs(s.radius, flat ? 0.001 : 1.02, flat ? 0 : -0.28),
          1.1,
        );
      };
      const HOME = { t: ctl.target.clone(), p: cam.position.clone() };
      const view_ = () =>
        goal
          ? { t: goal.t.clone(), p: goal.p.clone() }
          : { t: ctl.target.clone(), p: cam.position.clone() };
      function move({ zoom = 1, turn = 0, tilt = 0, fwd = 0, side = 0, at }) {
        const { t, p } = view_(),
          s = new T.Spherical().setFromVector3(p.sub(t));
        const r = Math.max(
          ctl.minDistance,
          Math.min(ctl.maxDistance, s.radius * zoom),
        );
        if (at) t.lerp(at, 1 - r / s.radius);
        s.radius = r;
        s.theta += turn;
        s.phi = flat
          ? 0.001
          : Math.max(0.12, Math.min(ctl.maxPolarAngle, s.phi + tilt));
        if (flat) s.theta = 0;
        const f = new T.Vector3(-Math.sin(s.theta), 0, -Math.cos(s.theta)),
          rt = new T.Vector3(-f.z, 0, f.x);
        t.addScaledVector(f, fwd * r * 0.18).addScaledVector(
          rt,
          side * r * 0.18,
        );
        goal = { t, p: t.clone().add(new T.Vector3().setFromSpherical(s)) };
      }
      /* wheel zooms smoothly toward the pointer */
      onWheel = (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        const h = hit(e, ground),
          d = Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1)));
        move({ zoom: Math.exp(d * 0.0022), at: h && h.point });
      };
      el.addEventListener("dblclick", (e) => {
        const h = hit(e, ground);
        if (h) move({ zoom: 0.55, at: h.point });
      });
      const ACT = {
        in: { zoom: 0.7 },
        out: { zoom: 1.42 },
        left: { turn: -PI / 8 },
        right: { turn: PI / 8 },
        up: { tilt: -0.22 },
        down: { tilt: 0.22 },
      };
      document.querySelectorAll("#nav button").forEach(
        (b) =>
          (b.onclick = () => {
            if (b.dataset.a === "home") {
              const o = HOME.p.clone().sub(HOME.t);
              glide(HOME.t.clone(), flat ? offs(o.length(), 0.001, 0) : o);
            } else move(ACT[b.dataset.a]);
          }),
      );
      const KEYS = {
        ArrowUp: { fwd: 1 },
        ArrowDown: { fwd: -1 },
        ArrowLeft: { side: -1 },
        ArrowRight: { side: 1 },
        w: { fwd: 1 },
        s: { fwd: -1 },
        a: { side: -1 },
        d: { side: 1 },
        q: { turn: -PI / 12 },
        e: { turn: PI / 12 },
        "+": { zoom: 0.8 },
        "=": { zoom: 0.8 },
        "-": { zoom: 1.25 },
      };
      addEventListener("keydown", (e) => {
        if (e.target.tagName === "INPUT") return;
        const k = KEYS[e.key];
        if (k) {
          e.preventDefault();
          move(k);
        }
      });
      setTimeout(() => {
        if (!placing) $("help").style.opacity = 0;
      }, 9000);
      $("help").style.pointerEvents = "none";
      function onResize() {
        syncStage();
        cam.aspect = VW() / VH();
        cam.updateProjectionMatrix();
        R.setPixelRatio(Math.min(devicePixelRatio, VW() < 950 ? 1.5 : 2));
        R.setSize(VW(), VH());
        if (VW() > 540) $("nav").style.visibility = "";
      }
      addEventListener("resize", onResize);
      addEventListener("orientationchange", () => setTimeout(onResize, 60));
