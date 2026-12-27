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
    aim, wide, closing = -Infinity, lastSound = -Infinity,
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
          ac?.resume();
          resetGesture(); readyAt=last+500;
          closing = clapped = -Infinity;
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
      an.fftSize = 8192;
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
          minHandDetectionConfidence: 0.32,
          minHandPresenceConfidence: 0.32,
          minTrackingConfidence: 0.4,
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
  const ring = document.createElement("span");
  const badge = document.createElement("span");
  let focus, auto=false, pairSince, lastPair=-Infinity, solo, armed=false;
  let sampleTime=-Infinity, readyAt=performance.now()+850, previousPeak=0, lastVideo=-1;
  let pairs=0, hintUntil=0, hint="", lastText="";
  function resetGesture(){
    wide=aim=solo=null;
    pairSince=undefined;
    pairs=0;
    armed=false;
    lastPair=closing=clapped=-Infinity;
    ring.style.display="none";
  }
  function highlight(o){
    if(focus===o)return;
    if(focus)focus.b.style.outline="";
    focus=o;
    if(o)o.b.style.outline="5px solid white";
  }
  if(live){
    ring.style.cssText="position:absolute;pointer-events:none;transform:translate(-50%,-50%);border:3px solid white;border-radius:50%;width:28px;height:28px;box-shadow:0 0 0 2px #08773c;display:none";
    badge.style.cssText="position:absolute;left:3%;top:19%;background:#092d32;color:white;border-radius:14px;padding:6px 12px;font-size:13px;pointer-events:none";
    const assist=document.createElement("button");
    assist.style.cssText="position:absolute;right:3%;top:19%;background:white;color:#093;padding:9px 14px;border-radius:18px;font-size:14px";
    assist.textContent="Auto aim: off";
    assist.setAttribute("aria-pressed","false");
    assist.onclick=()=>{
      auto=!auto;
      assist.textContent="Auto aim: "+(auto?"on":"off");
      assist.setAttribute("aria-pressed",String(auto));
      resetGesture();highlight(null);
      readyAt=performance.now()+600;
    };
    stage.append(ring,badge,assist);
    stage.addEventListener("pointerdown",()=>{if(ac.state==="suspended")ac.resume()});
  }
  function detect(now){
    // Scan each new audio block once. Reject steady noise and startup transients.
    an.getFloatTimeDomainData(audio);
    const count=Math.min(audio.length,Math.max(1,Math.ceil((now-sampleTime)*ac.sampleRate/1000)));
    sampleTime=now;
    let peak=0,energy=0;
    for(let j=audio.length-count;j<audio.length;j++){
      peak=Math.max(peak,Math.abs(audio[j]));
      energy+=audio[j]*audio[j];
    }
    const rms=Math.sqrt(energy/count);
    const onset=peak>Math.max(.012,level*4,previousPeak*1.65);
    previousPeak=peak;
    level+=.11*(Math.min(.09,rms)-level);
    if(now>=readyAt && onset && now-lastSound>260 && now-lastPop>420){
      lastSound=now;
      if(auto||armed)clapped=now;
    }
    if(now-lastDetect>=32 && v.readyState>=2 && v.currentTime!==lastVideo){
      lastDetect=now;
      lastVideo=v.currentTime;
      const hands=tracker.detectForVideo(v,now).landmarks;
      const scale=Math.max(width/v.videoWidth,height/v.videoHeight);
      const pt=l=>[width/2+(.5-l.x)*v.videoWidth*scale,height/2+(l.y-.5)*v.videoHeight*scale];
      const palms=hands.map(h=>{
        const points=[0,5,9,13,17].map(j=>pt(h[j]));
        return [0,1].map(k=>points.reduce((n,p)=>n+p[k],0)/points.length);
      });
      const span=Math.min(width,height);
      if(hands.length===2){
        solo=null;
        previousWipe=null;
        const [[x,y],[u,z]]=palms, gap=Math.hypot(x-u,y-z);
        if(now-lastPair>620)resetGesture();
        if(now-lastPair>240){pairSince=now;pairs=0}
        lastPair=now;
        pairs++;
        const mid={x:(x+u)/2,y:(y+z)/2,gap,time:now};
        aim=mid;
        // Require an open pair before every hit, including the trial.
        if(now>=readyAt && now-lastPop>360 && pairs>=2 && now-pairSince>=55 && gap>span*.15){
          if(!armed)clapped=-Infinity;
          armed=true;
        }
        if(armed){
          if(!wide || now-wide.time>680 || gap>=wide.gap)wide=mid;
          if(gap<wide.gap*.65 && wide.gap-gap>span*.085 && gap<span*.32 &&
             now-wide.time<560 && Math.abs(x-u)<span*.31)closing=now;
        }
      }else{
        if(now-lastPair>620 && aim)resetGesture();
        // A hand vanishing during contact is never a wipe.
        const h=hands[0];
        if(mode && dirty && hands.length===1 && now-lastPair>700 && now-lastSound>380 &&
          [8,12,16,20].every(j=>h[j].y<h[j-2].y) && Math.abs(h[5].x-h[17].x)>.035){
          const [x,y]=palms[0];
          if(!solo)solo={x,y,time:now};
          if(now-solo.time>200 && Math.hypot(x-solo.x,y-solo.y)>22){
            wipe(x,y);
            solo.x=x;solo.y=y;
          }
        }else{solo=null;previousWipe=null}
      }
      badge.textContent=hands.length+" / 2 hands · "+(ac.state!=="running"?"Tap to enable mic":now-lastSound<360?"Sound heard":"Mic on");
    }
    const tracked=aim && now-lastPair<620;
    ring.style.display=tracked&&!auto?"block":"none";
    if(tracked){
      ring.style.left=aim.x+"px";ring.style.top=aim.y+"px";
      ring.style.background=armed?"#39ba56":"#ffcf40";
    }
    if(practice&&!started)return;
    const visible=objects.filter(o=>o.y>0 && o.y<height);
    const x=auto?width/2:aim?.x,y=auto?height/2:aim?.y;
    const dist=o=>Math.hypot(o.x-x,o.y-y);
    let target;
    if((auto||tracked)&&visible.length){
      target=visible.reduce((a,b)=>dist(a)<dist(b)?a:b);
      if(!auto && started && dist(target)>Math.max(target.d*1.65,Math.min(width,height)*.29))target=null;
      if(focus && visible.includes(focus) && target && dist(focus)<dist(target)+30)target=focus;
    }
    highlight(target);
    const heard=now-clapped<300;
    const closingNow=now-closing<240;
    const contact=tracked && (lastDetect>lastPair || (wide && aim.gap<wide.gap*.90) || aim.gap<Math.min(width,height)*.22);
    if(now>=readyAt && now-lastPop>420 && (auto?heard:armed&&tracked&&((heard&&contact)||closingNow))){
      clapped=closing=-Infinity;
      if(target){
        highlight(null);
        pop(target);
        lastPop=now;
        resetGesture();
        return;
      }
      hint="Move closer to a balloon";hintUntil=now+650;
    }
    const msg=now<readyAt?"Get ready…":now<hintUntil?hint:
      now-wiped<380 && wiped?"Wiping • Show both hands to clap":
      auto?"Clap to pop the outlined balloon":
      !tracked?"Show both hands apart • Or try Auto aim":
      !armed?"Spread your hands apart":
      !target?"Move the green dot over a balloon":"Clap now!";
    if(msg!==lastText || $("#status").textContent!==msg){status(msg);lastText=msg}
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
