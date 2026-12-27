function season() {
  shelf();
  modal(
    "Choose your weather",
    "<p>Point with your index finger to pop balloons. Sweep with one open palm to clear the view.</p>",
    ["☀ Clear sky", "☂ Rainy", "❄ Winter"].map((s, i) => [
      "<div class=season>" +
        s +
        "<small>" +
        [
          "Point to pop balloons.",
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
async function loadHands(){
 if(tracker)return;
      let { HandLandmarker, FilesetResolver } =
        await import("./vision/vision_bundle.mjs");
      tracker ??= await HandLandmarker.createFromOptions(
        await FilesetResolver.forVisionTasks("./vision"),
        {
          baseOptions: { modelAssetPath: "./vision/hand.task" },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.32,
          minHandPresenceConfidence: 0.32,
          minTrackingConfidence: 0.4,
        },
      );
}

function setup(mode) {
  modal(
    "Balloon Blast",
    "<p>Move your index fingertip onto a balloon. Fold the other fingers. Camera video stays on your device.</p><p>Gold +30 · Black −10 · Other colours +10</p>",
    [
      [finger.enabled()?"Continue with camera":"Allow camera", () => blast(mode, true)],
      ["Play by touch or mouse", () => blast(mode, false)],
      ["Back", route],
    ],
  );
  $(".close").onclick = home;
}
async function blast(mode, live) {
  const currentCamera=live?finger.takeCamera():null;
  if(!live)finger.stop();
  finger.toggle.hidden=true;
  let id = session,
    media,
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
    lastPop = -1000,
    lastDetect = 0,
    practice = false;
  function stop() {
    activeFrame = false;
    finger.toggle.hidden=false;
    media?.getTracks().forEach((t) => t.stop());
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
    b.onclick = () => pop(o);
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
          status(live ? "Point to pop" : "Tap a balloon");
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
          resetGesture();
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
      "<p>Check camera permission and lighting, or use touch mode.</p>",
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
      media = currentCamera || await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 } },
        audio: false,
      });
      if (!activeFrame) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      v.srcObject = media;
      await v.play();
      await loadHands();
      if (!activeFrame) return;
    } catch (e) {
      console.warn(e);
      fail();
      return;
    }
  status(
    live
      ? "Practice • Point at the balloon"
      : "Practice • Tap the balloon to start",
  );
  add(width / 2, height * 0.43, true);
  const cursor = document.createElement("span");
  if (live) {
    cursor.style.cssText = "position:absolute;pointer-events:none;transform:translate(-50%,-50%);border:3px solid white;border-radius:50%;width:23px;height:23px;box-shadow:0 0 0 2px #075d39,0 0 16px #00ff95;display:none;background:#18d879";
    stage.append(cursor);
  }
  let lastVideo = -1, gesture = "", since = 0, pointer, previousTip;
  function resetGesture() {
    gesture = "";
    pointer = previousTip = previousWipe = null;
    cursor.style.display = "none";
  }
  function detect(now) {
    if (now-lastDetect < 30 || v.readyState < 2 || lastVideo === v.currentTime) return;
    if (now-lastDetect > 350) resetGesture();
    lastVideo = v.currentTime;
    lastDetect = now;
    const h = tracker.detectForVideo(v,now).landmarks[0];
    const scale = Math.max(width/v.videoWidth,height/v.videoHeight);
    const point = p => ({
      x: width/2 + (.5-p.x)*v.videoWidth*scale,
      y: height/2 + (p.y-.5)*v.videoHeight*scale
    });
    const say = text => {
      if (!(practice && !started) && $("#status").textContent !== text) status(text);
    };
    if (!h) {
      resetGesture();
      say("Point your index finger at a balloon");
      return;
    }
    // Joint straightness and distance from the wrist work for either hand at any angle.
    const p = h.map(point);
    const d = (a,b) => Math.hypot(p[a].x-p[b].x,p[a].y-p[b].y);
    const extended = t => d(t,0)>d(t-2,0)*1.12 &&
      d(t,t-3)>.84*(d(t,t-1)+d(t-1,t-2)+d(t-2,t-3));
    const others = [12,16,20].filter(extended).length;
    const next = extended(8) && others===0 ? "point" :
      extended(8) && others>=2 ? "palm" : "rest";
    if (next!==gesture) {
      resetGesture();
      gesture=next;
      since=now;
    }
    if (gesture==="rest") {
      say("Point with just your index finger");
      return;
    }
    const palm = gesture==="palm";
    const raw = palm ? {x:(p[0].x+p[9].x)/2,y:(p[0].y+p[9].y)/2} : p[8];
    if (!pointer || Math.hypot(raw.x-pointer.x,raw.y-pointer.y)>width*.26) {
      pointer=raw;
      previousTip=null;
    } else {
      pointer={x:pointer.x*.26+raw.x*.74,y:pointer.y*.26+raw.y*.74};
    }
    const {x,y}=pointer;
    cursor.style.display="block";
    cursor.style.left=x+"px";
    cursor.style.top=y+"px";
    cursor.style.background=palm?"#ffcf40":"#18d879";
    if (palm) {
      if (mode && dirty && now-since>=140) {
        if (!previousTip) previousTip=pointer;
        if (Math.hypot(x-previousTip.x,y-previousTip.y)>12) {
          wipe(x,y);
          previousTip=pointer;
        }
      }
      say(mode && dirty ? "Sweep to wipe • Point to pop" : "Fold your other fingers to pop");
      return;
    }
    say(started?"Touch a balloon with the green dot":"Move the green dot onto the balloon");
    if (now-since<65 || now-lastPop<140 || (practice&&!started)) return;
    // Check the short path between samples so a fast swipe cannot skip a balloon.
    const from=previousTip||pointer;
    previousTip=pointer;
    const dx=x-from.x, dy=y-from.y;
    let hit, best=Infinity;
    for (const o of objects) {
      if (o.y<0 || o.y>height) continue;
      const t=Math.max(0,Math.min(1,((o.x-from.x)*dx+(o.y-from.y)*dy)/(dx*dx+dy*dy||1)));
      const dist=Math.hypot(o.x-from.x-t*dx,(o.y-from.y-t*dy)*.86);
      if (dist<o.d/2+11 && dist<best) {hit=o;best=dist;}
    }
    if (hit) {
      pop(hit);
      lastPop=now;
      previousTip=null;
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
          if (!live && now - wiped < 600) status("Keep sweeping!");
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
