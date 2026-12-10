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
