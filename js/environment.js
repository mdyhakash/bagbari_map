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
      /* ---------- realistic sculpted Gorur Haat cattle & goats ---------- */
      function mCow(coat, spot = 0, bull = false) {
        const b = Bag(),
          dark = new T.Color(coat).multiplyScalar(0.72).getHex(),
          muzzle = coat === 0x26211e ? 0x171412 : 0x4a3b34,
          hoof = 0x221c18,
          hornBase = 0xe8dcc4,
          hornTip = 0x3b322c;
        const ell = (rx, ry, rz, seg = 12) => {
          const g = new T.SphereGeometry(1, seg, Math.max(8, seg - 2));
          g.scale(rx, ry, rz);
          return g;
        };
        /* smooth organic barrel torso via LatheGeometry along Z */
        const prof = [
          [0, -1.78],
          [0.44, -1.68],
          [0.68, -1.42],
          [0.79, -0.95],
          [0.87, -0.25],
          [0.89, 0.35],
          [0.84, 0.92],
          [0.73, 1.34],
          [0.5, 1.62],
          [0.24, 1.76],
          [0, 1.82],
        ].map((q) => new T.Vector2(q[0], q[1]));
        const torso = new T.LatheGeometry(prof, 18);
        torso.rotateX(PI / 2);
        torso.scale(bull ? 0.88 : 0.82, bull ? 1.06 : 1.0, 1);
        b.add(torso, coat, 0, 2.2, -0.04, 0, -0.02);
        /* natural deep belly curve & chest brisket */
        b.add(ell(bull ? 0.66 : 0.6, 0.42, 1.18, 14), coat, 0, 1.78, 0.08, 0, 0.04);
        b.add(ell(0.52, 0.48, 0.58, 12), coat, 0, 2.04, 1.32);
        /* zebu hump (কুঁজ) & hanging dewlap fold (গলকম্বল) */
        b.add(
          ell(bull ? 0.42 : 0.3, bull ? 0.56 : 0.34, bull ? 0.64 : 0.48, 14),
          dark,
          0,
          bull ? 3.08 : 2.86,
          1.05,
          0,
          -0.2,
        );
        b.add(
          ell(0.14, bull ? 0.48 : 0.34, 0.76, 12),
          coat,
          0,
          1.96,
          1.64,
          0,
          0.52,
        );
        /* optional spotted hide markings */
        if (spot) {
          b.add(ell(0.75, 0.62, 0.68, 12), spot, 0.12, 2.34, -0.35, 0.15)
            .add(ell(0.72, 0.55, 0.58, 12), spot, -0.14, 2.28, 0.48, -0.12)
            .add(ell(0.58, 0.48, 0.5, 10), spot, 0.08, 2.42, -1.18);
        }
        /* tapered muscular neck */
        const neck = cy(0.34, 0.52, 1.15, 14);
        neck.scale(0.78, 1, 1.04);
        b.add(neck, coat, 0, 2.58, 1.72, 0, 0.78);
        /* festive Gorur Haat garland on prize bulls */
        if (bull) {
          b.add(
            new T.TorusGeometry(0.46, 0.075, 7, 16),
            spot ? 0xf59e0b : 0xdc2626,
            0,
            2.42,
            1.58,
            0,
            0.78,
          );
        }
        /* sculpted head: cranium, nasal bridge, fleshy muzzle, jaw, nostrils, eyes */
        b.add(ell(0.35, 0.34, 0.44, 12), coat, 0, 2.88, 2.16, 0, 0.12);
        const snout = cy(0.22, 0.33, 0.68, 12);
        snout.scale(0.88, 0.82, 1);
        b.add(snout, coat, 0, 2.69, 2.48, 0, 1.12);
        b.add(ell(0.24, 0.2, 0.22, 10), muzzle, 0, 2.53, 2.79, 0, 0.15)
          .add(ell(0.17, 0.12, 0.24, 8), dark, 0, 2.42, 2.64, 0, 0.2);
        for (const s of [-1, 1]) {
          /* nostrils & glossy dark eyes */
          b.add(sp(0.048, 6), 0x120e0c, s * 0.1, 2.56, 2.97)
            .add(sp(0.068, 8), 0x14100e, s * 0.31, 2.88, 2.32)
            /* drooping leaf-shaped Zebu ears */
            .add(
              ell(0.34, 0.09, 0.16, 10),
              dark,
              s * 0.46,
              2.82,
              2.06,
              s * 0.22,
              0,
              -s * 0.48,
            );
          /* smooth multi-segment tapered curved horns */
          const hs = bull ? 1.15 : 0.78;
          b.add(
            cy(0.058 * hs, 0.082 * hs, 0.28 * hs, 8),
            hornBase,
            s * 0.27,
            3.1,
            2.11,
            0,
            -0.1,
            -s * 0.95,
          )
            .add(
              cy(0.038 * hs, 0.058 * hs, 0.28 * hs, 8),
              hornBase,
              s * (0.27 + 0.17 * hs),
              3.1 + 0.16 * hs,
              2.14,
              0,
              0.22,
              -s * 0.35,
            )
            .add(
              cone(0.038 * hs, 0.24 * hs, 8),
              hornTip,
              s * (0.27 + 0.19 * hs),
              3.1 + 0.36 * hs,
              2.2,
              0,
              0.35,
              s * 0.22,
            );
          /* muscular front shoulders + jointed front legs + hooves */
          b.add(ell(0.3, 0.52, 0.42, 10), coat, s * 0.44, 2.02, 1.08)
            .add(cy(0.19, 0.125, 0.86, 10), coat, s * 0.42, 1.32, 1.07, 0, 0.04)
            .add(sp(0.13, 8), dark, s * 0.42, 0.88, 1.09)
            .add(cy(0.11, 0.092, 0.72, 10), dark, s * 0.42, 0.52, 1.08)
            .add(cy(0.105, 0.145, 0.2, 10), hoof, s * 0.42, 0.1, 1.1);
          /* muscular hind thighs/haunches + angled hock joints + hind legs + hooves */
          b.add(ell(0.33, 0.58, 0.48, 10), coat, s * 0.45, 2.06, -1.16)
            .add(cy(0.22, 0.13, 0.88, 10), coat, s * 0.43, 1.36, -1.22, 0, -0.18)
            .add(sp(0.135, 8), dark, s * 0.43, 0.92, -1.3)
            .add(cy(0.11, 0.092, 0.76, 10), dark, s * 0.43, 0.53, -1.25, 0, 0.1)
            .add(cy(0.105, 0.145, 0.2, 10), hoof, s * 0.43, 0.1, -1.21);
        }
        /* udder hint on cows */
        if (!bull) b.add(ell(0.22, 0.2, 0.28, 8), 0xd8b4a0, 0, 1.42, -0.82);
        /* natural draped tail + teardrop hair switch tuft */
        b.add(cy(0.065, 0.038, 1.32, 7), coat, 0, 2.02, -1.8, 0, -0.09).add(
          ell(0.1, 0.24, 0.1, 8),
          0x1f1916,
          0,
          1.18,
          -1.87,
        );
        return b.geo();
      }
      function mGoat(coat) {
        const b = Bag(),
          dark = new T.Color(coat).multiplyScalar(0.7).getHex(),
          ell = (rx, ry, rz) => {
            const g = new T.SphereGeometry(1, 10, 8);
            g.scale(rx, ry, rz);
            return g;
          };
        const prof = [
          [0, -0.82],
          [0.28, -0.72],
          [0.39, -0.35],
          [0.42, 0.18],
          [0.36, 0.62],
          [0.2, 0.8],
          [0, 0.85],
        ].map((q) => new T.Vector2(q[0], q[1]));
        const torso = new T.LatheGeometry(prof, 14);
        torso.rotateX(PI / 2);
        torso.scale(0.8, 1.02, 1);
        b.add(torso, coat, 0, 1.22, 0)
          .add(cy(0.15, 0.22, 0.62, 10), coat, 0, 1.54, 0.76, 0, 0.55)
          .add(ell(0.17, 0.17, 0.24), coat, 0, 1.8, 0.98)
          .add(cy(0.1, 0.15, 0.34, 9), coat, 0, 1.72, 1.18, 0, 1.15)
          .add(sp(0.09, 6), 0x2b221e, 0, 1.66, 1.34)
          /* little goat beard & upturned tail */
          .add(cone(0.05, 0.22, 5), dark, 0, 1.52, 1.2, 0, PI)
          .add(cone(0.07, 0.28, 6), dark, 0, 1.48, -0.82, 0, -0.45);
        for (const s of [-1, 1]) {
          b.add(sp(0.036, 6), 0x120e0c, s * 0.15, 1.82, 1.06)
            .add(ell(0.2, 0.055, 0.09), dark, s * 0.23, 1.74, 0.94, 0, 0, -s * 0.65)
            .add(cone(0.038, 0.28, 6), 0x3b322c, s * 0.09, 2.02, 0.9, 0, -0.45, -s * 0.22);
          for (const lz of [-0.55, 0.55]) {
            b.add(cy(0.095, 0.065, 0.55, 8), coat, s * 0.2, 0.82, lz)
              .add(cy(0.06, 0.05, 0.48, 8), dark, s * 0.2, 0.34, lz)
              .add(cy(0.055, 0.075, 0.12, 8), 0x1f1916, s * 0.2, 0.06, lz);
          }
        }
        return b.geo();
      }
      const haatAnimals = [];
      {
        const p = pairs(D.haat),
          xs = p.map((q) => q[0]),
          zs = p.map((q) => q[1]),
          a = Math.min(...xs),
          c = Math.min(...zs),
          term = pairs(D.terminal),
          spots = [];
        const cowGeos = [
            mCow(0x8c3f20, 0, true), // Red Sahiwal prize bull
            mCow(0xe8e2d5, 0, true), // White Brahman bull
            mCow(0x26211e, 0, true), // Jet-black Pabna bull
            mCow(0xf4f0e8, 0x241f1c, false), // Spotted black & white Holstein cow
            mCow(0xb87d48, 0, false), // Golden-fawn Deshi cow
            mCow(0x633722, 0xf0eadc, true), // Mahogany spotted bull
          ],
          goatGeos = [
            mGoat(0x241f1c), // Black Bengal goat
            mGoat(0x9a6238), // Brown Khasi
            mGoat(0xeae3d5), // White Deshi goat
          ],
          cowBuckets = cowGeos.map(() => []),
          goatBuckets = goatGeos.map(() => []);

        for (let i = 0, k = 0; i < 3600 && k < 105; i++) {
          const x = a + rnd() * (Math.max(...xs) - a),
            z = c + rnd() * (Math.max(...zs) - c);
          if (
            !inside(x, z, p) ||
            inside(x, z, term) ||
            !clearOf(x, z, 3) ||
            spots.some((q) => Math.hypot(q[0] - x, q[1] - z) < 4.3)
          )
            continue;
          k++;
          spots.push([x, z]);
          const sc = 0.92 + rnd() * 0.26,
            ry = rnd() * PI * 2;
          cowBuckets[(rnd() * cowGeos.length) | 0].push({
            x,
            z,
            sc,
            ry,
            ph: rnd() * 7,
          });
          /* bamboo tethering khuti & hay/earthen bowl near some cattle */
          if (k % 3 === 0) {
            const kx = x + Math.sin(ry) * 2.5 * sc,
              kz = z + Math.cos(ry) * 2.5 * sc;
            city.add(cy(0.08, 0.1, 2.3, 6), 0x8c6d3f, kx, 1.15, kz);
            if (k % 6 === 0) {
              city.add(cy(0.65, 0.45, 0.42, 10), 0x9a4a2a, kx + 0.55, 0.21, kz)
                .add(dome(0.58), 0xd4ad42, kx + 0.55, 0.38, kz);
            }
          }
        }
        /* scatter 22 realistic goats in smaller clear gaps */
        for (let i = 0, g = 0; i < 1200 && g < 22; i++) {
          const x = a + rnd() * (Math.max(...xs) - a),
            z = c + rnd() * (Math.max(...zs) - c);
          if (
            !inside(x, z, p) ||
            inside(x, z, term) ||
            !clearOf(x, z, 2.5) ||
            spots.some((q) => Math.hypot(q[0] - x, q[1] - z) < 2.8)
          )
            continue;
          g++;
          spots.push([x, z]);
          goatBuckets[(rnd() * goatGeos.length) | 0].push({
            x,
            z,
            sc: 0.95 + rnd() * 0.2,
            ry: rnd() * PI * 2,
            ph: rnd() * 7,
          });
        }
        const mountHerd = (geos, buckets) => {
          geos.forEach((geo, gi) => {
            const list = buckets[gi];
            if (!list.length) return;
            const im = new T.InstancedMesh(geo, mat, list.length);
            im.frustumCulled = false;
            list.forEach((it, idx) => {
              dm.position.set(it.x, 0, it.z);
              dm.rotation.set(0, it.ry, 0);
              dm.scale.setScalar(it.sc);
              dm.updateMatrix();
              im.setMatrixAt(idx, dm.matrix);
              it.im = im;
              it.idx = idx;
              haatAnimals.push(it);
            });
            scene.add(im);
          });
        };
        mountHerd(cowGeos, cowBuckets);
        mountHerd(goatGeos, goatBuckets);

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
