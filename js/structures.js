      /* ---------- merged-geometry helpers ---------- */
      const mat = new T.MeshLambertMaterial({
        vertexColors: true,
        side: T.DoubleSide,
      });
      function Bag() {
        const p = [],
          c = [];
        return {
          p,
          c,
          add(geo, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
            const n = geo.index ? geo.toNonIndexed() : geo.clone();
            n.applyMatrix4(
              new T.Matrix4().compose(
                new T.Vector3(x, y, z),
                new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ")),
                new T.Vector3(1, 1, 1),
              ),
            );
            const a = n.attributes.position.array,
              k = new T.Color(color);
            for (let i = 0; i < a.length; i += 3) {
              p.push(a[i], a[i + 1], a[i + 2]);
              c.push(k.r, k.g, k.b);
            }
            return this;
          },
          tri(a, b, d, k) {
            for (const v of [a, b, d]) {
              p.push(...v);
              c.push(k.r, k.g, k.b);
            }
          },
          geo() {
            const q = new T.BufferGeometry();
            q.setAttribute("position", new T.Float32BufferAttribute(p, 3));
            q.setAttribute("color", new T.Float32BufferAttribute(c, 3));
            q.computeVertexNormals();
            return q;
          },
        };
      }
      const bx = (w, h, d) => new T.BoxGeometry(w, h, d),
        cy = (a, b, h, n = 10, open) =>
          new T.CylinderGeometry(a, b, h, n, 1, !!open),
        sp = (r, n = 10) => new T.SphereGeometry(r, n, 8),
        dome = (r) => new T.SphereGeometry(r, 18, 10, 0, PI * 2, 0, PI / 2),
        cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n);
      const ink = [];
      const edge = (a, b) => ink.push(...a, ...b);

      /* ---------- buildings ---------- */
      const city = Bag(),
        faded = new T.Color(0xcfcbae),
        pal = [
          0xfbf5e6, 0xf3dcb5, 0xe8bd9c, 0xcfd8cc, 0xf2c9bd, 0xc6d6e0, 0xe9e2d0,
          0xd9a888,
        ].map((c) => new T.Color(c)),
        roofs = [0xcbbfa6, 0xb9b3a2, 0xd8cdb4, 0xb88a6e, 0x8fa7ad].map(
          (c) => new T.Color(c),
        );
      const trees = [],
        winA = [],
        winB = [];
      for (const [fl, f, flat] of D.b) {
        const p = pairs(flat);
        let h = 1 + fl * 3.1;
        if (f < 1) h *= 0.45 + 0.55 * f;
        const wall = pick(pal)
            .clone()
            .lerp(faded, (1 - f) * 0.8),
          roof = pick(roofs)
            .clone()
            .lerp(faded, (1 - f) * 0.8),
          dark = wall.clone().multiplyScalar(0.45);
        let area = 0;
        for (let i = 0; i < p.length; i++) {
          const a = p[i],
            b = p[(i + 1) % p.length];
          area += a[0] * b[1] - b[0] * a[1];
        }
        const out = area > 0 ? 1 : -1;
        p.forEach((a, i) => {
          const b = p[(i + 1) % p.length];
          city.tri([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], wall);
          city.tri([a[0], 0, a[1]], [b[0], h, b[1]], [a[0], h, a[1]], wall);
          if (f > 0.5) {
            edge([a[0], h, a[1]], [b[0], h, b[1]]);
            edge([a[0], 0, a[1]], [a[0], h, a[1]]);
            const dx = b[0] - a[0],
              dz = b[1] - a[1],
              L = Math.hypot(dx, dz),
              n = Math.min(4, (L / 3.6) | 0),
              nx = (dz / L) * out * 0.12,
              nz = (-dx / L) * out * 0.12;
            for (let j = 0; j < n; j++) {
              const t = (j + 0.5) / n,
                w = 0.65 / L,
                x0 = a[0] + dx * (t - w) + nx,
                z0 = a[1] + dz * (t - w) + nz,
                x1 = a[0] + dx * (t + w) + nx,
                z1 = a[1] + dz * (t + w) + nz;
              for (let k = 0; k < fl; k++) {
                const y = 1.9 + k * 3.1,
                  v = y + 1.5;
                (rnd() < 0.38 ? winA : winB).push(
                  x0,
                  y,
                  z0,
                  x1,
                  y,
                  z1,
                  x1,
                  v,
                  z1,
                  x0,
                  y,
                  z0,
                  x1,
                  v,
                  z1,
                  x0,
                  v,
                  z0,
                );
              }
            }
          }
        });
        const v = p.map((q) => new T.Vector2(q[0], q[1]));
        for (const t of T.ShapeUtils.triangulateShape(v, []))
          city.tri(...t.map((i) => [p[i][0], h, p[i][1]]), roof);
        const cx = p.reduce((s, q) => s + q[0], 0) / p.length,
          cz = p.reduce((s, q) => s + q[1], 0) / p.length;
        if (f > 0.8 && rnd() < 0.16 && inside(cx, cz, p)) {
          city.add(cy(1, 1, 1.8, 8), 0x33383c, cx, h + 1.5, cz);
          city.add(bx(1.6, 0.6, 1.6), 0x77705f, cx, h + 0.3, cz);
        }
        if (f < 0.9 && rnd() < 0.07)
          trees.push([
            cx + p[0][0] - cx + rnd() * 4 - 2,
            p[0][1] + rnd() * 4 - 2,
            0.8 + rnd() * 0.7,
          ]);
      }

      /* ---------- mosques and temples ---------- */
      const NAMES = {
        "Bagbari baro ani": ["বাগবাড়ি বারো আনি শাহী জামে মসজিদ", 0x2e8b57],
        Loknath: ["লোকনাথ মন্দির", 0xd9622b],
        "Bagbari Club": ["বাগবাড়ি ক্লাব মসজিদ", 0x2b7a9e],
        Gaur: ["শ্রী শ্রী গৌর গদাধর মন্দির", 0xc9922c],
        "Boro Bazar": ["মিরপুর বড় বাজার জামে মসজিদ", 0x1f8a70],
        Kali: ["সিদ্ধেশ্বরী কালী মাতা মন্দির", 0xb23a3a],
        "Bag Bari Masjid": ["ওয়াহাব মসজিদ", 0x3d8f6a],
        "Mirpur Shahi": ["খালেক সিটি মসজিদ", 0xc99a2e],
        Terminal: ["গাবতলী টার্মিনাল মসজিদ", 0x3a7ca5],
        "Coat Bari": ["কোটবাড়ী মেইন রোড মসজিদ", 0x4a8c4a],
      };
      const info = (o) =>
        NAMES[Object.keys(NAMES).find((k) => o.en.includes(k))] || [
          o.en,
          0x2e8b57,
        ];
      function arch(w, h) {
        const s = new T.Shape();
        s.moveTo(-w / 2, 0);
        s.lineTo(-w / 2, h * 0.6);
        s.quadraticCurveTo(-w / 2, h * 0.88, 0, h);
        s.quadraticCurveTo(w / 2, h * 0.88, w / 2, h * 0.6);
        s.lineTo(w / 2, 0);
        return new T.ShapeGeometry(s, 6);
      }
      const onion = (r) =>
        new T.LatheGeometry(
          [
            [0, 0],
            [r * 0.82, 0],
            [r * 1.05, r * 0.35],
            [r * 0.98, r * 0.7],
            [r * 0.7, r * 1.05],
            [r * 0.3, r * 1.3],
            [r * 0.08, r * 1.55],
            [0, r * 1.65],
          ].map((a) => new T.Vector2(...a)),
          20,
        );
      function holy(o) {
        const [, accent] = info(o),
          s = o.s * 1.12,
          b = Bag(),
          ox = o.c[0],
          oz = o.c[1];
        const lines = [];
        const solid = (geo, c, x, y, z, ry = 0, outline = true) => {
          b.add(geo, c, x, y, z, ry);
          if (outline) {
            const e = new T.LineSegments(new T.EdgesGeometry(geo, 28), inkMat);
            e.position.set(x, y, z);
            e.rotation.y = ry;
            lines.push(e);
          }
        };
        if (o.t === "mosque") {
          const w = s,
            d = s * 0.82,
            h = s * 0.55,
            W = 0xfffbee;
          solid(bx(w + 3, 1.2, d + 3), 0xd8ccb0, 0, 0.6, 0);
          solid(bx(w, h, d), W, 0, 1.2 + h / 2, 0);
          solid(bx(w + 0.8, 0.7, d + 0.8), accent, 0, 1.2 + h * 0.5, 0);
          solid(bx(w + 1, 0.9, d + 1), accent, 0, 1.2 + h + 0.45, 0);
          for (let side = 0; side < 4; side++) {
            const a = (side * PI) / 2,
              len = side % 2 ? d : w,
              off = (side % 2 ? w : d) / 2 + 0.12,
              n = side % 2 ? 4 : 5;
            for (let i = 0; i < n; i++) {
              const t = ((i - (n - 1) / 2) * len) / (n + 0.35),
                x = Math.sin(a) * off + Math.cos(a) * t,
                z = Math.cos(a) * off - Math.sin(a) * t,
                door = side === 0 && i === 2;
              b.add(
                arch((len / n) * 0.55, door ? h * 0.45 : h * 0.3),
                door ? 0x5a3b25 : 0x2f4f55,
                x,
                door ? 1.2 : 1.7,
                z,
                a,
              );
              b.add(
                arch((len / n) * 0.55, h * 0.3),
                0x2f4f55,
                x,
                1.2 + h * 0.6,
                z,
                a,
              );
            }
            for (let i = 0; i < 9; i++) {
              const t = ((i - 4) * len) / 9;
              b.add(
                cone(0.45, 1.4, 4),
                W,
                Math.sin(a) * off + Math.cos(a) * t,
                h + 2.8,
                Math.cos(a) * off - Math.sin(a) * t,
              );
            }
          }
          const top = 1.2 + h + 0.9,
            r = s * 0.23;
          solid(cy(r * 0.9, r * 0.9, 2, 16), W, 0, top + 1, 0);
          solid(onion(r), accent, 0, top + 2, 0);
          solid(
            cy(0.18, 0.18, 2.4, 6),
            0xe0b23c,
            0,
            top + 2 + r * 1.65 + 1,
            0,
            0,
            false,
          );
          solid(
            new T.TorusGeometry(0.8, 0.2, 6, 16, PI * 1.5),
            0xe0b23c,
            0,
            top + 2 + r * 1.65 + 2.8,
            0,
            0,
            false,
          );
          for (const [sx, sz] of [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ]) {
            const x = sx * w * 0.34,
              z = sz * d * 0.33;
            solid(cy(r * 0.34, r * 0.34, 1.2, 10), W, x, top + 0.6, z);
            solid(onion(r * 0.4), accent, x, top + 1.2, z);
          }
          const mh = s * 1.35;
          for (const sx of s > 17 ? [-1, 1] : [1]) {
            const x = sx * (w / 2 + 0.6),
              z = d / 2 + 0.6;
            solid(cy(1.05, 1.35, mh, 8), W, x, mh / 2, z);
            for (const y of [mh * 0.58, mh * 0.86]) {
              solid(cy(2, 1.5, 0.8, 8), accent, x, y, z);
              solid(cy(1.8, 1.8, 0.9, 8, true), W, x, y + 0.8, z, 0, false);
            }
            solid(cy(0.95, 0.95, 2.4, 8), W, x, mh + 1.2, z);
            solid(onion(1.3), accent, x, mh + 2.4, z);
            solid(cy(0.12, 0.12, 1.8, 5), 0xe0b23c, x, mh + 5.2, z, 0, false);
          }
        } else {
          const W = 0xf6e3c6,
            w = s * 0.8;
          solid(bx(w + 4, 1, w + 7), 0xcdbb9b, 0, 0.5, 1.5);
          solid(bx(w + 2, 1, w + 2), 0xdcc9a6, 0, 1.5, 0);
          solid(bx(w, w * 0.65, w), W, 0, 2 + w * 0.325, 0);
          solid(bx(w + 1.4, 0.8, w + 1.4), accent, 0, 2 + w * 0.65 + 0.4, 0);
          b.add(arch(w * 0.34, w * 0.5), 0x4a2417, 0, 2, w / 2 + 0.12);
          for (const x of [-w * 0.31, w * 0.31])
            b.add(arch(w * 0.14, w * 0.3), 0x4a2417, x, 3, w / 2 + 0.12);
          let y = 2 + w * 0.65 + 0.8;
          const tower = new T.LatheGeometry(
            [
              [w * 0.42, 0],
              [w * 0.4, w * 0.22],
              [w * 0.33, w * 0.5],
              [w * 0.22, w * 0.76],
              [w * 0.12, w * 0.92],
              [0, w * 0.95],
            ].map((a) => new T.Vector2(...a)),
            8,
          );
          solid(tower, accent, 0, y, 0, PI / 8);
          for (const [t, rr] of [
            [0.18, 0.43],
            [0.38, 0.37],
            [0.58, 0.31],
            [0.76, 0.23],
          ])
            solid(
              cy(w * rr * 0.94, w * rr, 0.5, 8),
              W,
              0,
              y + w * t,
              0,
              PI / 8,
              false,
            );
          y += w * 0.95;
          solid(cy(w * 0.15, w * 0.12, 0.8, 10), 0xe0b23c, 0, y + 0.4, 0);
          solid(sp(w * 0.09), 0xe0b23c, 0, y + 1.5, 0, 0, false);
          solid(cy(0.12, 0.12, 4.5, 5), 0x5a4a35, 0, y + 3.6, 0, 0, false);
          const fs = new T.Shape([
            new T.Vector2(0, 0),
            new T.Vector2(3.4, 0.9),
            new T.Vector2(0, 1.8),
          ]);
          solid(new T.ShapeGeometry(fs), 0xf08a1d, 0, y + 4, 0, 0, false);
          for (const [sx, sz] of [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ])
            solid(
              cone(w * 0.11, w * 0.28, 8),
              accent,
              sx * w * 0.38,
              2 + w * 0.65 + 0.8 + w * 0.14,
              sz * w * 0.38,
            );
          const pz = w / 2 + 3.2;
          for (const x of [-w * 0.42, -w * 0.17, w * 0.17, w * 0.42])
            solid(cy(0.4, 0.45, w * 0.4, 8), W, x, 2 + w * 0.2, pz);
          solid(bx(w + 1, 0.7, 4.4), accent, 0, 2 + w * 0.42, w / 2 + 2);
        }
        const grp = new T.Group();
        grp.add(new T.Mesh(b.geo(), holyMat), ...lines);
        grp.position.set(ox, 0, oz);
        grp.rotation.y = -o.a;
        scene.add(grp);
      }
      const holyMat = new T.MeshLambertMaterial({
        vertexColors: true,
        side: T.DoubleSide,
      });
      const inkMat = new T.LineBasicMaterial({
        color: 0x3a332a,
        transparent: true,
        opacity: 0.5,
      });
      D.w.forEach(holy);

      /* ---------- schools, shops and the coaching centre (front = +z) ---------- */
      function sign(text, w, h, bg, fg) {
        const c = document.createElement("canvas");
        c.width = 1024;
        c.height = Math.round((1024 * h) / w);
        const x = c.getContext("2d");
        const draw = () => {
          x.fillStyle = bg;
          x.fillRect(0, 0, c.width, c.height);
          x.strokeStyle = fg;
          x.lineWidth = 10;
          x.strokeRect(12, 12, c.width - 24, c.height - 24);
          x.fillStyle = fg;
          x.textAlign = "center";
          x.textBaseline = "middle";
          let f = c.height * 0.6;
          do {
            x.font = "700 " + f + 'px "Noto Sans Bengali",system-ui,sans-serif';
            f -= 2;
          } while (x.measureText(text).width > c.width * 0.92 && f > 12);
          x.fillText(text, c.width / 2, c.height / 2 + 4);
        };
        draw();
        const t = new T.CanvasTexture(c);
        t.anisotropy = 8;
        if (document.fonts)
          document.fonts.ready.then(() => {
            draw();
            t.needsUpdate = true;
          });
        return new T.Mesh(
          new T.PlaneGeometry(w, h),
          new T.MeshBasicMaterial({ map: t }),
        );
      }
      function mPerson() {
        const b = Bag();
        b.add(cy(0.34, 0.52, 1.5, 7), 0xffffff, 0, 1.9, 0)
          .add(sp(0.36, 8), 0xa8744f, 0, 3, 0)
          .add(sp(0.3, 6), 0x2a211c, 0, 3.18, -0.06);
        return b.geo();
      }
      function barberPoleTex() {
        const c = document.createElement("canvas");
        c.width = c.height = 128;
        const x = c.getContext("2d");
        x.fillStyle = "#ffffff";
        x.fillRect(0, 0, 128, 128);
        const cols = ["#dc2626", "#ffffff", "#1d4ed8", "#ffffff"];
        for (let i = -4; i < 8; i++) {
          x.fillStyle = cols[((i % 4) + 4) % 4];
          x.beginPath();
          x.moveTo(0, i * 32);
          x.lineTo(128, i * 32 + 64);
          x.lineTo(128, i * 32 + 96);
          x.lineTo(0, i * 32 + 32);
          x.closePath();
          x.fill();
        }
        const t = new T.CanvasTexture(c);
        t.wrapS = t.wrapT = T.RepeatWrapping;
        return t;
      }
      const barberTex = barberPoleTex();
      function patronMesh(sh, pa = 0x2e3340, sk = 0xb57c52, plate = false, cap = false) {
        const pb = Bag();
        pb.add(cy(0.34, 0.48, 1.52, 8), sh, 0, 1.95, 0)
          .add(sp(0.36, 8), sk, 0, 3.05, 0)
          .add(sp(0.31, 7), 0x221a15, 0, 3.22, -0.06);
        for (const s of [-1, 1]) {
          pb.add(bx(0.22, 1.28, 0.24), pa, s * 0.2, 0.64, 0);
          pb.add(
            bx(0.15, 1.05, 0.17),
            sh,
            s * 0.48,
            2.15,
            plate && s === 1 ? 0.22 : 0,
            0,
            plate && s === 1 ? -0.65 : 0,
            s * 0.1,
          );
        }
        if (cap) pb.add(cy(0.31, 0.35, 0.24, 8), 0xf8fafc, 0, 3.45, 0);
        if (plate) {
          pb.add(cy(0.32, 0.26, 0.08, 10), 0xf8fafc, 0.36, 1.95, 0.52)
            .add(sp(0.16, 6), 0x9a3412, 0.36, 2.04, 0.52);
        }
        return new T.Mesh(pb.geo(), holyMat);
      }
      const players = [],
        barrierArms = [],
        kababShops = [],
        barberPoles = [],
        tongStalls = [];
      function build(o) {
        const b = Bag(),
          grp = new T.Group(),
          W = o.w,
          H = o.d;
        const cs = Math.cos(-o.a),
          sn = Math.sin(-o.a),
          world = (lx, lz) => [
            o.c[0] + lx * cs + lz * sn,
            o.c[1] - lx * sn + lz * cs,
          ];
        /* windows on all four faces; they light up with the rest of the city */
        const windows = (w, d, floors, y0, step, gap) => {
          for (const [len, off, rot] of [
            [w, d / 2, 0],
            [d, w / 2, PI / 2],
            [w, d / 2, PI],
            [d, w / 2, -PI / 2],
          ]) {
            const n = Math.max(2, (len / gap) | 0),
              c = Math.cos(rot),
              q = Math.sin(rot);
            for (let f = 0; f < floors; f++)
              for (let k = 0; k < n; k++) {
                const t = ((k - (n - 1) / 2) * len) / n,
                  hw = (len / n) * 0.3,
                  P = (u) =>
                    world(u * c + (off + 0.12) * q, -u * q + (off + 0.12) * c),
                  [x0, z0] = P(t - hw),
                  [x1, z1] = P(t + hw),
                  y = y0 + f * step,
                  v = y + step * 0.55;
                (rnd() < 0.4 ? winA : winB).push(
                  x0,
                  y,
                  z0,
                  x1,
                  y,
                  z1,
                  x1,
                  v,
                  z1,
                  x0,
                  y,
                  z0,
                  x1,
                  v,
                  z1,
                  x0,
                  v,
                  z0,
                );
              }
          }
        };
        const tree = (x, z, s) => {
          b.add(cy(0.4 * s, 0.5 * s, 3 * s, 6), 0x7a5a3a, x, 1.5 * s, z).add(
            new T.IcosahedronGeometry(2.6 * s, 0),
            pick([0x6f9455, 0x86a862, 0x5d8350]),
            x,
            4.4 * s,
            z,
          );
        };
        const solid = (geo, c, x, y, z, ry = 0) => {
          b.add(geo, c, x, y, z, ry);
          const e = new T.LineSegments(new T.EdgesGeometry(geo, 28), inkMat);
          e.position.set(x, y, z);
          e.rotation.y = ry;
          grp.add(e);
        };
        const board = (text, w, h, x, y, z, bg, fg) => {
          const m = sign(text, w, h, bg, fg);
          m.position.set(x, y, z);
          grp.add(m);
        };
        const man = (x, z, c) => {
          b.add(cy(0.45, 0.65, 2, 7), c, x, 2, z)
            .add(sp(0.45, 8), 0xa8744f, x, 3.4, z)
            .add(bx(0.7, 1, 0.4), 0x2e3340, x, 0.5, z);
        };
        /* a wing with floor bands, windows and a verandah railing */
        const wing = (w, d, floors, x, z, wall, band, ry = 0) => {
          const h = floors * 3.6;
          solid(bx(w, h, d), wall, x, h / 2, z, ry);
          const cos = Math.cos(ry),
            sin = Math.sin(ry),
            at = (lx, lz) => [x + lx * cos + lz * sin, z - lx * sin + lz * cos];
          for (let f = 0; f < floors; f++) {
            const y = f * 3.6,
              [bx0, bz0] = at(0, d / 2 + 0.6);
            solid(bx(w, 0.35, 1.4), band, bx0, y + 3.6, bz0, ry);
            const [rx, rz] = at(0, d / 2 + 1.2);
            if (f) {
              b.add(bx(w, 0.15, 0.15), 0x6b5a48, rx, y + 1.2, rz, ry);
              for (let k = -w / 2; k <= w / 2; k += 2) {
                const [a, c] = at(k, d / 2 + 1.2);
                b.add(bx(0.14, 1.2, 0.14), 0x6b5a48, a, y + 0.6, c, ry);
              }
            }
            const n = Math.max(2, (w / 4.2) | 0);
            for (let k = 0; k < n; k++) {
              const [a, c] = at(((k - (n - 1) / 2) * w) / n, d / 2 + 0.08);
              b.add(bx((w / n) * 0.5, 1.9, 0.12), 0x33505c, a, y + 1.9, c, ry);
            }
          }
          solid(bx(w + 0.6, 0.8, d + 0.6), band, x, h + 0.4, z, ry);
          return h;
        };
        if (o.k === "tower") {
          const fl = o.f,
            h = fl * 3.1,
            [wall, band] =
              fl > 10
                ? pick([
                    [0xf7f1e4, 0xb4553c],
                    [0xf3ead9, 0x2f6f86],
                    [0xefe6da, 0x8a5a34],
                  ])
                : pick([
                    [0xf6dfc4, 0x9c4a35],
                    [0xe6ecdf, 0x4f7a56],
                  ]);
          solid(bx(W + 2, 1, H + 2), 0xb9ad98, 0, 0.5, 0);
          solid(bx(W, h, H), wall, 0, h / 2 + 1, 0);
          for (const s of [-1, 1]) {
            solid(
              bx(2.4, h + 1.5, H + 0.5),
              band,
              s * W * 0.27,
              (h + 1.5) / 2 + 1,
              0,
            );
          }
          for (let f = 1; f <= fl; f++)
            b.add(bx(W + 0.5, 0.28, H + 0.5), 0xd8cdb8, 0, 1 + f * 3.1, 0);
          solid(bx(W + 0.8, 1.2, H + 0.8), band, 0, h + 1.6, 0);
          solid(bx(W * 0.35, 3.4, H * 0.4), wall, 0, h + 3.9, 0);
          for (const x of [-W * 0.3, W * 0.3])
            b.add(cy(1.3, 1.3, 2.4, 10), 0x33383c, x, h + 3.4, 0);
          windows(W, H, fl, 2, 3.1, 4);
          b.add(arch(3, 3.6), 0x4a3324, 0, 1, H / 2 + 0.2);
        } else if (o.k === "university") {
          const h = 22;
          solid(bx(W, h, H), 0xe9e4da, 0, h / 2, 0);
          solid(bx(W * 0.5, h + 3, 2), 0x2d5f7a, 0, (h + 3) / 2, H / 2 + 0.6);
          for (let f = 0; f <= 6; f++)
            b.add(bx(W + 0.8, 0.5, H + 0.8), 0xa3372c, 0, f * 3.6 + 0.3, 0);
          windows(W, H, 6, 1.4, 3.6, 4.2);
          solid(bx(10, 0.6, 5), 0xa3372c, 0, 5, H / 2 + 3);
          for (const x of [-4.4, 4.4])
            b.add(cy(0.35, 0.35, 5, 8), 0xeeeeee, x, 2.5, H / 2 + 5);
          b.add(arch(5, 4.6), 0x23323c, 0, 0.1, H / 2 + 1.75);
          board(o.n, W - 2, 4, 0, h + 4.6, H / 2 + 1.8, "#0f3d5c", "#ffffff");
          board(
            "European University of Bangladesh",
            W - 8,
            2.2,
            0,
            h + 1.6,
            H / 2 + 1.8,
            "#ffffff",
            "#a3372c",
          );
          for (let i = 0; i < 14; i++)
            man(
              (rnd() - 0.5) * W * 0.7,
              H / 2 + 4 + rnd() * 4,
              pick([0xffffff, 0x2f6f9e, 0x333f55, 0xd96a8b]),
            );
        } else if (o.k === "mall") {
          const h = 18;
          solid(bx(W, h, H), 0xf2ece0, 0, h / 2, 0);
          for (let f = 0; f < 4; f++) {
            const y = f * 4.4 + 0.6;
            b.add(bx(W - 1.5, 3, 0.2), 0x4f8ea6, 0, y + 1.7, H / 2 + 0.05);
            for (let x = -W / 2 + 4; x < W / 2 - 2; x += 5)
              b.add(bx(0.3, 3, 0.3), 0xe8e2d4, x, y + 1.7, H / 2 + 0.2);
            b.add(bx(W + 1, 0.7, H + 1.4), 0xc2452f, 0, y + 3.7, 0);
          }
          const shops = ["#14713d", "#a3271f", "#1f3a7a", "#7a4f8e", "#b4621e"],
            names = ["কাপড়", "মোবাইল", "খাবার", "জুতা", "কসমেটিকস"],
            n = Math.min(5, (W / 9) | 0);
          for (let k = 0; k < n; k++)
            board(
              names[k],
              (W - 3) / n - 0.6,
              1.5,
              ((k - (n - 1) / 2) * (W - 3)) / n,
              4.3,
              H / 2 + 0.9,
              shops[k],
              "#ffffff",
            );
          solid(bx(W * 0.7, 4.4, 1), 0x3a2b52, 0, h + 2.6, H * 0.3);
          board(
            o.n,
            W * 0.7 - 0.6,
            3.8,
            0,
            h + 2.6,
            H * 0.3 + 0.6,
            "#3a2b52",
            "#ffe08a",
          );
          for (let i = 0; i < 16; i++)
            man(
              (rnd() - 0.5) * (W - 4),
              H / 2 + 1.6 + rnd() * 1.6,
              pick([0xffffff, 0xc0392b, 0x2f8f5b, 0xe0a02a]),
            );
        } else if (o.k === "gate") {
          const half = W / 2,
            stone = 0xf1e4cc,
            trim = 0x8a2f27;
          for (const s of [-1, 1]) {
            const x = s * (half + 1.6);
            solid(bx(4.4, 1.4, 5), trim, x, 0.7, 0);
            solid(bx(3.4, 13, 3.8), stone, x, 7.5, 0);
            solid(bx(4.4, 1, 4.8), trim, x, 14.5, 0);
            solid(onion(1.7), 0xd9a22e, x, 15, 0);
            solid(bx(7, 4.5, 1.2), 0xd8c3a0, s * (half + 6.5), 2.25, 0);
            b.add(sp(0.6, 8), 0xffe08a, x, 11, 2.2);
          }
          solid(bx(W + 3.4, 3.6, 3), trim, 0, 13, 0);
          solid(bx(W + 1, 1, 3.6), stone, 0, 15.3, 0);
          for (let a = 0; a <= 10; a++) {
            const t = (PI * a) / 10;
            b.add(
              bx(1.9, 0.9, 2.6),
              stone,
              -Math.cos(t) * half,
              8 + Math.sin(t) * 3,
              0,
              0,
              0,
              PI / 2 - t,
            );
          }
          board(o.n, W + 2, 2.9, 0, 13, 1.6, "#8a2f27", "#ffe9b0");
          const back = sign(o.n, W + 2, 2.9, "#8a2f27", "#ffe9b0");
          back.position.set(0, 13, -1.6);
          back.rotation.y = PI;
          grp.add(back);
          man(half - 1, 3, 0x2f4d7a);
          {
            solid(bx(3.2, 3.6, 3.2), 0xf6efe0, half + 4.2, 1.8, 5.2);
            solid(bx(4.2, 0.5, 4.2), 0xc0392b, half + 4.2, 3.85, 5.2);
            b.add(bx(1.6, 1.2, 0.1), 0x9fc3d0, half + 4.2, 2.3, 6.85);
            man(half + 2.6, 6.4, 0x2f4d7a);
            man(-half - 2, 6, 0x3b6ea5);
            b.add(bx(2, 0.2, 2), 0xe8c23c, -half - 0.6, 0.1, 6);
          }
        } else if (o.k === "field") {
          b.add(bx(W, 0.3, H), 0xd9b98a, 0, 0.2, 0).add(
            bx(W - 9, 0.35, H - 9),
            0x8fbb62,
            0,
            0.3,
            0,
          );
          b.add(bx(0.4, 0.05, H - 12), 0xffffff, 0, 0.52, 0).add(
            new T.TorusGeometry(5, 0.18, 4, 28),
            0xffffff,
            0,
            0.5,
            0,
            0,
            PI / 2,
          );
          for (const s of [-1, 1]) {
            const x = s * (W / 2 - 7);
            for (const z of [-4, 4])
              b.add(cy(0.2, 0.2, 3.2, 6), 0xffffff, x, 2, z);
            b.add(bx(0.25, 0.25, 8), 0xffffff, x, 3.6, 0);
          }
          for (let x = -W / 2 + 3; x <= W / 2 - 3; x += 9)
            for (const z of [-H / 2 - 1.5, H / 2 + 1.5]) {
              tree(x, z, 0.85);
              solid(bx(2.6, 0.5, 0.9), 0x8a5a34, x + 4.5, 0.9, z);
            }
          /* children playing and people walking the track */
          const add = (rx, rz, speed, phase, scale, col) => {
            const p = new T.Mesh(
              mPerson(),
              new T.MeshLambertMaterial({ color: col, vertexColors: true }),
            );
            const [x, z] = world(0, 0);
            p.scale.setScalar(scale);
            scene.add(p);
            players.push({ p, x, z, a: -o.a, rx, rz, speed, phase, scale });
          };
          for (let i = 0; i < 14; i++)
            add(
              W / 2 - 2.4,
              H / 2 - 2.4,
              0.07 + rnd() * 0.03,
              (i * PI * 2) / 14,
              1,
              pick([0xffffff, 0xff8888, 0x88aaff, 0xffd070]),
            );
          for (let i = 0; i < 10; i++)
            add(
              3 + rnd() * (W / 2 - 11),
              3 + rnd() * (H / 2 - 9),
              (rnd() < 0.5 ? -1 : 1) * (0.35 + rnd() * 0.4),
              rnd() * 7,
              0.75,
              pick([0xff7777, 0x77a0ff]),
            );
          const ball = new T.Mesh(
            sp(0.7, 10),
            new T.MeshLambertMaterial({ color: 0xffffff }),
          );
          scene.add(ball);
          players.push({
            p: ball,
            x: o.c[0],
            z: o.c[1],
            a: -o.a,
            rx: W * 0.22,
            rz: H * 0.18,
            speed: 0.9,
            phase: 0,
            scale: 1,
            ball: true,
          });
        } else if (o.k === "college" || o.k === "primary") {
          const big = o.k === "college",
            wall = big ? 0xfbe9c8 : 0xfdf3d6,
            band = big ? 0xb4503c : 0x2f7f9e,
            floors = big ? 4 : 2;
          b.add(bx(W, 0.3, H), big ? 0x9dbb6e : 0xcdb88c, 0, 0.15, 0);
          const d = big ? 8 : 6.5,
            back = -H / 2 + d / 2 + 0.5,
            h = wing(W - 3, d, floors, 0, back, wall, band);
          if (big)
            for (const s of [-1, 1])
              wing(
                H - d - 9,
                6,
                3,
                s * (W / 2 - 3.6),
                back + d / 2 + (H - d - 9) / 2,
                wall,
                band,
                (-s * PI) / 2,
              );
          solid(bx(6, h + 3, 3), wall, 0, (h + 3) / 2, back + d / 2 + 0.6);
          solid(cone(5, 3, 4), band, 0, h + 4.6, back + d / 2 + 0.6, PI / 4);
          b.add(arch(3.2, 5), 0x5a3b25, 0, 0.2, back + d / 2 + 2.2);
          board(
            o.n,
            Math.min(W - 6, big ? 30 : 26),
            big ? 3.6 : 3,
            0,
            h + (big ? 8.5 : 4.2) + 1,
            back + d / 2 + 2.3,
            "#14532d",
            "#ffffff",
          );
          for (const s of [-1, 1])
            b.add(
              cy(0.2, 0.2, 5, 6),
              0x555555,
              s * (big ? 13 : 11),
              h + 3,
              back + d / 2 + 2.2,
            );
          /* boundary wall, gate, flag and students */
          for (const s of [-1, 1]) {
            solid(bx(0.5, 2, H), band, s * (W / 2 - 0.25), 1, 0);
            solid(
              bx(W / 2 - 4, 2, 0.5),
              band,
              s * (W / 4 + 2),
              1,
              H / 2 - 0.25,
            );
            solid(bx(1, 3.4, 1), wall, s * 3.8, 1.7, H / 2 - 0.25);
          }
          solid(bx(W, 2, 0.5), band, 0, 1, -H / 2 + 0.25);
          board(
            big ? "প্রবেশ পথ" : "স্কুল গেট",
            7.6,
            1.5,
            0,
            4,
            H / 2,
            "#7a2e20",
            "#ffffff",
          );
          b.add(cy(0.18, 0.22, 12, 8), 0xdddddd, -W / 4, 6, H / 2 - 7)
            .add(bx(4.8, 2.9, 0.1), 0x006a4e, -W / 4 + 2.5, 10.4, H / 2 - 7)
            .add(
              cy(0.9, 0.9, 0.16, 20),
              0xf42a41,
              -W / 4 + 2.3,
              10.4,
              H / 2 - 7,
              0,
              PI / 2,
            );
          for (let i = 0; i < (big ? 26 : 14); i++)
            man(
              (rnd() - 0.5) * (W - 18),
              H / 2 - 3 - rnd() * (H - d - 12),
              pick([0xffffff, 0xffffff, 0x2f6f9e]),
            );
        } else if (o.k === "butcher") {
          solid(bx(W, 6, H * 0.6), 0xf0dcc0, 0, 3, -H * 0.2);
          b.add(bx(W - 2, 3.8, 0.2), 0x3a2a22, 0, 2.2, H * 0.1 + 0.05);
          solid(bx(W + 1, 0.5, H * 0.5), 0xb23a2f, 0, 5, H * 0.28);
          for (const s of [-1, 1])
            b.add(cy(0.2, 0.2, 5, 6), 0x6b4b2e, (s * W) / 2, 2.5, H * 0.46);
          solid(bx(W - 2.4, 1.6, 1.8), 0xd9d2c4, 0, 0.8, H * 0.3);
          solid(cy(0.8, 0.9, 1.3, 10), 0x8a5a34, W * 0.28, 2.2, H * 0.3);
          b.add(bx(1.2, 0.12, 0.5), 0x9aa0a4, W * 0.28, 3, H * 0.3);
          b.add(bx(W - 2, 0.15, 0.15), 0x555555, 0, 4.5, H * 0.36);
          for (let i = 0; i < 5; i++) {
            const x = (i - 2) * 1.5;
            b.add(bx(0.08, 0.7, 0.08), 0x555555, x, 4.1, H * 0.36)
              .add(cy(0.28, 0.45, 1.7, 7), 0xa8332e, x, 2.9, H * 0.36)
              .add(cy(0.15, 0.15, 0.5, 6), 0xf1e3d0, x, 1.9, H * 0.36);
          }
          man(-W * 0.15, H * 0.12 + 0.4, 0xe8e2d0);
          man(-W * 0.1, H / 2 + 0.3, 0x2f8f5b);
          board(o.n, W, 2.3, 0, 7.2, H * 0.12, "#a3271f", "#fff7e0");
        } else if (o.k === "pharmacy") {
          solid(bx(W, 8, H * 0.75), 0xeef4ee, 0, 4, -H * 0.1);
          b.add(bx(W - 2, 3.8, 0.2), 0x9fc3d0, 0, 2.1, H * 0.275 + 0.05);
          for (let y = 1.2; y < 4; y += 1.1) {
            b.add(bx(W - 2.6, 0.12, 0.3), 0x6b4b2e, 0, y, H * 0.275 + 0.2);
            for (let x = -W / 2 + 2; x < W / 2 - 1.6; x += 0.9)
              b.add(
                bx(0.5, 0.6, 0.2),
                pick([0xd9622b, 0x2f6f9e, 0xffffff, 0x2f8f5b]),
                x,
                y + 0.4,
                H * 0.275 + 0.2,
              );
          }
          solid(bx(W - 2.4, 1.3, 1.3), 0xd8cdb4, 0, 0.65, H * 0.42);
          solid(bx(W + 0.6, 0.4, 2), 0x1f8a4c, 0, 4.4, H * 0.34);
          board(
            o.n,
            W - 0.6,
            2.2,
            0,
            5.8,
            H * 0.275 + 0.15,
            "#14713d",
            "#ffffff",
          );
          for (const [w, h] of [
            [2.6, 0.8],
            [0.8, 2.6],
          ])
            b.add(bx(w, h, 0.5), 0x1fae5a, 0, 10.2, H * 0.2);
          man(1.5, H * 0.5 + 0.4, 0x7a4f8e);
        } else if (o.k === "kabab") {
          /* ---------- বাগবাড়ি কাবাব (opens at 7 PM with a lively crowd) ---------- */
          solid(bx(W, 6.4, H * 0.58), 0xf5dfc4, 0, 3.2, -H * 0.18);
          solid(bx(W + 0.5, 0.7, H * 0.64), 0x7f1d1d, 0, 6.55, -H * 0.18);
          b.add(bx(W + 0.7, 0.24, H * 0.66), 0xd99b26, 0, 6.95, -H * 0.18);
          b.add(bx(W - 1.4, 4.2, 0.25), 0x2b1710, 0, 2.2, H * 0.11);
          /* striped awning canopy */
          const stripes = 7,
            sw = (W + 0.8) / stripes;
          for (let i = 0; i < stripes; i++) {
            b.add(
              bx(sw + 0.04, 0.22, H * 0.38),
              i % 2 === 0 ? 0x991b1b : 0xf59e0b,
              (i - (stripes - 1) / 2) * sw,
              4.85,
              H * 0.27,
              0,
              0.14,
            );
          }
          for (const s of [-1, 1])
            b.add(cy(0.16, 0.18, 4.7, 6), 0x4a3525, s * (W * 0.47), 2.35, H * 0.43);
          /* brick kabab charcoal grill & clay tandoor */
          solid(bx(4.4, 1.35, 1.35), 0x9a3412, -1.5, 0.68, H * 0.26);
          b.add(bx(4.5, 0.14, 1.45), 0x475569, -1.5, 1.4, H * 0.26);
          solid(cy(0.82, 1.02, 1.5, 12), 0xb45309, 2.6, 0.75, H * 0.26);
          b.add(cy(0.55, 0.55, 0.16, 10), 0x1c1917, 2.6, 1.52, H * 0.26);
          /* standing street-food tables out front */
          for (const tx of [-3.5, 3.4]) {
            b.add(cy(0.1, 0.14, 1.9, 6), 0x334155, tx, 0.95, H * 0.57)
              .add(cy(0.72, 0.72, 0.12, 12), 0xd97706, tx, 1.92, H * 0.57);
          }
          board(o.n, W + 0.2, 2.3, 0, 8.2, H * 0.12, "#7f1d1d", "#fde68a");
          board(
            "শিক কাবাব · চাপ · গরম নান (সন্ধ্যা ৭টা থেকে)",
            W - 0.6,
            1.1,
            0,
            5.45,
            H * 0.36,
            "#f59e0b",
            "#271008",
          );

          /* dynamic open state (7 PM+) */
          const openGrp = new T.Group();
          const emberMat = new T.MeshBasicMaterial({ color: 0xff4500 });
          const embers = new T.Mesh(bx(3.9, 0.14, 0.95), emberMat);
          embers.position.set(-1.5, 1.48, H * 0.26);
          const tandoorGlow = new T.Mesh(cy(0.46, 0.46, 0.18, 10), emberMat);
          tandoorGlow.position.set(2.6, 1.54, H * 0.26);
          const backGlow = new T.Mesh(
            bx(W - 1.8, 3.8, 0.12),
            new T.MeshBasicMaterial({ color: 0xffb347 }),
          );
          backGlow.position.set(0, 2.2, H * 0.12);
          openGrp.add(embers, tandoorGlow, backGlow);

          /* skewers with kababs + naan stack + glowing bulbs */
          const foodBag = Bag();
          for (let i = 0; i < 8; i++) {
            const sx = -3.1 + i * 0.46;
            foodBag.add(bx(0.06, 0.06, 1.25), 0xcbd5e1, sx, 1.62, H * 0.26);
            for (let k = -1; k <= 1; k++)
              foodBag.add(sp(0.16, 6), 0x6b210b, sx, 1.63, H * 0.26 + k * 0.3);
          }
          for (let k = 0; k < 5; k++)
            foodBag.add(cy(0.38, 0.4, 0.08, 9), 0xfbbf24, 3.45, 1.52 + k * 0.09, H * 0.26);
          openGrp.add(new T.Mesh(foodBag.geo(), holyMat));

          const bulbMat = new T.MeshBasicMaterial({ color: 0xffe082 });
          for (const bx0 of [-3.2, 0, 3.2]) {
            const bulb = new T.Mesh(sp(0.24, 8), bulbMat);
            bulb.position.set(bx0, 4.45, H * 0.38);
            openGrp.add(bulb);
          }

          /* 2 kabab chefs behind grill & tandoor */
          const chef1 = patronMesh(0x991b1b, 0xf8fafc, 0xa8744f, false, true);
          chef1.position.set(-1.5, 0, H * 0.15);
          const chef2 = patronMesh(0xd97706, 0x334155, 0xc58a5f, false, true);
          chef2.position.set(2.4, 0, H * 0.14);
          openGrp.add(chef1, chef2);

          /* bustling crowd of 18 customers around counter & tables */
          const crowdCols = [
            0x1d4ed8, 0xf8fafc, 0x047857, 0xb91c1c, 0x7c3aed, 0xd97706,
            0x0f766e, 0xe11d48, 0x334155, 0xfef08a,
          ];
          const spots = [
            [-4.3, H * 0.48, 0.5, true],
            [-3.5, H * 0.71, 3.0, true],
            [-2.6, H * 0.56, -1.2, true],
            [-1.9, H * 0.44, 3.1, false],
            [-0.9, H * 0.46, 2.9, false],
            [0.0, H * 0.45, 3.14, false],
            [0.9, H * 0.48, -2.8, true],
            [1.8, H * 0.44, 3.0, false],
            [2.6, H * 0.46, -3.0, false],
            [4.2, H * 0.52, -0.8, true],
            [3.4, H * 0.72, 3.1, true],
            [2.5, H * 0.62, 1.2, true],
            [-1.4, H * 0.64, 2.7, true],
            [-0.3, H * 0.66, -2.6, true],
            [0.8, H * 0.67, 2.5, false],
            [-2.8, H * 0.39, 2.6, false],
            [1.3, H * 0.58, -2.1, true],
            [-4.0, H * 0.64, 1.9, false],
          ];
          const crowd = spots.map(([cx, cz, ry, hasPlate], idx) => {
            const pm = patronMesh(
              crowdCols[idx % crowdCols.length],
              pick([0x1e293b, 0x334155, 0x422006]),
              pick([0xa8744f, 0xc58a5f, 0x8d5a3b]),
              hasPlate,
              idx % 5 === 0,
            );
            pm.position.set(cx, 0, cz);
            pm.rotation.y = ry;
            openGrp.add(pm);
            return { m: pm, baseY: 0, ry, ph: idx * 0.9 };
          });

          /* grill smoke puffs */
          const smokeMat = new T.MeshLambertMaterial({
            color: 0xf5efe6,
            transparent: true,
            opacity: 0.42,
          });
          const smoke = [];
          for (let i = 0; i < 8; i++) {
            const sm = new T.Mesh(sp(0.36 + (i % 3) * 0.12, 7), smokeMat);
            const ox = i < 6 ? -2.7 + i * 0.48 : 2.6;
            sm.position.set(ox, 1.8 + (i % 4) * 0.7, H * 0.26);
            openGrp.add(sm);
            smoke.push({ m: sm, ox, oz: H * 0.26, ph: i * 0.8 });
          }
          grp.add(openGrp);

          /* closed rolling shutter state (before 7 PM) */
          const closedGrp = new T.Group();
          const shBag = Bag();
          shBag.add(bx(W - 1.3, 4.1, 0.28), 0x94a3b8, 0, 2.15, H * 0.13);
          for (let y = 0.45; y < 4.1; y += 0.42)
            shBag.add(bx(W - 1.25, 0.07, 0.32), 0x64748b, 0, y, H * 0.13);
          closedGrp.add(new T.Mesh(shBag.geo(), holyMat));
          const closedSign = sign(
            "বন্ধ · সন্ধ্যা ৭টায় খুলবে",
            4.8,
            0.95,
            "#334155",
            "#f8fafc",
          );
          closedSign.position.set(0, 2.4, H * 0.16);
          closedGrp.add(closedSign);
          grp.add(closedGrp);

          kababShops.push({ openGrp, closedGrp, emberMat, crowd, smoke, chef1 });
        } else if (o.k === "saloon") {
          /* ---------- Decent Hair Saloon ---------- */
          solid(bx(W, 6.8, H * 0.66), 0xf0f7fb, 0, 3.4, -H * 0.14);
          solid(bx(W + 0.5, 0.75, H * 0.72), 0x0f2942, 0, 6.95, -H * 0.14);
          b.add(bx(W + 0.7, 0.24, H * 0.74), 0x0ea5e9, 0, 7.42, -H * 0.14);
          solid(bx(W + 0.4, 0.35, 1.8), 0x0284c7, 0, 4.65, H * 0.27);
          /* tiled front step */
          solid(bx(W - 0.6, 0.26, 1.5), 0xcbd5e1, 0, 0.13, H * 0.26);
          /* interior backdrop + bright mirrors + barber chairs visible from front */
          b.add(bx(W - 1.4, 4.1, 0.18), 0xdbeafe, 0, 2.25, H * 0.12);
          for (const mx of [-2.2, 1.2]) {
            /* framed saloon mirror */
            b.add(bx(1.8, 2.2, 0.12), 0x1e293b, mx, 2.75, H * 0.14)
              .add(bx(1.56, 1.96, 0.15), 0xe0f2fe, mx, 2.75, H * 0.15)
              .add(bx(1.9, 0.16, 0.45), 0x475569, mx, 1.55, H * 0.2);
            /* red barber chair + seated customer + barber */
            b.add(cy(0.35, 0.42, 0.55, 8), 0x94a3b8, mx, 0.55, H * 0.23)
              .add(bx(0.95, 0.22, 0.9), 0xdc2626, mx, 0.95, H * 0.23)
              .add(bx(0.92, 1.1, 0.18), 0xdc2626, mx, 1.55, H * 0.19)
              .add(cy(0.42, 0.55, 1.15, 7), 0x38bdf8, mx, 1.65, H * 0.25)
              .add(sp(0.33, 8), 0xb57c52, mx, 2.52, H * 0.25)
              .add(sp(0.29, 7), 0x1c1917, mx, 2.68, H * 0.22);
            man(mx + 0.55, H * 0.21, 0xffffff);
          }
          /* glass storefront frames & open doorway on left */
          b.add(bx(0.2, 4.2, 0.24), 0x0f2942, -W / 2 + 0.7, 2.25, H * 0.2)
            .add(bx(0.2, 4.2, 0.24), 0x0f2942, -1.0, 2.25, H * 0.2)
            .add(bx(0.2, 4.2, 0.24), 0x0f2942, W / 2 - 0.7, 2.25, H * 0.2)
            .add(bx(W - 1.4, 0.22, 0.26), 0x0f2942, 0, 4.3, H * 0.2);
          /* waiting bench & customer outside */
          solid(bx(2.4, 0.45, 0.75), 0x334155, 2.4, 0.48, H * 0.36);
          man(-2.9, H * 0.36, 0x0284c7);

          /* classic rotating red-white-blue barber pole */
          b.add(cy(0.3, 0.3, 0.22, 12), 0xe2e8f0, W / 2 - 0.35, 3.98, H * 0.27)
            .add(cy(0.3, 0.3, 0.22, 12), 0xe2e8f0, W / 2 - 0.35, 2.32, H * 0.27)
            .add(sp(0.24, 10), 0xf8fafc, W / 2 - 0.35, 4.18, H * 0.27);
          const pole = new T.Mesh(
            cy(0.24, 0.24, 1.46, 16),
            new T.MeshBasicMaterial({ map: barberTex }),
          );
          pole.position.set(W / 2 - 0.35, 3.15, H * 0.27);
          grp.add(pole);
          barberPoles.push(pole);

          board(o.n, W + 0.2, 2.2, 0, 8.3, H * 0.18, "#0f2942", "#ffffff");
          board(
            "হেয়ার কাট ও জেন্টস পার্লার",
            W - 0.8,
            1.1,
            0,
            5.35,
            H * 0.3,
            "#0284c7",
            "#f0f9ff",
          );
        } else if (o.k === "tong") {
          /* ---------- সাইদুল বিটিশ (চায়ের টং) ---------- */
          /* brick/earth plinth & rustic timber stall */
          solid(bx(W - 0.8, 0.32, H * 0.56), 0x9c8265, 0, 0.16, -H * 0.12);
          solid(bx(W - 1.2, 3.6, 0.25), 0x6b4423, 0, 1.96, -H * 0.36);
          for (const s of [-1, 1]) {
            solid(bx(0.24, 3.6, H * 0.48), 0x7c5333, s * (W / 2 - 0.7), 1.96, -H * 0.14);
            /* bamboo front & back posts */
            b.add(cy(0.13, 0.15, 4.3, 6), 0xa17c4b, s * (W / 2 - 0.45), 2.15, H * 0.22)
              .add(cy(0.12, 0.14, 4.5, 6), 0xa17c4b, s * (W / 2 - 0.35), 2.1, H * 0.48);
          }
          /* wooden tea counter with aluminum top */
          solid(bx(W - 1.2, 1.35, 1.2), 0x85522c, 0, 0.98, H * 0.12);
          b.add(bx(W - 1.1, 0.1, 1.3), 0xcbd5e1, 0, 1.7, H * 0.12);
          /* pitched corrugated tin roof + blue tarpaulin front shade */
          solid(bx(W + 0.4, 0.16, H * 0.68), 0x7b8794, 0, 4.15, -H * 0.08, 0);
          for (let x = -W / 2; x <= W / 2; x += 0.65)
            b.add(bx(0.1, 0.08, H * 0.69), 0x52606d, x, 4.26, -H * 0.08);
          b.add(bx(W + 0.3, 0.1, H * 0.32), 0x1d4ed8, 0, 3.98, H * 0.35, 0, 0.18);

          /* stove, gleaming tea kettle, biscuit jars, condensed milk & hanging packets */
          b.add(cy(0.45, 0.52, 0.45, 10), 0x7c2d12, -1.6, 1.95, H * 0.12)
            .add(cy(0.38, 0.46, 0.62, 12), 0xd4d4d8, -1.6, 2.45, H * 0.12)
            .add(dome(0.36), 0xa1a1aa, -1.6, 2.76, H * 0.12)
            .add(cy(0.07, 0.11, 0.5, 6), 0xd4d4d8, -1.18, 2.55, H * 0.12, 0, 0, -0.8);
          const stoveFlame = new T.Mesh(
            cy(0.34, 0.34, 0.12, 8),
            new T.MeshBasicMaterial({ color: 0xff5722 }),
          );
          stoveFlame.position.set(-1.6, 2.16, H * 0.12);
          grp.add(stoveFlame);

          /* glass biscuit boyams & milk tins */
          for (let i = 0; i < 4; i++) {
            const jx = -0.3 + i * 0.68;
            b.add(cy(0.22, 0.22, 0.52, 8), 0xfde68a, jx, 2.0, H * 0.14)
              .add(cy(0.17, 0.17, 0.1, 8), 0xdc2626, jx, 2.3, H * 0.14);
          }
          /* colourful hanging chips/biscuit packets */
          const pktCols = [0xef4444, 0xf59e0b, 0x22c55e, 0x3b82f6, 0xa855f7];
          for (const [px, col] of [
            [-2.5, pktCols[0]],
            [-2.1, pktCols[1]],
            [2.1, pktCols[2]],
            [2.5, pktCols[3]],
          ]) {
            for (let k = 0; k < 4; k++)
              b.add(bx(0.34, 0.38, 0.08), pktCols[(k + (px > 0 ? 2 : 0)) % 5], px, 3.55 - k * 0.42, H * 0.21);
          }
          /* warm hanging tong light bulb */
          const tongBulb = new T.Mesh(
            sp(0.22, 8),
            new T.MeshBasicMaterial({ color: 0xffd57e }),
          );
          tongBulb.position.set(0, 3.78, H * 0.24);
          grp.add(tongBulb);

          /* Saidul Mama behind counter + two side wooden adda benches + regular tea drinkers */
          man(-0.8, -H * 0.05, 0xfef3c7);
          for (const s of [-1, 1]) {
            solid(bx(1.85, 0.42, 0.62), 0x7c5333, s * (W * 0.33), 0.42, H * 0.35);
          }
          man(-W * 0.36, H * 0.36, 0x0f766e);
          man(W * 0.35, H * 0.36, 0x9333ea);

          /* kettle steam puffs */
          const steamMat = new T.MeshLambertMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.45,
          });
          const steam = [];
          for (let i = 0; i < 5; i++) {
            const sm = new T.Mesh(sp(0.18 + i * 0.04, 6), steamMat);
            sm.position.set(-1.1, 2.8 + i * 0.35, H * 0.12);
            grp.add(sm);
            steam.push({ m: sm, ox: -1.1, oz: H * 0.12, ph: i * 1.1 });
          }
          tongStalls.push({ steam, stoveFlame });

          board(o.n, W - 0.4, 1.9, 0, 5.85, H * 0.16, "#143d2b", "#fde68a");
          board(
            "চায়ের দোকান · স্পেশাল চা ও আড্ডা",
            W - 0.8,
            0.95,
            0,
            4.55,
            H * 0.22,
            "#92400e",
            "#fffbeb",
          );
        } else if (o.k === "coaching") {
          const h = wing(W, H * 0.72, 3, 0, -H * 0.12, 0xe7ecf6, 0x37508f);
          board(o.n, W - 0.5, 2.6, 0, h + 2.6, H * 0.2, "#1f3a7a", "#ffffff");
          board(
            "কোচিং সেন্টার · ভর্তি চলছে",
            W - 2,
            1.4,
            0,
            3.6,
            H * 0.24 + 1.5,
            "#f2c230",
            "#1f2d5a",
          );
          b.add(arch(2.4, 3), 0x2a2f45, 0, 0.1, H * 0.24 + 0.1);
          for (let i = 0; i < 7; i++)
            man(
              (rnd() - 0.5) * W,
              H * 0.4 + rnd() * 2.5,
              pick([0xffffff, 0x2f6f9e, 0xd96a8b]),
            );
        }
        grp.add(new T.Mesh(b.geo(), holyMat));
        grp.position.set(o.c[0], 0, o.c[1]);
        grp.rotation.y = -o.a;
        scene.add(grp);
      }
      D.sites.forEach(build);
