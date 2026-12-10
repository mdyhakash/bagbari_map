      /* ---------- day and night ---------- */
      function glowTex() {
        const c = document.createElement("canvas");
        c.width = c.height = 64;
        const x = c.getContext("2d"),
          g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, "#fff");
        g.addColorStop(0.25, "#fff9");
        g.addColorStop(1, "#fff0");
        x.fillStyle = g;
        x.fillRect(0, 0, 64, 64);
        return new T.CanvasTexture(c);
      }
      const glow = glowTex();
      const lights = (arr, color, size, opacity) => {
        const q = new T.BufferGeometry();
        q.setAttribute("position", new T.BufferAttribute(arr, 3));
        const p = new T.Points(
          q,
          new T.PointsMaterial({
            map: glow,
            color,
            size,
            opacity,
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        );
        p.frustumCulled = false;
        p.visible = false;
        scene.add(p);
        return p;
      };
      const lampAt = [];
      for (const r of D.r) {
        if (thin(r.k)) continue;
        const p = pairs(r.p),
          gap = big(r.k) ? 34 : 46;
        let carry = gap / 2;
        for (let i = 1; i < p.length; i++) {
          const a = p[i - 1],
            b = p[i],
            dx = b[0] - a[0],
            dz = b[1] - a[1],
            L = Math.hypot(dx, dz);
          let d = carry;
          for (; d < L; d += gap) {
            const x = a[0] + (dx * d) / L + ((dz / L) * r.w) / 2,
              z = a[1] + (dz * d) / L - ((dx / L) * r.w) / 2,
              y = r.h[i - 1] + ((r.h[i] - r.h[i - 1]) * d) / L;
            if (inFocus(x, z) || big(r.k)) lampAt.push(x, 6 + y, z);
          }
          carry = d - L;
        }
      }
      const lamps = lights(new Float32Array(lampAt), 0xffc66b, 17, 0.8);
      const cars = agents.filter((a) => !a.roam),
        headArr = new Float32Array(cars.length * 3),
        heads = lights(headArr, 0xfff1c4, 8, 0.95);
      const boatArr = new Float32Array(boats.length * 3),
        boatLamps = lights(boatArr, 0xffb04a, 13, 0.95);
      let night = false,
        mix = 0,
        manualMode = false;
      function getMapHour() {
        const now = new Date();
        return now.getHours() + now.getMinutes() / 60;
      }
      const PHASES = {
        sokal: {
          label: "সকাল",
          night: false,
          glow: 0,
          hemiI: 0.75,
          sunI: 0.55,
          sunPos: [350, 320, 200],
          sky: 0xdcebf7,
          hemiC: 0xfff8ef,
          hemiG: 0xb7b298,
          sunC: 0xfff0d4,
          groundC: 0xf7f9fc,
          apronC: 0xe3dec8,
          win0: 0x4d5250,
          win1: 0x4d5250,
          holyE: 0x000000,
        },
        dupur: {
          label: "দুপুর",
          night: false,
          glow: 0,
          hemiI: 0.82,
          sunI: 0.65,
          sunPos: [-150, 600, 150],
          sky: SKY,
          hemiC: 0xffffff,
          hemiG: 0xb7a98a,
          sunC: 0xfff2dc,
          groundC: 0xffffff,
          apronC: 0xe0d9bf,
          win0: 0x4d5250,
          win1: 0x4d5250,
          holyE: 0x000000,
        },
        bikal: {
          label: "বিকাল",
          night: false,
          glow: 0.15,
          hemiI: 0.68,
          sunI: 0.55,
          sunPos: [-420, 260, 220],
          sky: 0xf2d7b6,
          hemiC: 0xffe6c7,
          hemiG: 0xa68c6e,
          sunC: 0xffcf96,
          groundC: 0xffe9d2,
          apronC: 0xd6c2a5,
          win0: 0x6b604e,
          win1: 0x4d5250,
          holyE: 0x1a1208,
        },
        sondha: {
          label: "সন্ধ্যা",
          night: true,
          glow: 0.7,
          hemiI: 0.55,
          sunI: 0.3,
          sunPos: [-500, 110, 250],
          sky: 0x3b3556,
          hemiC: 0xb896c8,
          hemiG: 0x3a2e42,
          sunC: 0xff8c5a,
          groundC: 0x7b6d8f,
          apronC: 0x5c526e,
          win0: 0xffd476,
          win1: 0x262942,
          holyE: 0x382814,
        },
        raat: {
          label: "রাত",
          night: true,
          glow: 1,
          hemiI: 0.5,
          sunI: 0.2,
          sunPos: [-300, 500, 250],
          sky: 0x111830,
          hemiC: 0x8fa0d8,
          hemiG: 0x232338,
          sunC: 0x9db4ff,
          groundC: 0x4c5780,
          apronC: 0x434a64,
          win0: 0xffd476,
          win1: 0x1a2136,
          holyE: 0x4a3a1c,
        },
      };
      for (const k of Object.keys(PHASES)) {
        const p = PHASES[k];
        p.colors = [
          [scene.background, p.sky],
          [scene.fog.color, p.sky],
          [hemi.color, p.hemiC],
          [hemi.groundColor, p.hemiG],
          [sun.color, p.sunC],
          [ground.material.color, p.groundC],
          [apron.material.color, p.apronC],
          [winMat[0].color, p.win0],
          [winMat[1].color, p.win1],
          [holyMat.emissive, p.holyE],
          [heroMat.emissive, p.night ? 0x3b2f1e : 0x100c05],
        ].map(([c, hex]) => [c, new T.Color(hex)]);
        p.sunVec = new T.Vector3(...p.sunPos);
      }
      let activePhase = PHASES.dupur;
      const glows = [lamps, heads, boatLamps].map((p) => [
        p,
        p.material.opacity,
      ]);
      function paintPhase(p, alpha) {
        for (const [c, target] of p.colors) c.lerp(target, alpha);
        hemi.intensity += (p.hemiI - hemi.intensity) * alpha;
        sun.intensity += (p.sunI - sun.intensity) * alpha;
        sun.position.lerp(p.sunVec, alpha);
        mix += (p.glow - mix) * alpha;
        for (const [pt, o] of glows) {
          pt.visible = mix > 0.01;
          pt.material.opacity = o * mix;
        }
      }
      function getPhaseByHour(h) {
        if (h >= 5 && h < 12) return PHASES.sokal;
        if (h >= 12 && h < 16) return PHASES.dupur;
        if (h >= 16 && h < 18) return PHASES.bikal;
        if (h >= 18 && h < 20) return PHASES.sondha;
        return PHASES.raat;
      }
      function updateClock() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });
        const autoPhase = getPhaseByHour(now.getHours());
        if (!manualMode && activePhase !== autoPhase) {
          activePhase = autoPhase;
        }
        if (!manualMode && night !== activePhase.night) {
          setNight(activePhase.night, true);
        }
        const label = manualMode
          ? night
            ? "রাত · ম্যানুয়াল ↺"
            : "দিন · ম্যানুয়াল ↺"
          : activePhase.label;
        $("clock").textContent = `${timeStr} · ${label}`;
      }
      function setNight(v, fromClock = false) {
        if (!fromClock) {
          manualMode = true;
          activePhase = v ? PHASES.raat : PHASES.dupur;
        }
        night = v;
        document.body.classList.toggle("night", v);
        face("mode", v ? "sun" : "moon", v ? "দিন" : "রাত");
        if (!fromClock) updateClock();
      }
      $("mode").onclick = () => setNight(!night);
      $("clock").onclick = () => {
        if (manualMode) {
          manualMode = false;
          const autoPhase = getPhaseByHour(new Date().getHours());
          activePhase = autoPhase;
          setNight(autoPhase.night, true);
          updateClock();
        }
      };
      updateClock();
      paintPhase(activePhase, 1);
      setInterval(updateClock, 1000);
