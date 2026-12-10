      /* ---------- people: men, women, children, groups ---------- */
      const SK = [0xa8744f, 0xc58a5f, 0x8d5a3b, 0xd8a07a],
        HR = [0x2a211c, 0x1c1816, 0x3b2a20],
        CL = [
          0xd9467a, 0x2f8f8a, 0x7a4f8e, 0xe0902a, 0x3b6ea5, 0xc0392b, 0x2f8f5b,
          0xe8c23c, 0xf0ead8, 0x8a3b5c,
        ],
        ML = [
          0xe8e2d0, 0x2f6f9e, 0x2f8f5b, 0xc9a45a, 0x7a4f8e, 0x333f55, 0x8a3b2b,
          0xf0ead8,
        ],
        PN = [0x333f55, 0x2e3340, 0x4a3a2c, 0x1f3a5c, 0x5a5048];
      function PL(B, ox, oz, k, ry) {
        const c = Math.cos(ry),
          s = Math.sin(ry);
        return (g, col, x = 0, y = 0, z = 0, gy = 0, rx = 0, rz = 0) => {
          g.scale(k, k, k);
          B.add(
            g,
            col,
            ox + (x * c + z * s) * k,
            y * k,
            oz + (-x * s + z * c) * k,
            ry + gy,
            rx,
            rz,
          );
        };
      }
      const armsOf = (a, c) => {
        for (const s of [-1, 1])
          a(bx(0.15, 1.1, 0.17), c, s * 0.5, 2.15, 0, 0, 0, s * 0.12);
      };
      function manP(B, ox, oz, k, ry, o, legs) {
        const a = PL(B, ox, oz, k, ry);
        a(cy(0.34, 0.48, 1.55, 7), o.sh, 0, 1.95, 0);
        a(sp(0.36, 8), o.sk, 0, 3.05, 0);
        a(sp(0.31, 6), o.hr, 0, 3.22, -0.06);
        armsOf(a, o.sh);
        if (o.pj) a(cy(0.46, 0.56, 1.1, 7), o.sh, 0, 1.3, 0);
        if (o.lg) a(cy(0.5, 0.58, 1.2, 8), o.lg, 0, 0.75, 0);
        if (o.cap) a(cy(0.3, 0.34, 0.22, 8), 0xf4f0e6, 0, 3.45, 0);
        if (o.bag) a(bx(0.55, 0.85, 0.32), o.bag, 0, 2.2, -0.5);
        if (legs)
          for (const s of [-1, 1])
            a(bx(0.22, 1.3, 0.24), o.pa, s * 0.2, 0.65, 0);
      }
      function womP(B, ox, oz, k, ry, o, legs) {
        const a = PL(B, ox, oz, k, ry);
        a(cy(0.3, 0.46, 1.3, 7), o.sh, 0, 2.1, 0);
        a(cy(0.46, 0.74, 1.7, 9), o.bt, 0, 1.05, 0);
        armsOf(a, o.sh);
        if (o.hj) {
          a(sp(0.42, 8), o.hj, 0, 3.05, 0);
          a(sp(0.24, 6), o.sk, 0, 3.02, 0.24);
        } else {
          a(sp(0.36, 8), o.sk, 0, 3.05, 0);
          a(sp(0.34, 8), o.hr, 0, 3.2, -0.1);
          a(cy(0.11, 0.07, 1.2, 5), o.hr, 0, 2.55, -0.4, 0, 0.35);
        }
        if (o.dp) {
          a(bx(1.1, 0.13, 0.6), o.dp, 0, 2.75, 0);
          a(bx(0.3, 1.4, 0.1), o.dp, 0.3, 2.1, 0.3);
        }
        if (o.bag) a(bx(0.5, 0.45, 0.25), o.bag, 0.55, 1.7, 0);
        if (legs)
          for (const s of [-1, 1])
            a(bx(0.2, 0.6, 0.22), 0x3a2f2a, s * 0.2, 0.3, 0);
      }
      const rm = () => ({
        sh: p2(ML),
        pa: p2(PN),
        sk: p2(SK),
        hr: p2(HR),
        pj: r2() < 0.25,
        lg: r2() < 0.15 ? p2(CL) : 0,
        cap: r2() < 0.25,
        bag: r2() < 0.2 ? p2(CL) : 0,
      });
      const rw = () => {
        const c = p2(CL),
          h = r2() < 0.25;
        return {
          sh: c,
          bt: r2() < 0.5 ? c : p2(CL),
          sk: p2(SK),
          hr: p2(HR),
          hj: h ? p2([0x2e3340, 0xf0ead8, 0x7a4f8e, 0x2f8f8a]) : 0,
          dp: !h && r2() < 0.6 ? p2(CL) : 0,
          bag: r2() < 0.35 ? p2(CL) : 0,
        };
      };
      const rk = (g) =>
        g
          ? {
              sh: 0xffffff,
              bt: 0x1f3a5c,
              sk: p2(SK),
              hr: p2(HR),
              dp: 0xffffff,
              bag: p2(CL),
            }
          : { sh: 0xffffff, pa: 0x1f3a5c, sk: p2(SK), hr: p2(HR), bag: p2(CL) };
      const kid = (B, x, k) =>
        r2() < 0.5
          ? manP(B, x, 0.1, k, 0, rk(0), 1)
          : womP(B, x, 0.1, k, 0, rk(1), 1);
      const KB = {
        m: (L) => {
          const B = Bag();
          manP(B, 0, 0, 1, 0, rm(), L);
          return B;
        },
        w: (L) => {
          const B = Bag();
          womP(B, 0, 0, 1, 0, rw(), L);
          return B;
        },
        kb: (L) => {
          const B = Bag();
          manP(B, 0, 0, 1, 0, rk(0), L);
          return B;
        },
        kg: (L) => {
          const B = Bag();
          womP(B, 0, 0, 1, 0, rk(1), L);
          return B;
        },
        fam: () => {
          const B = Bag();
          manP(B, -1.1, 0, 1, 0, rm(), 1);
          womP(B, 1.1, 0, 1, 0, rw(), 1);
          kid(B, 0, 0.6);
          return B;
        },
        fw: () => {
          const B = Bag();
          womP(B, -0.95, 0, 1, 0, rw(), 1);
          womP(B, 0.95, 0, 1, 0, rw(), 1);
          return B;
        },
        fm: () => {
          const B = Bag();
          manP(B, -0.95, 0, 1, 0, rm(), 1);
          manP(B, 0.95, 0, 1, 0, rm(), 1);
          return B;
        },
        sg: () => {
          const B = Bag();
          for (const x of [-1.1, 0, 1.1]) womP(B, x, 0, 0.72, 0, rk(1), 1);
          return B;
        },
        cp: () => {
          const B = Bag();
          manP(B, -0.95, 0, 1, 0, rm(), 1);
          womP(B, 0.95, 0, 1, 0, rw(), 1);
          return B;
        },
        mk: () => {
          const B = Bag();
          womP(B, -0.75, 0, 1, 0, rw(), 1);
          kid(B, 0.85, 0.6);
          return B;
        },
      };
      function crowd(n, net, off) {
        const S = [
          ["m", 0.2, 0],
          ["w", 0.2, 0],
          ["kb", 0.04, 0],
          ["kg", 0.04, 0],
          ["fam", 0.09, 1],
          ["fw", 0.09, 1],
          ["fm", 0.07, 1],
          ["sg", 0.07, 1],
          ["cp", 0.1, 1],
          ["mk", 0.1, 1],
        ];
        for (const [kd, wt, gr] of S)
          for (let v = 0; v < 2; v++) {
            const c = Math.max(2, Math.round((n * wt) / 2)),
              b4 = agents.length,
              m = fleet(
                KB[kd](gr).geo(),
                c,
                net,
                gr ? 2.4 : kd[0] === "k" ? 2.6 : 3,
                off,
                true,
                /^k[bg]$/.test(kd) ? 0.62 : 1,
                0.15,
              );
            if (m && gr) for (const a of agents.slice(b4)) a.nolegs = true;
          }
      }
      /* ---------- trees ---------- */
      const clearOf = (x, z, m) =>
        !wet(x, z) &&
        !ecoNo(x, z) &&
        D.sites.every((o) => Math.hypot(o.c[0] - x, o.c[1] - z) > o.w * 0.75) &&
        D.w.every((o) => Math.hypot(o.c[0] - x, o.c[1] - z) > o.s + 4) &&
        D.r.every((r) => {
          const p = r.p;
          for (let i = 0; i < p.length - 2; i += 2) {
            const ax = p[i],
              az = p[i + 1],
              dx = p[i + 2] - ax,
              dz = p[i + 3] - az,
              t = Math.max(
                0,
                Math.min(
                  1,
                  ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1),
                ),
              );
            if (Math.hypot(ax + dx * t - x, az + dz * t - z) < r.w / 2 + m)
              return false;
          }
          return true;
        });
      for (const p of D.parks.map(pairs)) {
        const xs = p.map((q) => q[0]),
          zs = p.map((q) => q[1]),
          a = Math.min(...xs),
          c = Math.min(...zs);
        for (let i = 0; i < 260; i++) {
          const x = a + rnd() * (Math.max(...xs) - a),
            z = c + rnd() * (Math.max(...zs) - c);
          if (inside(x, z, p)) trees.push([x, z, 0.8 + rnd() * 0.6]);
        }
      }
      for (let i = 0; i < 3200; i++) {
        const x = -1500 + rnd() * 3000,
          z = -1000 + rnd() * 2000,
          edgeOut = x < -840 || x > 845 || z < -455 || z > 455;
        if (edgeOut || (!inFocus(x, z) && rnd() < 0.08) || rnd() < 0.005)
          trees.push([x, z, edgeOut ? 1.3 + rnd() : 0.8 + rnd() * 0.8]);
      }
      {
        const k = pairs(D.khalek);
        for (let i = 1; i < k.length; i++) {
          const a = k[i - 1],
            b = k[i],
            L = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let d = 4; d < L; d += 9)
            trees.push([
              a[0] + ((b[0] - a[0]) * d) / L,
              a[1] + ((b[1] - a[1]) * d) / L,
              0.8,
            ]);
        }
        const xs = k.map((q) => q[0]),
          zs = k.map((q) => q[1]);
        for (let i = 0; i < 260; i++) {
          const x =
              Math.min(...xs) + rnd() * (Math.max(...xs) - Math.min(...xs)),
            z = Math.min(...zs) + rnd() * (Math.max(...zs) - Math.min(...zs));
          if (inside(x, z, k)) trees.push([x, z, 0.65 + rnd() * 0.4]);
        }
      }
      const leaf = [0x6f9455, 0x86a862, 0x5d8350, 0x9ab36b].map(
        (c) => new T.Color(c),
      );
      const okTrees = trees.filter(([x, z]) => clearOf(x, z, 2.5));
      const tg2 = new T.IcosahedronGeometry(3, 0),
        trunkG = cy(0.5, 0.6, 3, 5);
      const crowns = new T.InstancedMesh(
          tg2,
          new T.MeshLambertMaterial(),
          okTrees.length,
        ),
        trunks = new T.InstancedMesh(
          trunkG,
          new T.MeshLambertMaterial({ color: 0x7a5a3a }),
          okTrees.length,
        ),
        dm = new T.Object3D();
      okTrees.forEach(([x, z, s], i) => {
        dm.position.set(x, 4.6 * s, z);
        dm.scale.setScalar(s);
        dm.rotation.set(0, rnd() * 7, 0);
        dm.updateMatrix();
        crowns.setMatrixAt(i, dm.matrix);
        crowns.setColorAt(i, pick(leaf));
        dm.position.y = 1.5 * s;
        dm.updateMatrix();
        trunks.setMatrixAt(i, dm.matrix);
      });
      scene.add(crowns, trunks);

      /* ---------- bridges, ghat, haat, terminal ---------- */
      /* deck, asphalt and railings wherever a road is lifted */
      const deckSide = new T.Color(0xcfc7b4),
        asphalt = new T.Color(0x6d6a66),
        paint = new T.Color(0xf4e9bd);
      const quad = (a, b, c, d, col) => {
        city.tri(a, b, c, col);
        city.tri(a, c, d, col);
      };
      const raised = [];
      for (const r of D.r) {
        const p = pairs(r.p);
        for (let i = 1; i < p.length; i++) {
          const ha = r.h[i - 1],
            hb = r.h[i];
          if (ha < 0.05 && hb < 0.05) continue;
          const a = p[i - 1],
            b = p[i],
            dx = b[0] - a[0],
            dz = b[1] - a[1],
            L = Math.hypot(dx, dz) || 1,
            nx = dz / L,
            nz = -dx / L,
            w = r.w / 2 + 0.8,
            ya = ha + 0.15,
            yb = hb + 0.15;
          const P = (q, o, y) => [q[0] + nx * o, y, q[1] + nz * o];
          quad(P(a, -w, ya), P(a, w, ya), P(b, w, yb), P(b, -w, yb), asphalt);
          if (i % 2)
            quad(
              P(a, -0.35, ya + 0.06),
              P(a, 0.35, ya + 0.06),
              P(b, 0.35, yb + 0.06),
              P(b, -0.35, yb + 0.06),
              paint,
            );
          for (const s of [-1, 1]) {
            quad(
              P(a, w * s, Math.max(0, ya - 1.8)),
              P(b, w * s, Math.max(0, yb - 1.8)),
              P(b, w * s, yb + 1.1),
              P(a, w * s, ya + 1.1),
              deckSide,
            );
            edge(P(a, w * s, ya + 1.1), P(b, w * s, yb + 1.1));
          }
          raised.push({ a, b, ha, hb, w });
        }
      }
      {
        const p = pairs(D.haat),
          xs = p.map((q) => q[0]),
          zs = p.map((q) => q[1]),
          a = Math.min(...xs),
          c = Math.min(...zs),
          term = pairs(D.terminal),
          spots = [];
        const loc = (x, z, lx, lz, t) => [
          x + lx * Math.cos(t) + lz * Math.sin(t),
          z - lx * Math.sin(t) + lz * Math.cos(t),
        ];
        for (let i = 0, k = 0; i < 3000 && k < 100; i++) {
          const x = a + rnd() * (Math.max(...xs) - a),
            z = c + rnd() * (Math.max(...zs) - c);
          if (!inside(x, z, p) || inside(x, z, term) || !clearOf(x, z, 3))
            continue;
          k++;
          spots.push([x, z]);
          const sc = rnd() < 0.2 ? 1.18 : 1,
            col = pick([
              0x8a5a3b, 0xe8e1d2, 0x3f332c, 0xb98a5e, 0xc9c2b0, 0x6b4630,
            ]),
            t = rnd() * 7,
            A = (lx, y, lz, w, h, d, cc = col) => {
              const [X, Z] = loc(x, z, lx * sc, lz * sc, t);
              city.add(bx(w * sc, h * sc, d * sc), cc, X, y * sc, Z, t);
            };
          A(0, 2.2, 0, 1.5, 1.5, 3.4);
          A(0, 3.15, 0.8, 0.8, 0.7, 0.9);
          A(0, 2.8, 2.1, 0.8, 0.85, 1.2);
          A(0, 2.5, 2.8, 0.6, 0.5, 0.5, 0xd9c4a6);
          for (const s of [-1, 1]) {
            A(s * 0.45, 3.45, 2.0, 0.18, 0.7, 0.18, 0xf0e6cf);
            A(s * 0.62, 3.1, 1.8, 0.5, 0.14, 0.3);
            for (const z2 of [-1.2, 1.2])
              A(s * 0.5, 0.75, z2, 0.35, 1.5, 0.35, 0x4a3a2c);
          }
          A(0, 2.2, -1.85, 0.12, 1.5, 0.12, 0x3f332c);
        }
        for (let i = 0; i < 46 && spots.length; i++) {
          const [x, z] = pick(spots);
          manP(city, x + 1.8 + rnd(), z + 1.5, 1, rnd() * 7, rm(), 1);
        }
        const post = (z) =>
          city.add(cy(0.35, 0.35, 12, 6), 0x5a4a35, -404, 6, z);
        post(322);
        post(338);
        for (const [ry, off] of [
          [PI / 2, 0.5],
          [-PI / 2, -0.5],
        ]) {
          const m = sign("গাবতলী গরুর হাট", 18, 4.6, "#7a2e20", "#fff3d6");
          m.position.set(-404 + off, 11.2, 330);
          m.rotation.y = ry;
          scene.add(m);
        }
      }
      scene.add(new T.Mesh(city.geo(), mat));
      const winMat = [winA, winB].map((a) => {
        const q = new T.BufferGeometry();
        q.setAttribute("position", new T.Float32BufferAttribute(a, 3));
        const m = new T.MeshBasicMaterial({
          color: 0x4d5250,
          side: T.DoubleSide,
        });
        scene.add(new T.Mesh(q, m));
        return m;
      });
      const lg = new T.BufferGeometry();
      lg.setAttribute("position", new T.Float32BufferAttribute(ink, 3));
      scene.add(
        new T.LineSegments(
          lg,
          new T.LineBasicMaterial({
            color: 0x3a332a,
            transparent: true,
            opacity: 0.38,
          }),
        ),
      );

      /* ---------- vehicle, people and boat models (front = +z) ---------- */
      const wheel = (b, r, x, z, w = 0.5) =>
        b.add(cy(r, r, w, 10), 0x222222, x, r, z, 0, 0, PI / 2);
      function mBus(c) {
        const b = Bag();
        b.add(bx(4, 3.6, 13), c, 0, 3, 0)
          .add(bx(4.08, 1.3, 11.6), 0x2d4450, 0, 3.7, -0.3)
          .add(bx(3.6, 1.5, 0.1), 0x9fc3d0, 0, 3.5, 6.53)
          .add(bx(3.9, 0.4, 12.6), 0xf4efe2, 0, 4.95, 0)
          .add(bx(4.05, 0.45, 13.05), 0xf4efe2, 0, 2.2, 0);
        for (const x of [-1.9, 1.9])
          for (const z of [-4.3, 4.3]) wheel(b, 1, x, z, 0.7);
        return b.geo();
      }
      function mTruck(c) {
        const b = Bag();
        b.add(bx(3.8, 3.3, 3), c, 0, 3, 3.8)
          .add(bx(3.5, 1.1, 0.1), 0x2d4450, 0, 3.8, 5.33)
          .add(bx(4, 0.5, 7), 0x6b4b2e, 0, 1.8, -1.4)
          .add(bx(4, 2.2, 0.3), 0xd9a22e, 0, 3.1, -4.8)
          .add(bx(0.3, 2.2, 7), 0xd9a22e, -1.85, 3.1, -1.4)
          .add(bx(0.3, 2.2, 7), 0xd9a22e, 1.85, 3.1, -1.4)
          .add(bx(3.4, 1, 6), 0xc2a877, 0, 2.6, -1.4);
        for (const x of [-1.8, 1.8])
          for (const z of [-3.2, 0.2, 3.8]) wheel(b, 1, x, z, 0.7);
        return b.geo();
      }
      function mCar(c) {
        const b = Bag();
        b.add(bx(3, 1.2, 6), c, 0, 1.4, 0)
          .add(bx(2.8, 1.1, 3.2), 0x33505c, 0, 2.5, -0.3)
          .add(bx(2.9, 0.2, 2.8), c, 0, 3.15, -0.3);
        for (const x of [-1.4, 1.4])
          for (const z of [-2, 2]) wheel(b, 0.7, x, z);
        return b.geo();
      }
      function mCng() {
        const b = Bag();
        b.add(bx(2.6, 1.3, 3.6), 0x1d8a4a, 0, 1.5, -0.2)
          .add(bx(2.5, 1.3, 2.6), 0x14582f, 0, 2.7, -0.5)
          .add(bx(2.62, 0.8, 1.8), 0xcfe0c0, 0, 2.7, -0.4)
          .add(cy(1.35, 1.35, 3.4, 12), 0xe6c52f, 0, 3.1, -0.3, 0, PI / 2)
          .add(bx(1.5, 1.4, 1.2), 0x1d8a4a, 0, 1.7, 2)
          .add(bx(1.4, 1, 0.1), 0x9fc3d0, 0, 2.9, 1.85);
        wheel(b, 0.6, 0, 2.4);
        wheel(b, 0.65, -1.2, -1.4);
        wheel(b, 0.65, 1.2, -1.4);
        return b.geo();
      }
      function mBike(c) {
        const b = Bag();
        wheel(b, 0.65, 0, 1.2, 0.25);
        wheel(b, 0.65, 0, -1.2, 0.25);
        b.add(bx(0.6, 0.6, 2.2), c, 0, 1.1, 0)
          .add(bx(1.4, 0.15, 0.15), 0x222222, 0, 1.9, 1)
          .add(bx(0.9, 1.4, 0.6), 0x2f4d7a, 0, 2.3, -0.3, 0, 0.25)
          .add(sp(0.5, 8), pick([0xc0392b, 0x222222]), 0, 3.4, 0);
        for (const x of [-0.35, 0.35])
          b.add(bx(0.25, 0.3, 1.2), 0x333333, x, 1.5, 0.3);
        return b.geo();
      }
      function mRick(c) {
        const b = Bag();
        for (const x of [-1.15, 1.15]) {
          b.add(
            new T.TorusGeometry(0.95, 0.14, 5, 16),
            0x222222,
            x,
            1.05,
            -1,
            PI / 2,
          );
          b.add(bx(0.1, 1.8, 0.1), 0x999999, x, 1.05, -1);
        }
        b.add(
          new T.TorusGeometry(0.85, 0.13, 5, 14),
          0x222222,
          0,
          0.95,
          2,
          PI / 2,
        )
          .add(bx(2, 0.4, 1.3), 0xb8322a, 0, 1.9, -1)
          .add(bx(2, 1.4, 0.25), c, 0, 2.7, -1.65)
          .add(
            new T.CylinderGeometry(1.15, 1.15, 2.1, 10, 1, true, 0, PI),
            c,
            0,
            3.6,
            -1.15,
            0,
            0,
            PI / 2,
          )
          .add(bx(0.15, 0.15, 3), 0x2b2b2b, 0, 1.6, 0.6)
          .add(bx(1.2, 0.12, 0.12), 0x2b2b2b, 0, 2.4, 1.7)
          .add(
            bx(0.8, 1.3, 0.55),
            pick([0x3b6ea5, 0xe8e2d0, 0x7a5c8e]),
            0,
            2.7,
            0.5,
            0,
            0.35,
          )
          .add(sp(0.42, 8), 0x9c6b48, 0, 3.7, 0.85)
          .add(bx(0.28, 1.2, 0.28), 0x35506b, -0.3, 1.6, 0.7, 0, -0.4)
          .add(bx(0.28, 1.2, 0.28), 0x35506b, 0.3, 1.6, 0.7, 0, -0.4);
        return b.geo();
      }
      function mPerson() {
        const b = Bag();
        b.add(cy(0.34, 0.52, 1.5, 7), 0xffffff, 0, 1.9, 0)
          .add(sp(0.36, 8), 0xa8744f, 0, 3, 0)
          .add(sp(0.3, 6), 0x2a211c, 0, 3.18, -0.06);
        return b.geo();
      }
      function hull(len, w, h, c) {
        const s = new T.Shape();
        s.moveTo(0, len / 2);
        s.quadraticCurveTo(w / 2, len * 0.28, w / 2, 0);
        s.quadraticCurveTo(w / 2, -len * 0.28, 0, -len / 2);
        s.quadraticCurveTo(-w / 2, -len * 0.28, -w / 2, 0);
        s.quadraticCurveTo(-w / 2, len * 0.28, 0, len / 2);
        const q = new T.ExtrudeGeometry(s, {
          depth: h,
          bevelEnabled: false,
          curveSegments: 8,
        });
        q.rotateX(PI / 2);
        q.translate(0, h, 0);
        return q;
      }
      function mNouka(c) {
        const b = Bag();
        b.add(hull(17, 5, 1.5, c), c, 0, 0.2, 0)
          .add(hull(14, 3.6, 0.3), 0xc79a63, 0, 1.5, 0)
          .add(
            new T.CylinderGeometry(1.8, 1.8, 5.5, 10, 1, true, PI / 2, PI),
            pick([0xd8c08a, 0x3f7f86, 0xb4503c]),
            0,
            1.7,
            -0.5,
            0,
            PI / 2,
          )
          .add(cone(0.7, 2.6, 4), c, 0, 2.2, 8, 0, 0.8)
          .add(cone(0.7, 2.6, 4), c, 0, 2.2, -8, 0, -0.8)
          .add(
            cy(0.35, 0.5, 1.6, 6),
            pick([0xf0ead8, 0x3b6ea5, 0xc0392b]),
            0,
            2.7,
            -6,
          )
          .add(sp(0.4, 7), 0x8d5f40, 0, 3.9, -6)
          .add(cy(0.1, 0.1, 7, 4), 0x6b4b2e, 1.4, 2, -6.8, 0, 0.9, 0.35);
        return b.geo();
      }
      function mShip(c) {
        const b = Bag();
        b.add(hull(46, 11, 2.2), 0x8f2f24, 0, 0, 0)
          .add(hull(47, 11.4, 2), c, 0, 2.2, 0)
          .add(hull(40, 8.6, 0.3), 0x8a7a63, 0, 4.2, 0);
        for (const z of [-3, 6, 14])
          b.add(cone(3.8, 3.6, 9), 0xc9ad78, 0, 6.2, z);
        b.add(bx(7, 4, 6), 0xf1ece0, 0, 6.4, -13)
          .add(bx(7.1, 1.3, 5), 0x2d4450, 0, 7.1, -13)
          .add(bx(8, 0.5, 7), 0x2f6f9e, 0, 8.7, -13)
          .add(cy(0.6, 0.6, 3.5, 8), 0x222222, 2, 10.5, -14.5)
          .add(cy(0.15, 0.15, 7, 4), 0x444444, 0, 8, 19);
        return b.geo();
      }
