      /* ---------- road networks ---------- */
      const hgt = {};
      function network(filter, useOne) {
        const pos = {},
          adj = {};
        for (const r of D.r.filter(filter)) {
          const p = pairs(r.p);
          r.n.forEach((id, i) => {
            pos[id] = p[i];
            hgt[id] = r.h[i];
            adj[id] = adj[id] || [];
          });
          for (let i = 1; i < r.n.length; i++) {
            const a = r.n[i - 1],
              b = r.n[i],
              e = {
                w: r.w,
                br: r.br,
                one: r.o !== 0,
                len: Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]),
              };
            if (!e.len) continue;
            if (!useOne || r.o >= 0) adj[a].push({ ...e, a, b });
            if (!useOne || r.o <= 0) adj[b].push({ ...e, a: b, b: a });
          }
        }
        const starts = [];
        for (const id in adj)
          for (const e of adj[id]) {
            const A = pos[e.a],
              B = pos[e.b],
              x = (A[0] + B[0]) / 2,
              z = (A[1] + B[1]) / 2;
            if (Math.abs(x) < 860 && Math.abs(z) < 470 && inFocus(x, z))
              starts.push(e);
          }
        return {
          pos,
          adj,
          starts,
          total: starts.reduce((s, e) => s + e.len, 0),
        };
      }
      const main = network((r) => big(r.k), true),
        lanes = network((r) => !big(r.k) && !thin(r.k), false),
        walk = network((r) => !big(r.k), false),
        sidewalk = network((r) => big(r.k), false);
      function spawn(n) {
        let t = rnd() * n.total;
        for (const e of n.starts) {
          t -= e.len;
          if (t <= 0) return e;
        }
        return n.starts[0];
      }
      const agents = [],
        groups = [];
      const near = new Map(),
        CELL = 24,
        key = (x, z) => Math.floor(x / CELL) + "|" + Math.floor(z / CELL);
      /* lane position: two lanes on a one-way carriageway, keep left on two-way roads */
      const lane = (a) =>
        a.net !== main
          ? Math.max(1.35, Math.min(1.55, a.e.w * 0.25))
          : a.e.one
            ? 3.1 * a.side
            : a.e.w * 0.25;
      function place(a) {
        const A = a.net.pos[a.e.a],
          B = a.net.pos[a.e.b],
          k = a.d / a.e.len,
          ux = (B[0] - A[0]) / a.e.len,
          uz = (B[1] - A[1]) / a.e.len,
          o = a.o;
        a.x = A[0] + (B[0] - A[0]) * k + uz * o;
        a.z = A[1] + (B[1] - A[1]) * k - ux * o;
        a.y = hgt[a.e.a] + (hgt[a.e.b] - hgt[a.e.a]) * k;
        a.slope = Math.atan2(hgt[a.e.b] - hgt[a.e.a], a.e.len);
        a.ux = ux;
        a.uz = uz;
      }
      function free(a) {
        return agents.every(
          (b) =>
            b === a ||
            b.roam ||
            Math.hypot(a.x - b.x, a.z - b.z) > (a.len + b.len) / 2 + 2 ||
            Math.abs(a.y - b.y) > 5,
        );
      }
      function relocate(a) {
        for (let n = 0; n < 30; n++) {
          a.e = spawn(a.net);
          a.d = rnd() * a.e.len;
          a.o = a.off(a);
          place(a);
          a.h = Math.atan2(a.ux, a.uz);
          if (a.roam || free(a)) return true;
        }
        return false;
      }
      function fleet(
        geo,
        count,
        net,
        speed,
        off,
        roam,
        scale = 1,
        keep = 0.7,
        len = 1,
        wid = 1,
      ) {
        if (!net.starts.length) return null;
        const m = new T.InstancedMesh(geo, mat, count);
        m.frustumCulled = false;
        scene.add(m);
        groups.push(m);
        for (let i = 0; i < count; i++) {
          const a = {
            m,
            i,
            rest: (i * 7) % 20 >= keep * 20,
            net,
            v: speed * (0.85 + rnd() * 0.3),
            off,
            roam,
            scale,
            len: len * scale,
            wid: wid * scale,
            side: rnd() < 0.5 ? -1 : 1,
            ph: rnd() * 7,
            wait: 0,
            grow: 1,
            out: !roam,
          };
          const ok = relocate(a);
          if (!ok) {
            a.grow = 0;
            a.wait = -rnd() * 4;
            a.out = true;
          }
          agents.push(a);
        }
        return m;
      }
      const curb = (e) => e.w / 2 - 0.5;
      [
        [mBus(0xc0392b), 5],
        [mBus(0x2f6f9e), 5],
        [mBus(0x2f8f5b), 4],
      ].forEach(([q, n]) =>
        fleet(q, n, main, 19, lane, false, 1, 0.6, 13.4, 4.2),
      );
      fleet(mTruck(0x2f6f9e), 7, main, 15, lane, false, 1, 1, 11, 4.2);
      fleet(mCar(0xf2f0ea), 7, main, 23, lane, false, 1, 0.7, 6.2, 3.2);
      fleet(mCar(0x8a2f2f), 4, main, 23, lane, false, 1, 0.7, 6.2, 3.2);
      fleet(mCng(), 24, main, 18, lane, false, 1.05, 0.3, 5, 2.8);
      fleet(mBike(0x222222), 14, main, 26, lane, false, 1.05, 0.4, 3.6, 1.5);
      fleet(mBike(0xb23a2f), 8, main, 24, lane, false, 1.05, 0.4, 3.6, 1.5);
      [0x2f7f6f, 0xc2452f, 0x2f5f9e, 0xd99a1e].forEach((c) =>
        fleet(mRick(c), 18, lanes, 6.5, lane, false, 0.9, 0.25, 5, 2.5),
      );
      /* how fast a vehicle may go without touching whatever is in front */
      function gapFactor(a) {
        let f = 1;
        const cx = Math.floor(a.x / CELL),
          cz = Math.floor(a.z / CELL),
          hx = Math.sin(a.h),
          hz = Math.cos(a.h);
        for (let i = -1; i <= 1; i++)
          for (let j = -1; j <= 1; j++) {
            const list = near.get(cx + i + "|" + (cz + j));
            if (!list) continue;
            for (const b of list) {
              if (b === a || Math.abs(a.y - b.y) > 5) continue;
              const dx = b.x - a.x,
                dz = b.z - a.z,
                ahead = dx * hx + dz * hz,
                across = Math.abs(dx * hz - dz * hx),
                dot = hx * Math.sin(b.h) + hz * Math.cos(b.h);
              if (ahead <= 0 || dot < -0.5) continue;
              const crossing = dot < 0.6,
                width = (a.wid + (crossing ? b.len : b.wid)) / 2 + 0.15;
              if (across > width) continue;
              if (crossing && b.id > a.id && ahead > (a.len + b.wid) / 2 + 1)
                continue;
              const gap = ahead - (a.len + (crossing ? b.wid : b.len)) / 2;
              f = Math.min(f, Math.max(0, Math.min(1, (gap - 1.2) / 7)));
            }
          }
        return f;
      }
      agents.forEach((a, i) => (a.id = i));
      const shirts = [
        0xe8e2d0, 0xc0392b, 0x2f6f9e, 0x2f8f5b, 0xe0a02a, 0x7a4f8e, 0x333f55,
        0xd96a8b,
      ];
      function people(n, net, off) {
        const m = fleet(mPerson(), n, net, 3, off, true, 1, 0.15);
        for (let i = 0; i < n; i++) m.setColorAt(i, new T.Color(pick(shirts)));
        return m;
      }
      crowd(330, walk, (a) => a.e.w / 2 + 0.35);
      crowd(90, sidewalk, (a) => curb(a.e) + 1.5);
      agents.forEach((a, i) => (a.id = i));
      const walkers = agents.filter((a) => a.roam),
        legs = new T.InstancedMesh(
          bx(0.22, 1.3, 0.24).translate(0, -0.65, 0),
          new T.MeshLambertMaterial({ color: 0x2e3340 }),
          walkers.length * 2,
        );
      legs.frustumCulled = false;
      scene.add(legs);

      /* parked buses at the terminal and standing people at ghats and bazaar */
      {
        const term = pairs(D.terminal),
          xs = term.map((q) => q[0]),
          zs = term.map((q) => q[1]),
          cols = [
            mBus(0xc0392b),
            mBus(0x2f6f9e),
            mBus(0x2f8f5b),
            mBus(0xd99a1e),
          ];
        let k = 0;
        for (let z = Math.min(...zs) + 9; z < Math.max(...zs) - 7; z += 19)
          for (
            let x = Math.min(...xs) + 4;
            x < Math.max(...xs) - 3 && k < 36;
            x += 7.5
          ) {
            if (
              ![
                [0, -7],
                [0, 7],
                [0, 0],
              ].every(
                ([a, b]) =>
                  inside(x + a, z + b, term) && clearOf(x + a, z + b, 1.5),
              )
            )
              continue;
            const m = new T.Mesh(cols[k++ % 4], mat);
            m.position.set(x, 0, z);
            scene.add(m);
          }
      }

      /* ---------- বড় বাজার ইকোপার্ক ---------- */
      const ecoWalk = [];
      {
        const E = Bag(),
          G = new T.Group(),
          sol = (geo, c, x, y, z, ry = 0, rx = 0, rz = 0) => {
            E.add(geo, c, x, y, z, ry, rx, rz);
            const e = new T.LineSegments(new T.EdgesGeometry(geo, 28), inkMat);
            e.position.set(x, y, z);
            e.rotation.set(rx, ry, rz, "YXZ");
            G.add(e);
          };
        for (const [x, z] of [
          [-298, -290],
          [-311, -160],
        ]) {
          for (const s of [-1, 1])
            sol(bx(1.1, 6.4, 1.1), 0xe9dcc0, x + s * 4.2, 3.2, z);
          sol(bx(10, 1.3, 1.3), 0xb4503c, x, 6.6, z);
          for (const [ry, o] of [
            [0, 0.7],
            [PI, -0.7],
          ]) {
            const m = sign(
              "বড় বাজার ইকোপার্ক",
              8.6,
              1.9,
              "#14532d",
              "#ffffff",
            );
            m.position.set(x, 6.6, z + o);
            m.rotation.y = ry;
            G.add(m);
          }
        }
        {
          const [x, z] = ECO.gz;
          sol(cy(5.6, 5.8, 0.3, 6), 0xe3d6b8, x, 0.15, z);
          for (let i = 0; i < 6; i++) {
            const a = (i * PI) / 3;
            sol(
              cy(0.26, 0.26, 3.6, 6),
              0xf3ead6,
              x + Math.cos(a) * 4.4,
              2.1,
              z + Math.sin(a) * 4.4,
            );
          }
          sol(cone(6.4, 2.8, 6), 0xb4503c, x, 5.3, z);
          sol(cy(0.2, 0.2, 1.2, 5), 0xe0b23c, x, 7.2, z);
          for (let i = 0; i < 4; i++) {
            const a = (i * PI) / 2 + PI / 4;
            sol(
              bx(2.6, 0.3, 0.8),
              0x8a5a34,
              x + Math.cos(a) * 3,
              0.9,
              z + Math.sin(a) * 3,
              -(a + PI / 2),
            );
          }
        }
        {
          const [px, pz] = ECO.pond;
          for (let i = 0; i < 10; i++) {
            const t = (i + 0.5) / 10,
              x = -320 + 24 * t,
              y = 0.6 + Math.sin(PI * t) * 1.9,
              sl = Math.atan((1.9 * PI * Math.cos(PI * t)) / 24);
            sol(bx(2.7, 0.4, 3.6), 0xc9a06a, x, y, pz, 0, 0, sl);
            for (const s of [-1, 1]) {
              sol(
                bx(2.7, 0.15, 0.15),
                0x8a5a34,
                x,
                y + 1.1,
                pz + s * 1.75,
                0,
                0,
                sl,
              );
              if (i % 2 === 0)
                sol(bx(0.18, 1.1, 0.18), 0x8a5a34, x, y + 0.55, pz + s * 1.75);
            }
          }
          for (const [x, z] of [
            [-297, -198],
            [-319, -222],
            [-300, -221],
          ])
            E.add(sp(0.5, 6), 0xffffff, x, 0.35, z).add(
              sp(0.3, 6),
              0xe8a33c,
              x + 0.45,
              0.45,
              z,
            );
        }
        {
          const bed = (x, z, r) => {
            sol(cy(r, r + 0.2, 0.4, 14), 0xb39a74, x, 0.2, z);
            sol(cy(r - 0.5, r - 0.5, 0.5, 14), 0x6f9455, x, 0.3, z);
            for (let i = 0; i < Math.round(r * 4); i++) {
              const a = r2() * 7,
                d = Math.sqrt(r2()) * (r - 0.9);
              E.add(
                sp(0.38, 5),
                p2([0xd9467a, 0xe8c23c, 0xc0392b, 0xffffff, 0x7a4f8e]),
                x + Math.cos(a) * d,
                0.95,
                z + Math.sin(a) * d,
              );
            }
          };
          bed(-304, -176, 3.6);
        }
        ECO.paths.slice(0, 2).forEach((pp, pi) => {
          const P = Path(pp);
          let k = 0;
          for (let s = 16; s < P.L - 8; s += 22, k++) {
            const [x, z, dx, dz] = P.at(s),
              sd = k % 2 ? 1 : -1,
              nx = dz * sd,
              nz = -dx * sd;
            if (k % 2 === 0) {
              const ry = Math.atan2(-dz, dx),
                bX = x + nx * 3,
                bZ = z + nz * 3;
              sol(bx(2.2, 0.18, 0.7), 0x8a5a34, bX, 0.95, bZ, ry);
              sol(
                bx(2.2, 0.7, 0.12),
                0x8a5a34,
                bX + nx * 0.32,
                1.35,
                bZ + nz * 0.32,
                ry,
              );
              for (const q of [-0.8, 0.8])
                E.add(
                  bx(0.15, 0.9, 0.5),
                  0x4a3a2c,
                  bX + dx * q,
                  0.45,
                  bZ + dz * q,
                  ry,
                );
            } else {
              E.add(
                cy(0.12, 0.15, 4.8, 5),
                0x3a3a3a,
                x + nx * 2.6,
                2.4,
                z + nz * 2.6,
              ).add(sp(0.5, 6), 0xffe08a, x + nx * 2.6, 5, z + nz * 2.6);
            }
          }
        });
        for (const z of [-262, -250, -236, -222, -204, -190])
          for (let i = 0; i < 5; i++)
            E.add(
              cy(0.13, 0.1, 6 + r2() * 2.5, 4),
              p2([0x7ba35a, 0x9ab36b, 0x6b9650]),
              -290.5 + (r2() - 0.5) * 1.6,
              3.3,
              z + (r2() - 0.5) * 1.6,
              0,
              (r2() - 0.5) * 0.14,
              (r2() - 0.5) * 0.14,
            );
        G.add(new T.Mesh(E.geo(), holyMat));
        scene.add(G);
        const paths = ECO.paths.slice(0, 3).map(Path);
        for (let i = 0; i < 30; i++) {
          const kd = p2([
              "m",
              "w",
              "w",
              "kb",
              "kg",
              "fam",
              "fw",
              "cp",
              "mk",
              "sg",
              "fm",
            ]),
            m = new T.Mesh(KB[kd](1).geo(), mat);
          if (/^k/.test(kd)) m.scale.setScalar(0.62);
          scene.add(m);
          const P = p2(paths);
          ecoWalk.push({
            m,
            P,
            s: r2() * P.L,
            v:
              (kd.length > 2 || kd === "fm" || kd === "cp" ? 1.7 : 2.4) *
              (0.8 + r2() * 0.5),
            d: r2() < 0.5 ? -1 : 1,
            o: (r2() - 0.5) * 1.4,
            ph: r2() * 7,
          });
        }
        for (const [x, z, fx, fz] of [
          [-318, -206, 1, 0],
          [-299, -213, -1, 0],
          [-308, -226, 0, 1],
          [-304, -244, 0, -1],
          [-309, -194, 0, -1],
        ]) {
          const m = new T.Mesh(
            KB[p2(["fam", "fw", "cp", "mk", "sg"])]().geo(),
            mat,
          );
          m.position.set(x, 0, z);
          m.rotation.y = Math.atan2(fx, fz);
          scene.add(m);
        }
      }
      /* ---------- Khalek City boundary wall ---------- */
      {
        const k = pairs(D.khalek),
          Wb = Bag(),
          wall = 0xefe2c6,
          cap = 0x8a2f27;
        let pil = 0;
        for (let i = 1; i < k.length; i++) {
          const a = k[i - 1],
            b = k[i],
            L = Math.hypot(b[0] - a[0], b[1] - a[1]),
            ux = (b[0] - a[0]) / L,
            uz = (b[1] - a[1]) / L,
            ry = Math.atan2(-uz, ux);
          for (let d = 1.6; d < L; d += 3.2) {
            const x = a[0] + ux * d,
              z = a[1] + uz * d;
            if (!clearOf(x, z, 1.2)) continue;
            Wb.add(bx(3.3, 3, 0.7), wall, x, 1.5, z, ry).add(
              bx(3.4, 0.4, 1),
              cap,
              x,
              3.2,
              z,
              ry,
            );
            if (pil++ % 5 === 0)
              Wb.add(bx(1, 3.8, 1), 0xd8c3a0, x, 1.9, z, ry).add(
                bx(1.2, 0.35, 1.2),
                cap,
                x,
                3.95,
                z,
                ry,
              );
          }
        }
        scene.add(new T.Mesh(Wb.geo(), holyMat));
      }
      /* ---------- river traffic ---------- */
      const rl = D.river.map(pairs);
      const turag = [...rl[2], ...rl[1]],
        karna = rl[0];
      function Path(p) {
        const len = [0];
        for (let i = 1; i < p.length; i++)
          len.push(
            len[i - 1] +
              Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]),
          );
        return {
          L: len[len.length - 1],
          at(s) {
            let i = 1;
            while (i < len.length - 1 && len[i] < s) i++;
            const a = p[i - 1],
              b = p[i],
              t = (s - len[i - 1]) / (len[i] - len[i - 1] || 1),
              dx = b[0] - a[0],
              dz = b[1] - a[1],
              l = Math.hypot(dx, dz) || 1;
            return [a[0] + dx * t, a[1] + dz * t, dx / l, dz / l];
          },
        };
      }
      const waterWidth = (x, z, nx, nz) => {
        let d = 0;
        while (d < 140 && wet(x + nx * (d + 3), z + nz * (d + 3))) d += 3;
        return d;
      };
      const boats = [];
      function sail(p, geo, count, speed, laneFrac, scale = 1) {
        const path = Path(p);
        let a = 0,
          b = path.L;
        while (a < b && Math.abs(path.at(a)[1]) > 650) a += 20;
        while (b > a && Math.abs(path.at(b)[1]) > 650) b -= 20;
        const tab = [];
        for (let s = 0; s <= path.L; s += 10) {
          const [x, z, dx, dz] = path.at(s),
            l = waterWidth(x, z, dz, -dx),
            r = waterWidth(x, z, -dz, dx);
          tab.push([(l - r) / 2, (l + r) / 2]);
        }
        for (let i = 0; i < count; i++) {
          const m = new T.Mesh(geo, mat);
          m.scale.setScalar(scale);
          scene.add(m);
          boats.push({
            m,
            path,
            tab,
            a,
            b,
            s: a + ((b - a) * (i + rnd() * 0.6)) / count,
            v: speed,
            f: laneFrac,
            ph: rnd() * 7,
          });
        }
      }
      sail(turag, mNouka(0x6b3f27), 8, 5, 0.4);
      sail(turag, mNouka(0x2f5d6b), 8, -4.2, 0.4);
      sail(turag, mNouka(0x8a3b2b), 5, 3.4, 0.12);
      sail(turag, mShip(0x2f3d52), 2, 3, 0.34, 0.85);
      sail(turag, mShip(0x37553f), 2, -2.6, 0.34, 0.85);
      sail(karna, mNouka(0x6b3f27), 5, 3.5, 0.3);
      sail(karna, mShip(0x4a3a52), 1, 2.4, 0.1, 0.8);
      /* bridge piers, kept out of the shipping lanes */
      {
        const track = [];
        for (const q of boats)
          for (let s = q.a; s < q.b; s += 4) {
            const [x, z, dx, dz] = q.path.at(s),
              i = Math.min(q.tab.length - 2, (s / 10) | 0),
              o = q.tab[i][0] + q.tab[i][1] * q.f * Math.sign(q.v);
            const px = x + dz * o,
              pz = z - dx * o;
            if (px < -500 && px > -880 && pz > -40 && pz < 230)
              track.push([px, pz]);
          }
        const done = [],
          bag = Bag();
        for (const r of raised) {
          const x = (r.a[0] + r.b[0]) / 2,
            z = (r.a[1] + r.b[1]) / 2,
            h = (r.ha + r.hb) / 2;
          if (
            h < 4 ||
            done.some((q) => Math.hypot(q[0] - x, q[1] - z) < 34) ||
            track.some((q) => Math.hypot(q[0] - x, q[1] - z) < 11)
          )
            continue;
          done.push([x, z]);
          bag.add(cy(2, 2.6, h - 1, 10), 0xb4ad9c, x, (h - 1) / 2, z);
        }
        scene.add(new T.Mesh(bag.geo(), mat));
      }
      /* moored boats along both banks */
      const shore = [];
      for (const r of water)
        for (let i = 1; i < r[0].length; i++) {
          const a = r[0][i - 1],
            b = r[0][i],
            dx = b[0] - a[0],
            dz = b[1] - a[1],
            L = Math.hypot(dx, dz);
          for (let t = 0; t < L; t += 3) {
            const x = a[0] + (dx * t) / L,
              z = a[1] + (dz * t) / L;
            if (x > -720 && x < -150 && Math.abs(z) < 470)
              shore.push([x, z, dx / L, dz / L]);
          }
        }
      const moored = [],
        ng = [
          mNouka(0x6b3f27),
          mNouka(0x2f5d6b),
          mNouka(0x8a3b2b),
          mNouka(0x4d5a2f),
        ],
        sg = [mShip(0x2f3d52), mShip(0x7a4a2a), mShip(0x37553f)];
      function moor(n, geos, half, wid, sc) {
        for (let k = 0, tries = 0; k < n && tries < 900; tries++) {
          const [x, z, dx, dz] = pick(shore);
          let nx = dz,
            nz = -dx;
          if (!wet(x + nx * 6, z + nz * 6)) {
            nx = -nx;
            nz = -nz;
          }
          const px = x + nx * wid,
            pz = z + nz * wid,
            l = half * sc;
          if (
            !wet(px, pz) ||
            !wet(px + dx * l, pz + dz * l) ||
            !wet(px - dx * l, pz - dz * l) ||
            moored.some(
              (q) => Math.hypot(q[0] - px, q[1] - pz) < q[2] + l * 0.75,
            ) ||
            D.r.some(
              (r) =>
                r.br &&
                pairs(r.p).some((p) => Math.hypot(p[0] - px, p[1] - pz) < 30),
            )
          )
            continue;
          const m = new T.Mesh(pick(geos), mat);
          m.position.set(px, 0, pz);
          m.rotation.y = Math.atan2(dx, dz) + (rnd() < 0.5 ? PI : 0);
          m.scale.setScalar(sc);
          scene.add(m);
          moored.push([px, pz, l * 0.75]);
          k++;
        }
      }
      moor(8, sg, 23, 8, 0.8);
      moor(46, ng, 8.5, 5, 0.9);

      /* ---------- Premium Hero Duo: আকাশ ও সজীব (Akash & Sojib) ---------- */
      const heroMat = new T.MeshLambertMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        emissive: 0x221c10,
      });

      function buildPremiumHero(cfg) {
        const root = new T.Group();
        /* Torso: high-contrast varsity/streetwear jacket + inner tee + gold collar/hem */
        const tb = Bag();
        tb.add(cy(0.41, 0.49, 1.52, 14), cfg.jacket, 0, 2.2, 0)
          .add(bx(0.34, 1.42, 0.5), cfg.tee, 0, 2.21, 0.21)
          .add(cy(0.43, 0.43, 0.22, 14), cfg.trim, 0, 2.88, -0.02)
          .add(cy(0.47, 0.5, 0.18, 14), cfg.trim, 0, 1.48, 0);
        /* crisp jacket lapels */
        for (const s of [-1, 1])
          tb.add(bx(0.14, 1.25, 0.08), cfg.trim, s * 0.2, 2.25, 0.44, 0, 0, -s * 0.08);
        if (cfg.sling) {
          /* stylish crossbody sling strap & pouch */
          tb.add(bx(0.15, 1.48, 0.58), 0xfbbf24, 0, 2.2, 0.03, 0, 0, 0.52)
            .add(bx(0.46, 0.54, 0.28), 0x78350f, -0.36, 1.72, -0.34);
        }
        const torsoMesh = new T.Mesh(tb.geo(), heroMat);
        root.add(torsoMesh);

        /* Articulated Head: sculpted face, styled modern hair, dark sunglasses */
        const head = new T.Group();
        head.position.set(0, 3.22, 0);
        const hb = Bag();
        hb.add(cy(0.16, 0.18, 0.34, 10), cfg.skin, 0, -0.18, 0)
          .add(sp(0.4, 14), cfg.skin, 0, 0.13, 0)
          /* sculpted modern quiff / layered hair */
          .add(sp(0.42, 14), cfg.hair, 0, 0.24, -0.06)
          .add(bx(0.6, 0.22, 0.48), cfg.hair, 0, 0.46, 0.07, 0, -0.18, cfg.hairTilt)
          /* sleek dark aviator sunglasses with gold bridge */
          .add(bx(0.26, 0.13, 0.09), 0x090d16, -0.16, 0.15, 0.38)
          .add(bx(0.26, 0.13, 0.09), 0x090d16, 0.16, 0.15, 0.38)
          .add(bx(0.66, 0.045, 0.1), 0xfbbf24, 0, 0.18, 0.37);
        head.add(new T.Mesh(hb.geo(), heroMat));
        root.add(head);

        /* Articulated Arms (contrasting varsity sleeves) + Watch + Tea Cup */
        const makeArm = (side) => {
          const arm = new T.Group();
          arm.position.set(side * 0.56, 2.8, 0);
          const ab = Bag();
          ab.add(sp(0.18, 10), cfg.sleeve, 0, -0.04, 0)
            .add(cy(0.145, 0.12, 1.06, 10), cfg.sleeve, 0, -0.56, 0)
            .add(cy(0.125, 0.125, 0.11, 10), cfg.trim, 0, -1.05, 0)
            .add(sp(0.12, 8), cfg.skin, 0, -1.18, 0);
          if (side === -1) {
            ab.add(cy(0.135, 0.135, 0.1, 10), 0xf59e0b, 0, -0.98, 0);
          }
          arm.add(new T.Mesh(ab.geo(), heroMat));
          let cup = null;
          if (side === 1) {
            const cb = Bag();
            cb.add(cy(0.14, 0.1, 0.3, 10), 0xfef3c7, 0, -1.18, 0.22)
              .add(cy(0.12, 0.12, 0.06, 10), 0xb45309, 0, -1.04, 0.22);
            cup = new T.Mesh(cb.geo(), heroMat);
            cup.visible = false;
            arm.add(cup);
          }
          root.add(arm);
          return { arm, cup };
        };
        const leftArm = makeArm(-1),
          rightArm = makeArm(1);

        /* Articulated Legs + Tailored Pants + Crisp White-Sole Sneakers */
        const makeLeg = (side) => {
          const leg = new T.Group();
          leg.position.set(side * 0.22, 1.44, 0);
          const lb = Bag();
          lb.add(cy(0.185, 0.145, 1.24, 10), cfg.pant, 0, -0.64, 0)
            .add(bx(0.29, 0.22, 0.52), cfg.shoe, 0, -1.31, 0.09)
            .add(bx(0.31, 0.09, 0.54), 0xffffff, 0, -1.41, 0.09);
          leg.add(new T.Mesh(lb.geo(), heroMat));
          root.add(leg);
          return leg;
        };
        const leftLeg = makeLeg(-1),
          rightLeg = makeLeg(1);

        /* Hero scale so both 3D characters are unmistakably visible & detailed */
        root.scale.setScalar(1.62);

        return {
          root,
          head,
          lArm: leftArm.arm,
          rArm: rightArm.arm,
          cup: rightArm.cup,
          lLeg: leftLeg,
          rLeg: rightLeg,
        };
      }

      const fullNet = network(() => true, false);
      const duoGrp = new T.Group();
      const akashRig = buildPremiumHero({
        jacket: 0x1d4ed8,
        sleeve: 0xf8fafc,
        tee: 0xffffff,
        trim: 0xfbbf24,
        pant: 0x1e293b,
        shoe: 0x2563eb,
        skin: 0xd0946a,
        hair: 0x171210,
        hairTilt: 0.12,
        sling: false,
      });
      const sojibRig = buildPremiumHero({
        jacket: 0xdc2626,
        sleeve: 0xfef3c7,
        tee: 0x111827,
        trim: 0xf59e0b,
        pant: 0x1f2937,
        shoe: 0xb91c1c,
        skin: 0xc68a60,
        hair: 0x1c1613,
        hairTilt: -0.1,
        sling: true,
      });
      akashRig.root.position.set(-1.15, 0, 0);
      sojibRig.root.position.set(1.15, 0, 0);
      duoGrp.add(akashRig.root, sojibRig.root);

      /* Premium Golden Ground Halo Ring, Spotlight & Floating Gem Beacon */
      const auraRing = new T.Mesh(
        new T.RingGeometry(2.15, 2.55, 36),
        new T.MeshBasicMaterial({
          color: 0xfbbf24,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.9,
        }),
      );
      auraRing.rotation.x = -PI / 2;
      auraRing.position.y = 0.1;
      const auraDisc = new T.Mesh(
        new T.CircleGeometry(2.15, 32),
        new T.MeshBasicMaterial({
          color: 0xf59e0b,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
        }),
      );
      auraDisc.rotation.x = -PI / 2;
      auraDisc.position.y = 0.08;
      const beaconGem = new T.Mesh(
        new T.OctahedronGeometry(0.45, 0),
        new T.MeshBasicMaterial({ color: 0xfde047 }),
      );
      beaconGem.position.y = 7.3;
      const duoLight = new T.PointLight(0xfff4d2, 0.85, 22);
      duoLight.position.set(0, 7.0, 1.5);
      /* invisible hit cylinder so clicking directly on Akash & Sojib in 3D works too */
      const duoHit = new T.Mesh(
        cy(2.8, 2.8, 7.2, 10),
        new T.MeshBasicMaterial({ visible: false }),
      );
      duoHit.position.y = 3.6;
      duoGrp.add(auraRing, auraDisc, beaconGem, duoLight, duoHit);
      scene.add(duoGrp);

      /* Smart BFS road-tour planner across the entire map */
      function nearestNetEdge(x, z) {
        let best = fullNet.starts[0],
          bestD = 1e9,
          bestProg = 0;
        for (const e of fullNet.starts) {
          const A = fullNet.pos[e.a],
            B = fullNet.pos[e.b],
            dx = B[0] - A[0],
            dz = B[1] - A[1],
            l2 = dx * dx + dz * dz || 1,
            t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / l2)),
            d = Math.hypot(A[0] + dx * t - x, A[1] + dz * t - z);
          if (d < bestD) {
            bestD = d;
            best = e;
            bestProg = t * e.len;
          }
        }
        return { e: best, d: bestProg };
      }
      function planDuoRoute(fromNode) {
        /* pick a scenic distant node across the focus area so they tour the whole map */
        const origin = fullNet.pos[fromNode] || [0, 0];
        let goalId = null;
        for (let tries = 0; tries < 25; tries++) {
          const cand = pick(fullNet.starts).b,
            P = fullNet.pos[cand];
          if (P && Math.hypot(P[0] - origin[0], P[1] - origin[1]) > 180) {
            goalId = cand;
            break;
          }
        }
        if (!goalId) return [];
        const prev = new Map([[fromNode, null]]),
          q = [fromNode];
        for (let qi = 0; qi < q.length && qi < 2200; qi++) {
          const u = q[qi];
          if (u === goalId) break;
          for (const ed of fullNet.adj[u] || []) {
            const p = fullNet.pos[ed.b];
            if (!prev.has(ed.b) && p && inFocus(p[0], p[1])) {
              prev.set(ed.b, ed);
              q.push(ed.b);
            }
          }
        }
        if (!prev.has(goalId)) return [];
        const route = [];
        for (let cur = goalId; cur && cur !== fromNode; ) {
          const ed = prev.get(cur);
          if (!ed) break;
          route.push(ed);
          cur = ed.a;
        }
        route.reverse();
        return route;
      }

      /* Fixed hangout coordinates:
       * 6:00 PM - 7:00 PM (18..19): Lyceum Coaching open front street [-45.0, -73.6] (camTheta faces front!)
       * 10:00 PM - 11:00 PM (22..23): In front of Saidul Bitish Tea Stall [-252.2, -15.0]
       */
      const DUO_SPOTS = {
        coaching: {
          x: -45.0,
          z: -73.6,
          h: 2.91,
          camTheta: 2.75,
        },
        tong: {
          x: -252.2,
          z: -15.0,
          h: 0.17,
          camTheta: 0.17,
        },
      };
      const initSnap = nearestNetEdge(-115, 10);
      const duo = {
        grp: duoGrp,
        hit: duoHit,
        x: -45.0,
        y: 0,
        z: -73.6,
        h: 0,
        e: initSnap.e,
        d: initSnap.d,
        route: [],
        v: 4.4,
        mode: "roam",
        camTheta: null,
      };

      function updateDuo(dt, timeSec, hour) {
        const wantMode =
          hour >= 18 && hour < 19
            ? "coaching"
            : hour >= 22 && hour < 23
              ? "tong"
              : "roam";

        if (wantMode !== duo.mode) {
          if (wantMode === "roam") {
            const snap = nearestNetEdge(duo.x, duo.z);
            duo.e = snap.e;
            duo.d = snap.d;
            duo.route = planDuoRoute(duo.e.b);
          }
          duo.mode = wantMode;
        }

        const prevX = duo.x,
          prevZ = duo.z;

        if (duo.mode === "coaching" || duo.mode === "tong") {
          const sp0 = DUO_SPOTS[duo.mode],
            swayX = Math.sin(timeSec * 0.7) * 0.25,
            swayZ = Math.cos(timeSec * 0.55) * 0.18;
          duo.x = sp0.x + swayX;
          duo.z = sp0.z + swayZ;
          duo.y = 0;
          duo.h = sp0.h;
          duo.camTheta = sp0.camTheta;

          /* Hangout / Adda pose: turned toward each other, chatting (and sipping cha at tong!) */
          const isTong = duo.mode === "tong";
          akashRig.cup.visible = isTong;
          sojibRig.cup.visible = isTong;
          akashRig.root.rotation.y = 0.52;
          sojibRig.root.rotation.y = -0.52;
          akashRig.root.position.y = 0;
          sojibRig.root.position.y = 0;
          for (const [rig, ph] of [
            [akashRig, 0],
            [sojibRig, 2.2],
          ]) {
            rig.lLeg.rotation.x = 0;
            rig.rLeg.rotation.x = 0;
            rig.lArm.rotation.x = Math.sin(timeSec * 2.4 + ph) * 0.22 - 0.15;
            if (isTong) {
              /* periodically lifting tea cup for a sip during adda */
              const sip = Math.max(0, Math.sin(timeSec * 1.1 + ph));
              rig.rArm.rotation.x = -0.75 - sip * 0.65;
            } else {
              rig.rArm.rotation.x = Math.cos(timeSec * 2.8 + ph) * 0.32 - 0.28;
            }
            rig.head.rotation.y = Math.sin(timeSec * 1.6 + ph) * 0.22;
          }
        } else {
          /* Roaming together across the whole map */
          duo.camTheta = null;
          akashRig.cup.visible = false;
          sojibRig.cup.visible = false;
          akashRig.root.rotation.y = 0;
          sojibRig.root.rotation.y = 0;

          let dist = duo.d + duo.v * dt;
          while (dist >= duo.e.len) {
            dist -= duo.e.len;
            if (!duo.route.length) duo.route = planDuoRoute(duo.e.b);
            let nextE = duo.route.shift();
            if (!nextE || nextE.a !== duo.e.b) {
              const opts = (fullNet.adj[duo.e.b] || []).filter(
                (ed) => ed.b !== duo.e.a && inFocus(fullNet.pos[ed.b][0], fullNet.pos[ed.b][1]),
              );
              nextE = opts.length ? pick(opts) : (fullNet.adj[duo.e.b] || [duo.e])[0];
              duo.route = [];
            }
            duo.e = nextE;
          }
          duo.d = Math.min(dist, duo.e.len);

          const A = fullNet.pos[duo.e.a],
            B = fullNet.pos[duo.e.b],
            k = duo.d / (duo.e.len || 1),
            ux = (B[0] - A[0]) / (duo.e.len || 1),
            uz = (B[1] - A[1]) / (duo.e.len || 1),
            sideOff = duo.e.w > 8 ? duo.e.w / 2 + 1.0 : duo.e.w * 0.34;
          duo.x = A[0] + (B[0] - A[0]) * k + uz * sideOff;
          duo.z = A[1] + (B[1] - A[1]) * k - ux * sideOff;
          duo.y = (hgt[duo.e.a] || 0) + ((hgt[duo.e.b] || 0) - (hgt[duo.e.a] || 0)) * k;
          const targetH = Math.atan2(ux, uz),
            dh = Math.atan2(Math.sin(targetH - duo.h), Math.cos(targetH - duo.h));
          duo.h += dh * Math.min(1, dt * 8 + 0.05);

          /* Smooth articulated walking gait for Akash & Sojib */
          for (const [rig, ph] of [
            [akashRig, 0],
            [sojibRig, 0.9],
          ]) {
            const sw = Math.sin(timeSec * 7.5 + ph);
            rig.lLeg.rotation.x = sw * 0.55;
            rig.rLeg.rotation.x = -sw * 0.55;
            rig.lArm.rotation.x = -sw * 0.45;
            rig.rArm.rotation.x = sw * 0.45;
            rig.root.position.y = Math.abs(sw) * 0.12;
            rig.head.rotation.y = Math.sin(timeSec * 1.4 + ph) * 0.14;
          }
        }

        duoGrp.position.set(duo.x, duo.y, duo.z);
        duoGrp.rotation.y = duo.h;

        /* Animate golden aura & floating gem beacon */
        const pulse = 1 + Math.sin(timeSec * 3.2) * 0.09;
        auraRing.scale.setScalar(pulse);
        auraRing.material.opacity = 0.65 + Math.sin(timeSec * 3.2) * 0.2;
        beaconGem.position.y = 7.2 + Math.sin(timeSec * 2.8) * 0.28;
        beaconGem.rotation.y = timeSec * 1.8;

        return [duo.x - prevX, duo.z - prevZ];
      }
