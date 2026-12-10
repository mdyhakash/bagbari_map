      /* ---------- animation ---------- */
      /* move the camera along an arc: eased for fly-to, damped for wheel and buttons */
      const sa = new T.Spherical(),
        sb = new T.Spherical(),
        tv = new T.Vector3();
      function ease(dt) {
        const g = goal;
        let k,
          A = ctl.target,
          P = cam.position;
        if (g.from) {
          g.u = Math.min(1, g.u + dt / (still ? 0.001 : g.dur));
          const u = g.u;
          k = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
          A = g.from.t;
          P = g.from.p;
        } else k = still ? 1 : 1 - Math.exp(-dt * 9);
        sa.setFromVector3(tv.copy(P).sub(A));
        sb.setFromVector3(tv.copy(g.p).sub(g.t));
        const th =
            sa.theta +
            Math.atan2(
              Math.sin(sb.theta - sa.theta),
              Math.cos(sb.theta - sa.theta),
            ) *
              k,
          r = sa.radius * Math.pow(sb.radius / sa.radius, k),
          phi = sa.phi + (sb.phi - sa.phi) * k;
        ctl.target.lerpVectors(A, g.t, k);
        cam.position.setFromSphericalCoords(r, phi, th).add(ctl.target);
        if (g.from ? g.u >= 1 : cam.position.distanceTo(g.p) < 0.3) goal = null;
      }
      function step(a, dt) {
        let d = a.d + a.v * a.k * dt;
        while (d >= a.e.len) {
          d -= a.e.len;
          let next = a.net.adj[a.e.b].filter((e) => e.b !== a.e.a);
          if (a.roam || a.net !== main) {
            const f = next.filter((e) => {
              const q = a.net.pos[e.b];
              return inFocus(q[0], q[1]);
            });
            next = f.length ? f : a.net.adj[a.e.b].filter((e) => e.b === a.e.a);
          }
          if (!next.length) {
            if (a.net === main) {
              a.leaving = true;
              d = a.e.len;
              break;
            }
            next = a.net.adj[a.e.b];
          }
          a.e = pick(next);
        }
        a.d = Math.min(d, a.e.len);
      }
      const clock = new T.Clock(),
        v = new T.Vector3(),
        still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let t = 0,
        first = true;
      function frame() {
        const real = Math.min(clock.getDelta(), 0.05),
          dt = still ? 0 : real;
        t += dt;
        paintPhase(activePhase, still ? 1 : Math.min(1, real * 2.5));
        near.clear();
        for (const a of agents)
          if (!a.roam && a.grow > 0 && !(night && a.rest)) {
            const k = key(a.x, a.z);
            (near.get(k) || near.set(k, []).get(k)).push(a);
          }
        let w = 0;
        for (const a of agents) {
          const gone = night && a.rest;
          if (!a.roam) {
            const want = gone ? 1 : gapFactor(a);
            a.k =
              want < (a.k ?? 1)
                ? want
                : (a.k ?? 1) + (want - (a.k ?? 1)) * Math.min(1, dt * 3);
            a.wait = a.k < 0.06 ? a.wait + dt : Math.min(0, a.wait + dt);
            if (a.wait > 3.5) a.leaving = true;
            /* a stuck or finished vehicle fades out and rejoins somewhere clear */
            if (a.leaving) {
              a.grow = Math.max(0, a.grow - dt * 2.5);
              a.k = 0;
              if (a.grow === 0 && relocate(a)) {
                a.leaving = false;
                a.wait = 0;
              }
            } else if (a.wait >= 0 && a.grow < 1) {
              if (a.grow > 0 || free(a)) a.grow = Math.min(1, a.grow + dt * 2);
              else a.leaving = true;
            }
          } else {
            a.k = 1;
            if (a.leaving) {
              relocate(a);
              a.leaving = false;
            }
          }
          if (a.grow > 0 && !a.leaving) step(a, dt);
          const target = a.off(a) * (a.roam ? a.side : 1);
          a.o += (target - a.o) * Math.min(1, dt * 3);
          place(a);
          const face = Math.atan2(a.ux, a.uz),
            dh = Math.atan2(Math.sin(face - a.h), Math.cos(face - a.h));
          a.h += dh * Math.min(1, dt * 7 + (first ? 1 : 0));
          const swing = Math.sin(t * 9 + a.ph),
            size = gone ? 0 : a.scale * a.grow,
            { x, z, y } = a;
          dm.position.set(x, y + (a.roam ? Math.abs(swing) * 0.15 : 0), z);
          dm.rotation.set(-a.slope, a.h, 0, "YXZ");
          dm.scale.setScalar(size);
          dm.updateMatrix();
          a.m.setMatrixAt(a.i, dm.matrix);
          if (a.roam && !a.nolegs)
            for (const s of [-1, 1]) {
              const rx = Math.cos(a.h) * 0.22 * s * size,
                rz = -Math.sin(a.h) * 0.22 * s * size;
              dm.position.set(x + rx, y + 1.3 * size, z + rz);
              dm.rotation.set(swing * 0.55 * s, a.h, 0, "YXZ");
              dm.updateMatrix();
              legs.setMatrixAt(w++, dm.matrix);
            }
        }
        cars.forEach((a, i) => {
          const gone = night && a.rest,
            f = a.net === main ? 5 : 2.6;
          headArr[i * 3] = a.x + Math.sin(a.h) * f;
          headArr[i * 3 + 1] = gone || a.grow < 0.5 ? -50 : 2.2 + a.y;
          headArr[i * 3 + 2] = a.z + Math.cos(a.h) * f;
        });
        heads.geometry.attributes.position.needsUpdate = true;
        groups.forEach((m) => (m.instanceMatrix.needsUpdate = true));
        legs.count = Math.max(1, w);
        legs.instanceMatrix.needsUpdate = true;
        first = false;
        for (const q of boats) {
          q.s += q.v * dt;
          if (q.s > q.b) q.s = q.a;
          if (q.s < q.a) q.s = q.b;
          const [x, z, dx, dz] = q.path.at(q.s),
            i = Math.min(q.tab.length - 2, (q.s / 10) | 0),
            k = q.s / 10 - i,
            mid = q.tab[i][0] * (1 - k) + q.tab[i + 1][0] * k,
            hw = q.tab[i][1] * (1 - k) + q.tab[i + 1][1] * k,
            o = mid + hw * q.f * Math.sign(q.v);
          q.m.position.set(
            x + dz * o,
            Math.sin(t * 1.8 + q.ph) * 0.2,
            z - dx * o,
          );
          q.m.rotation.set(
            0,
            Math.atan2(dx * q.v, dz * q.v),
            Math.sin(t * 1.3 + q.ph) * 0.025,
          );
        }
        boats.forEach((q, i) => {
          boatArr[i * 3] = q.m.position.x;
          boatArr[i * 3 + 1] = 6;
          boatArr[i * 3 + 2] = q.m.position.z;
        });
        boatLamps.geometry.attributes.position.needsUpdate = true;
        for (const q of players) {
          const u = t * q.speed + q.phase,
            lx = Math.cos(u) * q.rx,
            lz = Math.sin(u * (q.ball ? 1.7 : 1)) * q.rz,
            c = Math.cos(q.a),
            s = Math.sin(q.a);
          const x = q.x + lx * c + lz * s,
            z = q.z - lx * s + lz * c,
            dx = x - q.p.position.x,
            dz = z - q.p.position.z;
          q.p.position.set(
            x,
            q.ball
              ? 1 + Math.abs(Math.sin(t * 5)) * 1.6
              : 0.45 + Math.abs(Math.sin(t * 8 + q.phase)) * 0.15,
            z,
          );
          if (dx || dz) q.p.rotation.y = Math.atan2(dx, dz);
          q.p.visible = !night || q.phase < 1.4;
        }
        try {
          for (const q of barrierArms) {
            const u = (t * 0.11 + q.ph) % 1;
            q.arm.rotation.z = (u < 0.28 ? Math.sin((u / 0.28) * PI) : 0) * 1.3;
          }
          for (const q of ecoWalk) {
            q.s += q.v * dt * q.d;
            if (q.s > q.P.L) {
              q.s = q.P.L;
              q.d = -1;
            } else if (q.s < 0) {
              q.s = 0;
              q.d = 1;
            }
            const [x, z, dx, dz] = q.P.at(q.s);
            q.m.position.set(
              x + dz * q.o,
              Math.abs(Math.sin(t * 9 + q.ph)) * 0.12,
              z - dx * q.o,
            );
            q.m.rotation.y = Math.atan2(dx * q.d, dz * q.d);
            q.m.visible = !night || q.ph < 2.2;
          }

          /* ---------- Akash & Sojib schedule + live landmark tracking ---------- */
          const curHour = getMapHour();
          const [ddx, ddz] = updateDuo(dt, t, curHour);
          duoLabel.v.set(duo.x, duo.y + 8.6, duo.z);
          if (followDuo) {
            if (goal) {
              goal.t.x += ddx;
              goal.t.z += ddz;
              goal.p.x += ddx;
              goal.p.z += ddz;
            } else {
              ctl.target.x += ddx;
              ctl.target.z += ddz;
              cam.position.x += ddx;
              cam.position.z += ddz;
            }
          }

          /* ---------- বাগবাড়ি কাবাব (opens strictly at real-time 7 PM) ---------- */
          const kababOpen = curHour >= 19 || curHour < 1;
          for (const ks of kababShops) {
            ks.openGrp.visible = kababOpen;
            ks.closedGrp.visible = !kababOpen;
            if (kababOpen) {
              const flk = 0.5 + 0.5 * Math.sin(t * 11.3);
              ks.emberMat.color.setRGB(1, 0.22 + flk * 0.22, 0.04);
              ks.chef1.rotation.y = Math.sin(t * 2.5) * 0.28;
              for (const c of ks.crowd) {
                c.m.position.y = Math.abs(Math.sin(t * 3.2 + c.ph)) * 0.06;
                c.m.rotation.y = c.ry + Math.sin(t * 1.5 + c.ph) * 0.22;
              }
              for (const sm of ks.smoke) {
                const u = ((t * 0.55 + sm.ph) % 1 + 1) % 1;
                sm.m.position.set(
                  sm.ox + Math.sin(t * 1.8 + sm.ph) * 0.28,
                  1.75 + u * 3.1,
                  sm.oz + Math.cos(t * 1.4 + sm.ph) * 0.18,
                );
                sm.m.scale.setScalar(0.65 + u * 0.95);
              }
            }
          }

          /* ---------- ডিসেন্ট হেয়ার সেলুন spinning barber pole ---------- */
          for (const bp of barberPoles) bp.rotation.y = t * 2.8;

          /* ---------- সাইদুল বিটিশ চায়ের দোকান rising kettle steam ---------- */
          for (const ts of tongStalls) {
            for (const sm of ts.steam) {
              const u = ((t * 0.7 + sm.ph) % 1 + 1) % 1;
              sm.m.position.set(
                sm.ox + Math.sin(t * 2.2 + sm.ph) * 0.14,
                2.82 + u * 1.65,
                sm.oz + Math.cos(t * 1.9 + sm.ph) * 0.1,
              );
              sm.m.scale.setScalar(0.55 + u * 0.85);
            }
          }

          /* ---------- গাবতলী গরুর হাট subtle lifelike animal idle motion ---------- */
          const dirtyIm = new Set();
          for (const ha of haatAnimals) {
            const sway = Math.sin(t * 1.6 + ha.ph) * 0.032,
              breathe = 1 + Math.sin(t * 2.3 + ha.ph) * 0.012;
            dm.position.set(ha.x, 0, ha.z);
            dm.rotation.set(sway * 0.45, ha.ry + sway, 0, "YXZ");
            dm.scale.set(ha.sc * breathe, ha.sc, ha.sc * breathe);
            dm.updateMatrix();
            ha.im.setMatrixAt(ha.idx, dm.matrix);
            dirtyIm.add(ha.im);
          }
          dirtyIm.forEach((im) => (im.instanceMatrix.needsUpdate = true));
        } catch (e) {
          console.error(e);
        }
        if (goal) ease(real);
        ctl.update();
        /* stay over the map */
        const cx = Math.max(-780, Math.min(780, ctl.target.x)),
          cz = Math.max(-460, Math.min(460, ctl.target.z));
        cam.position.x += cx - ctl.target.x;
        cam.position.z += cz - ctl.target.z;
        ctl.target.x = cx;
        ctl.target.z = cz;
        R.render(scene, cam);
        const used = [];
        for (const l of labels) {
          v.copy(l.v).project(cam);
          const x = ((v.x + 1) * VW()) / 2,
            y = ((1 - v.y) * VH()) / 2,
            wd = l.go.textContent.length * 6 + 20;
          const show =
            (!hide || l.own) &&
            v.z < 1 &&
            Math.abs(v.x) < 1.1 &&
            Math.abs(v.y) < 1.1 &&
            (l.own ||
              l.vip ||
              !used.some(
                (u) =>
                  Math.abs(u[0] - x) < (u[2] + wd) / 2 &&
                  Math.abs(u[1] - y) < 24,
              ));
          l.b.style.opacity = show ? 1 : 0;
          l.b.style.visibility = v.z < 1 ? "" : "hidden";
          l.b.style.visibility = show ? "" : "hidden";
          if (show) used.push([x, y, wd]);
          l.b.style.transform = `translate(-50%,-100%) translate(${x}px,${y}px)`;
        }
      }
      window.check = () => {
        let bad = 0,
          list = agents.filter((a) => !a.roam && a.grow > 0.9 && !a.leaving);
        for (let i = 0; i < list.length; i++)
          for (let j = i + 1; j < list.length; j++) {
            const a = list[i],
              b = list[j];
            if (
              Math.abs(a.y - b.y) < 5 &&
              Math.hypot(a.x - b.x, a.z - b.z) <
                (Math.min(a.len + b.len, a.wid + b.wid) / 2) * 0.8
            )
              bad++;
          }
        return [bad, list.length];
      };
      window.sim = (n) => {
        for (let i = 0; i < n; i++) {
          clock.getDelta = () => 0.05;
          frame();
        }
      };
      window.night = setNight;
      window.cam = cam;
      window.view = (x, z, d, h) => {
        ctl.target.set(x, 0, z);
        cam.position.set(x, h, z + d);
      };
      let n = 0,
        since = performance.now();
      (function loop() {
        requestAnimationFrame(loop);
        frame();
        if (++n === 90) {
          const fps = 90000 / (performance.now() - since);
          if (fps < 34 && R.getPixelRatio() > 1) {
            R.setPixelRatio(Math.max(1, R.getPixelRatio() - 0.5));
            R.setSize(VW(), VH());
          }
          n = 0;
          since = performance.now();
        }
      })();
