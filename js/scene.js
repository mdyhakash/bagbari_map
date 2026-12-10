      const T = THREE,
        PI = Math.PI;
      {
        const S = D.sites;
        for (let i = S.length - 1; i >= 0; i--) {
          const o = S[i];
          if (o.k === "tower" && (o.f === 14 || o.f === 10)) S.splice(i, 1);
        }
        [
          [96, -14],
          [119, -8],
          [142, -2],
        ].forEach((c) =>
          S.push({ k: "tower", n: "", c, a: 0, w: 17, d: 14, f: 14 }),
        );
        [
          [247, 60],
          [272, 96],
        ].forEach((c) =>
          S.push({ k: "tower", n: "", c, a: 0, w: 24, d: 13, f: 10 }),
        );
        const m = S.find((o) => o.k === "mall");
        m.c = [280, 167.5];
        m.w = 60;
        m.d = 18;
      }
      let seed = 11;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
        pick = (a) => a[(rnd() * a.length) | 0];
      const pairs = (a) => {
        const o = [];
        for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]);
        return o;
      };
      function inside(x, z, p) {
        let c = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i],
            b = p[j];
          if (
            a[1] > z !== b[1] > z &&
            x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]
          )
            c = !c;
        }
        return c;
      }
      const water = D.water.map((r) => r.map(pairs)),
        focus = D.focus.map(pairs);
      const wet = (x, z) =>
        water.some(
          (r) => inside(x, z, r[0]) && !r.slice(1).some((h) => inside(x, z, h)),
        );
      const inFocus = (x, z) => focus.some((p) => inside(x, z, p));

      const isRot90 = () => innerWidth < innerHeight && innerWidth <= 900;
      const VW = () => (isRot90() ? innerHeight : innerWidth);
      const VH = () => (isRot90() ? innerWidth : innerHeight);
      function syncStage() {
        const rot = isRot90();
        document.body.classList.toggle("rot90", rot);
        if (rot) {
          document.body.style.width = innerHeight + "px";
          document.body.style.height = innerWidth + "px";
          document.body.style.transform = `translateX(${innerWidth}px) rotate(90deg)`;
        } else {
          document.body.style.width = "";
          document.body.style.height = "";
          document.body.style.transform = "";
        }
      }
      syncStage();

      const scene = new T.Scene(),
        SKY = 0xe9e4d2;
      scene.background = new T.Color(SKY);
      scene.fog = new T.Fog(SKY, 1300, 2600);
      const cam = new T.PerspectiveCamera(
        38,
        VW() / VH(),
        2,
        6000,
      );
      const R = new T.WebGLRenderer({ antialias: true });
      R.setPixelRatio(Math.min(devicePixelRatio, VW() < 950 ? 1.5 : 2));
      R.setSize(VW(), VH());
      document.body.appendChild(R.domElement);

      /* remap touch/pointer/mouse coords on the 3D canvas when rotated 90 deg */
      function remapCoords(obj, W) {
        if (obj._rot90) return;
        obj._rot90 = true;
        const sx = obj.clientX,
          sy = obj.clientY,
          lx = sy,
          ly = W - sx;
        Object.defineProperties(obj, {
          clientX: { value: lx, configurable: true },
          clientY: { value: ly, configurable: true },
          pageX: { value: lx, configurable: true },
          pageY: { value: ly, configurable: true },
        });
      }
      function remapEvent(e) {
        if (!isRot90() || e._rot90) return;
        e._rot90 = true;
        const W = innerWidth;
        if (e.touches) {
          for (let i = 0; i < e.touches.length; i++)
            remapCoords(e.touches[i], W);
          for (let i = 0; i < e.changedTouches.length; i++)
            remapCoords(e.changedTouches[i], W);
        } else if (typeof e.clientX === "number") {
          remapCoords(e, W);
        }
      }
      let canvasActive = false;
      for (const ev of ["pointerdown", "mousedown", "touchstart"]) {
        addEventListener(
          ev,
          (e) => {
            if (e.target === R.domElement) {
              canvasActive = true;
              remapEvent(e);
            }
          },
          true,
        );
      }
      for (const ev of ["pointermove", "mousemove", "touchmove"]) {
        addEventListener(
          ev,
          (e) => {
            if (canvasActive || e.target === R.domElement) remapEvent(e);
          },
          true,
        );
      }
      for (const ev of [
        "pointerup",
        "pointercancel",
        "mouseup",
        "touchend",
        "touchcancel",
      ]) {
        addEventListener(
          ev,
          (e) => {
            if (canvasActive || e.target === R.domElement) {
              remapEvent(e);
              if (!e.touches || e.touches.length === 0) canvasActive = false;
            }
          },
          true,
        );
      }
      for (const ev of ["wheel", "dblclick"]) {
        addEventListener(
          ev,
          (e) => {
            if (e.target === R.domElement) remapEvent(e);
          },
          true,
        );
      }
      /* registered before OrbitControls so the custom wheel zoom wins */
      let onWheel = () => {};
      R.domElement.addEventListener("wheel", (e) => onWheel(e), {
        passive: false,
      });
      const ctl = new T.OrbitControls(cam, R.domElement);
      ctl.enableDamping = true;
      ctl.maxPolarAngle = 1.36;
      ctl.minDistance = 20;
      ctl.maxDistance = 1700;
      const far = Math.min(1.3, Math.max(1, 1.1 / cam.aspect));
      ctl.target.set(-215, 0, -5);
      const offs = (r, phi, theta) =>
        new T.Vector3().setFromSpherical(new T.Spherical(r, phi, theta));
      cam.position.copy(ctl.target).add(offs(430 * far, 1.02, -0.28));
      const hemi = new T.HemisphereLight(0xffffff, 0xb7a98a, 0.78);
      scene.add(hemi);
      const sun = new T.DirectionalLight(0xfff2dc, 0.5);
      sun.position.set(-300, 500, 250);
      scene.add(sun);

      /* ---------- ground painted from map shapes ---------- */
      const GX = -1200,
        GZ = -800,
        GW = 2400,
        GH = 1600,
        cv = document.createElement("canvas");
      const SC = Math.min(R.capabilities.maxTextureSize, 4096) / GW;
      cv.width = GW * SC;
      cv.height = GH * SC;
      const g = cv.getContext("2d");
      g.scale(SC, SC);
      g.translate(-GX, -GZ);
      g.fillStyle = "#e3dcc3";
      g.fillRect(GX, GZ, GW, GH);
      const path = (p, close) => {
        p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
        if (close) g.closePath();
      };
      for (let i = 0; i < 5000; i++) {
        g.fillStyle = pick(["#d6d6b0", "#ded3b6", "#cdd3a8", "#e8e0c8"]);
        g.globalAlpha = 0.6;
        g.beginPath();
        g.arc(GX + rnd() * GW, GZ + rnd() * GH, 3 + rnd() * 9, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
      for (const p of D.parks) {
        g.fillStyle = "#a9c47f";
        g.beginPath();
        path(pairs(p), 1);
        g.fill();
      }
      let s2 = 29;
      const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647,
        p2 = (a) => a[(r2() * a.length) | 0];
      const crm = (p, n = 8) => {
        const o = [];
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[Math.max(0, i - 1)],
            b = p[i],
            c = p[i + 1],
            d = p[Math.min(p.length - 1, i + 2)];
          for (let k = 0; k < n; k++) {
            const t = k / n,
              t2 = t * t,
              t3 = t2 * t,
              f = (j) =>
                0.5 *
                (2 * b[j] +
                  (-a[j] + c[j]) * t +
                  (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 +
                  (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3);
            o.push([f(0), f(1)]);
          }
        }
        o.push(p[p.length - 1]);
        return o;
      };
      const ECO = {
        pond: [-308, -210, 10, 13],
        gz: [-304, -238],
        paths: [
          crm([
            [-298, -293],
            [-298, -276],
            [-303, -260],
            [-312, -246],
            [-319, -232],
            [-322, -215],
            [-321, -198],
            [-316, -184],
            [-308, -170],
            [-312, -158],
          ]),
          crm([
            [-298, -276],
            [-296, -266],
            [-293, -252],
            [-292, -228],
            [-292, -205],
            [-293, -192],
            [-297, -181],
            [-303, -172],
            [-308, -170],
          ]),
          [
            [-322, -210],
            [-292, -210],
          ],
          [
            [-292, -238],
            [-299, -238],
          ],
          [
            [-318, -238],
            [-309, -238],
          ],
        ],
      };
      const ecoSeg = [];
      for (const p of ECO.paths)
        for (let i = 1; i < p.length; i++) ecoSeg.push([p[i - 1], p[i]]);
      const ecoNo = (x, z) => {
        if (x < -335 || x > -278 || z < -304 || z > -140) return false;
        const [px, pz, rx, rz] = ECO.pond;
        if (((x - px) / (rx + 3)) ** 2 + ((z - pz) / (rz + 3)) ** 2 < 1)
          return true;
        if (
          Math.hypot(x - ECO.gz[0], z - ECO.gz[1]) < 8 ||
          Math.hypot(x + 304, z + 176) < 5.5
        )
          return true;
        for (const [a, b] of ecoSeg) {
          const dx = b[0] - a[0],
            dz = b[1] - a[1],
            t = Math.max(
              0,
              Math.min(
                1,
                ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1),
              ),
            );
          if (Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < 3.6)
            return true;
        }
        return false;
      };
      {
        g.lineCap = g.lineJoin = "round";
        for (const [w, c] of [
          [5, "#b9a67e"],
          [3.6, "#efe5c9"],
        ])
          for (const p of ECO.paths) {
            g.strokeStyle = c;
            g.lineWidth = w;
            g.beginPath();
            path(p, 0);
            g.stroke();
          }
        const [px, pz, rx, rz] = ECO.pond;
        g.fillStyle = "#cdbd92";
        g.beginPath();
        g.ellipse(px, pz, rx + 1.8, rz + 1.8, 0.12, 0, 7);
        g.fill();
        g.fillStyle = "#7fb2bd";
        g.beginPath();
        g.ellipse(px, pz, rx, rz, 0.12, 0, 7);
        g.fill();
        g.strokeStyle = "#d8eef0";
        g.lineWidth = 0.5;
        for (let i = 1; i < 4; i++) {
          g.beginPath();
          g.ellipse(px, pz, (rx * i) / 4.5, (rz * i) / 4.5, 0.12, 0, 7);
          g.stroke();
        }
        for (let i = 0; i < 16; i++) {
          const a = r2() * 7,
            d = Math.sqrt(r2()) * 0.8;
          g.fillStyle = p2(["#6f9a5a", "#86b06a", "#e7a0b8"]);
          g.beginPath();
          g.arc(
            px + Math.cos(a) * rx * d,
            pz + Math.sin(a) * rz * d,
            0.7 + r2() * 0.7,
            0,
            7,
          );
          g.fill();
        }
        g.fillStyle = "#e6dcc0";
        g.beginPath();
        g.arc(ECO.gz[0], ECO.gz[1], 7, 0, 7);
        g.fill();
        g.beginPath();
        g.arc(-304, -176, 5.2, 0, 7);
        g.fill();
      }

      g.fillStyle = "#cdd8a8";
      g.beginPath();
      path(pairs(D.khalek), 1);
      g.fill();
      g.strokeStyle = "#8d6f55";
      g.lineWidth = 1.6;
      g.stroke();
      for (const p of D.yards) {
        g.fillStyle = "#d5b793";
        g.beginPath();
        path(pairs(p), 1);
        g.fill();
      }
      for (const r of water) {
        g.beginPath();
        r.forEach((h) => path(h, 1));
        g.strokeStyle = "#c9b991";
        g.lineWidth = 11;
        g.stroke();
        g.fillStyle = "#7fb2bd";
        g.fill("evenodd");
      }
      g.save();
      g.beginPath();
      water.forEach((r) => r.forEach((h) => path(h, 1)));
      g.clip("evenodd");
      g.strokeStyle = "#d8eef0";
      g.lineWidth = 0.7;
      g.globalAlpha = 0.55;
      for (let i = 0; i < 2600; i++) {
        const x = GX + rnd() * GW,
          z = GZ + rnd() * GH;
        g.beginPath();
        g.moveTo(x, z);
        g.quadraticCurveTo(x + 4, z - 2, x + 9, z);
        g.stroke();
      }
      g.restore();
      g.lineCap = g.lineJoin = "round";
      const big = (k) => /trunk|secondary|tertiary/.test(k),
        thin = (k) => /path|footway/.test(k);
      const stroke = (r, w, c, dash) => {
        g.beginPath();
        const p = pairs(r.p);
        let pen = false;
        p.forEach((q, i) => {
          if (i && (r.h[i - 1] > 1.2 || r.h[i] > 1.2)) {
            pen = false;
            return;
          }
          if (pen) g.lineTo(q[0], q[1]);
          else {
            g.moveTo(q[0], q[1]);
            pen = true;
          }
        });
        g.lineWidth = w;
        g.strokeStyle = c;
        g.setLineDash(dash || []);
        g.stroke();
      };
      D.r.forEach((r) => stroke(r, r.w + (thin(r.k) ? 0.8 : 2.2), "#6f6451"));
      D.r
        .filter((r) => !big(r.k))
        .forEach((r) => stroke(r, r.w, thin(r.k) ? "#efe3c4" : "#fbf7ea"));
      D.r.filter((r) => big(r.k)).forEach((r) => stroke(r, r.w, "#6d6a66"));
      D.r
        .filter((r) => big(r.k))
        .forEach((r) => stroke(r, 0.7, "#f4e9bd", [7, 8]));
      g.setLineDash([]);
      const tex = new T.CanvasTexture(cv);
      tex.anisotropy = R.capabilities.getMaxAnisotropy();
      const ground = new T.Mesh(
        new T.PlaneGeometry(GW, GH),
        new T.MeshBasicMaterial({ map: tex }),
      );
      ground.rotation.x = -PI / 2;
      scene.add(ground);
      const apron = new T.Mesh(
        new T.PlaneGeometry(9000, 9000),
        new T.MeshBasicMaterial({ color: 0xe0d9bf }),
      );
      apron.rotation.x = -PI / 2;
      apron.position.y = -1.5;
      scene.add(apron);
