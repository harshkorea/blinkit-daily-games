function season() {
  shelf();
  modal(
    "Choose your weather",
    "<p>Clap with both hands to pop balloons. Sweep with one open palm to clear the view.</p>",
    ["☀ Clear sky", "☂ Rainy", "❄ Winter"].map((s, i) => [
      "<div class=season>" +
        s +
        "<small>" +
        [
          "No obstacles. Just clap.",
          "Wipe away mist and drops.",
          "Sweep away frost and snow.",
        ][i] +
        "</small></div>Play →",
      () => setup(i),
    ]),
  );
  $(".close").onclick = home;
}
let tracker;
function setup(mode) {
  modal(
    "Balloon Blast",
    "<p>Camera tracks your hands. Microphone detects claps. Video and audio stay on this device.</p><p>Gold +30 · Black −10 · Other colours +10</p>",
    [
      ["Allow camera & microphone", () => blast(mode, true)],
      ["Play by touch or mouse", () => blast(mode, false)],
      ["Back", route],
    ],
  );
  $(".close").onclick = home;
}
async function blast(mode, live) {
  let id = session,
    media,
    ac,
    an,
    audio,
    raf,
    score = 0,
    popped = 0,
    left = 60,
    objects = [],
    last = performance.now(),
    spawn = 0,
    weather = 0,
    wiped = 0,
    started = false,
    activeFrame = true,
    clapped = -1e4,
    spread = 0,
    handTime = 0,
    prevWide = 0,
    clapPos,
    lastPop = -1000,
    lastDetect = 0,
    level = 0.02,
    practice = false;
  function stop() {
    activeFrame = false;
    media?.getTracks().forEach((t) => t.stop());
    if (ac && ac.state !== "closed") ac.close();
    cancelAnimationFrame(raf);
    document.onvisibilitychange = null;
  }
  clean = stop;
  main.innerHTML =
    "<div id=stage><video playsinline muted autoplay></video><div id=sky></div><canvas id=fog></canvas><div class=hud><strong id=points>0 · 0 popped</strong><strong class=selected id=clock>01:00</strong><button id=pause>Ⅱ Pause</button></div><div class=prompt id=status aria-live=polite></div></div>";
  let stage = $("#stage"),
    v = $("video"),
    fog = $("#fog"),
    ctx = fog.getContext("2d"),
    skyEl = $("#sky"),
    width = stage.clientWidth,
    height = stage.clientHeight;
  fog.width = width;
  fog.height = height;
  let previousWipe,
    dirty = false;
  function wipe(x, y) {
    if (!dirty || paused) return;
    const changed =
      !previousWipe || Math.hypot(previousWipe.x - x, previousWipe.y - y) > 13;
    if (changed) {
      const R = Math.max(76, width * 0.105);
      const covered = [
        [0, 0],
        [0.85, 0],
        [-0.85, 0],
        [0, 0.85],
        [0, -0.85],
        [0.6, 0.6],
        [-0.6, -0.6],
        [0.6, -0.6],
        [-0.6, 0.6],
      ].some(
        ([dx, dy]) =>
          ctx.getImageData(x + dx * R, y + dy * R, 1, 1).data[3] > 8,
      );
      if (covered && previousWipe) fx.play(mode === 2 ? "snow" : "rain");
      previousWipe = { x, y };
    }
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, Math.max(76, width * 0.105), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    wiped = performance.now();
  }
  stage.onpointermove = (e) => {
    if (!live && e.buttons && mode) {
      let a = stage.getBoundingClientRect();
      wipe(e.clientX - a.left, e.clientY - a.top);
    }
  };
  function mist() {
    dirty = true;
    previousWipe = null;
    ctx.fillStyle = mode === 2 ? "#e9f5ff35" : "#c2d7ed32";
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = "#000000ca";
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = "#ffffffaa";
      ctx.beginPath();
      let x = Math.random() * width,
        y = Math.random() * height;
      ctx.ellipse(
        x,
        y,
        Math.random() * 4 + 2,
        mode === 2 ? 5 : 11,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      if (mode === 2) {
        ctx.beginPath();
        ctx.arc(x, height, Math.random() * 80, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    status(
      live ? "Sweep one open palm to clear" : "Drag across the mist to clear",
    );
  }
  function add(x, y, test = false) {
    let p = Math.random(),
      val = test ? 10 : p < 0.13 ? -10 : p < 0.31 ? 30 : 10,
      b = document.createElement("button"),
      d = Math.min(width * 0.16, 115);
    b.className = "orb";
    b.style.backgroundColor =
      val < 0 ? I : val === 30 ? sun : shuffle([red, pink, blue, leaf])[0];
    b.textContent = val > 0 ? "+" + val : val;
    b.style.width = d + "px";
    skyEl.append(b);
    let o = {
      x,
      y,
      d,
      b,
      val,
      speed: test
        ? 0
        : height *
          (0.1 + Math.random() * 0.065) *
          (Math.random() < 0.22 ? 1.7 : 1),
      phase: Math.random() * 6,
    };
    objects.push(o);
    if (!live) b.onclick = () => pop(o);
  }
  function remove(o) {
    objects = objects.filter((z) => z !== o);
    o.b.remove();
  }
  function pop(o) {
    if (paused || !objects.includes(o)) return;
    fx.play("pop");
    remove(o);
    let burst = document.createElement("strong");
    burst.className = "burst";
    burst.textContent = "✦ " + o.b.textContent;
    burst.style.left = o.x + "px";
    burst.style.top = o.y + "px";
    stage.append(burst);
    setTimeout(() => burst.remove(), 680);
    if (!started) {
      practice = true;
      status("Nice! Starting now…");
      setTimeout(() => {
        if (activeFrame) {
          started = true;
          status(live ? "Clap over a balloon" : "Tap a balloon");
        }
      }, 950);
      return;
    }
    score += o.val;
    popped++;
    $("#points").textContent = score + " · " + popped + " popped";
    if (mode && popped % 3 === 0) mist();
  }
  function finish() {
    stop();
    done();
    let best = Math.max(score, get("bestBlast", 0));
    save("bestBlast", best);
    modal(
      "Round complete",
      "<h2>" +
        score +
        " points</h2><p>" +
        popped +
        " popped · Best " +
        best +
        "</p>",
      [
        ["Play again", route],
        ["All games", home],
      ],
    );
    $(".close").onclick = home;
  }
  function pause() {
    fx.hush();
    if (!activeFrame || paused) return;
    modal("Paused", "<p>Take a break.</p>", [
      [
        "Resume",
        () => {
          last = performance.now();
        },
      ],
      ["Exit", home],
    ]);
  }
  $("#pause").onclick = pause;
  document.onvisibilitychange = () => {
    if (document.hidden) pause();
  };
  function fail() {
    if (id !== session || !activeFrame) return;
    stop();
    modal(
      "Camera mode unavailable",
      "<p>Check camera and microphone permissions, lighting and browser support, or play without them.</p>",
      [
        ["Touch mode", () => blast(mode, false)],
        ["Back", route],
      ],
    );
    $(".close").onclick = home;
  }
  if (live)
    try {
      status("Preparing camera and hand tracking…");
      ac = new AudioContext();
      await ac.resume();
      media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 } },
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      if (!activeFrame) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      v.srcObject = media;
      await v.play();
      an = ac.createAnalyser();
      an.fftSize = 2048;
      audio = new Float32Array(an.fftSize);
      ac.createMediaStreamSource(media).connect(an);
      let { HandLandmarker, FilesetResolver } =
        await import("./vision/vision_bundle.mjs");
      tracker ??= await HandLandmarker.createFromOptions(
        await FilesetResolver.forVisionTasks("./vision"),
        {
          baseOptions: { modelAssetPath: "./vision/hand.task" },
          runningMode: "VIDEO",
          numHands: 2,
        },
      );
      if (!activeFrame) return;
    } catch (e) {
      console.warn(e);
      fail();
      return;
    }
  status(
    live
      ? "Practice • Clap with the balloon between your hands"
      : "Practice • Tap the balloon to start",
  );
  add(width / 2, height * 0.43, true);
  function detect(now) {
    an.getFloatTimeDomainData(audio);
    let peak = 0;
    for (let x of audio) peak = Math.max(peak, Math.abs(x));
    if (peak > Math.max(0.073, level * 2.3)) clapped = now;
    level = 0.95 * level + 0.05 * peak;
    if (now - lastDetect > 50) {
      lastDetect = now;
      let hands = tracker.detectForVideo(v, now).landmarks;
      let scale = Math.max(width / v.videoWidth, height / v.videoHeight);
      function pt(l) {
        return [
          width / 2 + (0.5 - l.x) * v.videoWidth * scale,
          height / 2 + (l.y - 0.5) * v.videoHeight * scale,
        ];
      }
      let palms = hands.map((h) => pt(h[9]));
      if (
        hands.length === 1 &&
        mode &&
        [8, 12, 16, 20].every((j) => hands[0][j].y < hands[0][j - 2].y) &&
        Math.abs(hands[0][5].x - hands[0][17].x) > 0.035
      )
        wipe(...palms[0]);
      if (hands.length === 2) {
        let [[x, y], [u, z]] = palms,
          dist = Math.hypot(x - u, y - z),
          limit = Math.max(85, Math.min(165, width * 0.16));
        if (dist > limit * 1.3) {
          prevWide = now;
          spread = dist;
        }
        if (dist < limit && spread > dist * 1.5 && now - prevWide < 1100) {
          handTime = now;
          clapPos = [(x + u) / 2, (y + z) / 2];
          spread = 0;
        }
      }
    }
    if (
      clapPos &&
      now - handTime < 300 &&
      now - clapped < 300 &&
      now - lastPop > 420
    ) {
      let [x, y] = clapPos,
        dist = (o) => Math.hypot(o.x - x, o.y - y),
        o = objects.slice().sort((a, b) => dist(a) - dist(b))[0];
      if (o && dist(o) < Math.max(o.d * 1.12, 80)) {
        pop(o);
        lastPop = now;
      }
      clapPos = null;
    }
  }
  function frame(now) {
    if (!activeFrame) return;
    if (stage.clientWidth !== width || stage.clientHeight !== height) {
      let w = stage.clientWidth,
        h = stage.clientHeight;
      objects.forEach((o) => {
        o.x *= w / width;
        o.y *= h / height;
      });
      width = fog.width = w;
      height = fog.height = h;
    }
    let dt = Math.max(0, Math.min(0.5, (now - last) / 1000));
    last = now;
    if (!paused) {
      if (live)
        try {
          detect(now);
        } catch (e) {
          fail();
          return;
        }
      if (started) {
        const before = Math.ceil(left);
        left -= dt;
        if (left > 0 && Math.ceil(left) !== before) fx.play("tick");
        if (left <= 0) {
          finish();
          return;
        }
        $("#clock").textContent =
          Math.ceil(left) === 60
            ? "01:00"
            : "00:" + String(Math.ceil(left)).padStart(2, "0");
        spawn -= dt;
        if (spawn <= 0) {
          let count = Math.min(
            5 - objects.length,
            1 + Math.floor(Math.random() ** 1.5 * 5),
          );
          for (let j = 0; j < count; j++)
            add(
              (width * (j + 0.2 + 0.6 * Math.random())) / count,
              height + 60 + Math.random() * 95,
            );
          spawn = 1.6 + Math.random() * 2.4;
        }
        if (mode) {
          weather += dt;
          if (weather > 7) {
            mist();
            weather = 0;
          }
          if (now - wiped < 600) status("Keep sweeping!");
        }
      }
      for (let o of objects) {
        o.y -= o.speed * dt;
        if (o.speed)
          o.x = Math.min(
            width - o.d / 2,
            Math.max(o.d / 2, o.x + dt * 42 * Math.sin(now / 900 + o.phase)),
          );
        o.b.style.transform =
          "translate(-50%,-50%) translate(" + o.x + "px," + o.y + "px)";
        if (o.y < -150) remove(o);
      }
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}
window.addEventListener("pagehide", () => clean());
