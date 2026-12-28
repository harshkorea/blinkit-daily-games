const $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog"),
  games = [
    "Balloon Blast",
    "Treasure Adventure",
    "Colour Fill",
    "Memory Match",
    "Sudoku",
    "Spot the Difference",
    "Hydration",
  ],
  tips = [
    "Point to pop",
    "Maze & code wheel",
    "Colour a sketch",
    "Find every pair",
    "Solve the grid",
    "Find five extras",
    "Log eight glasses",
  ],
  desc = [
    "1 min · Camera or touch",
    "3 min · Daily puzzle",
    "Creative break",
    "2 min · Daily puzzle",
    "5 min · Daily puzzle",
    "3 illustrated scenes",
    "Daily tracker",
  ];
const today = () => new Date().toDateString(),
  key = () => "games-" + today(),
  get = (k, f) => {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? f;
    } catch {
      return f;
    }
  },
  save = (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
let active = -1,
  clean = () => {},
  paused = false,
  session = 0,
  startTime;
function tick(fn, ms) {
  let id = setInterval(() => {
      if (!paused) fn();
    }, ms),
    old = clean;
  clean = () => {
    clearInterval(id);
    old();
  };
}
function status(msg) {
  if ($("#status")) $("#status").textContent = msg;
}
function modal(title, body, actions = []) {
  dialog.innerHTML =
    '<button aria-label="Close" class=close>×</button><h2>' +
    title +
    "</h2>" +
    body +
    "<div class=actions></div>";
  $(".close").onclick = () => dialog.close();
  actions.forEach(([label, fn]) => {
    let b = document.createElement("button");
    b.innerHTML = label;
    b.onclick = () => {
      dialog.close();
      fn();
    };
    $(".actions").append(b);
  });
  dialog.showModal();
  paused = true;
}
dialog.onclose = () => (paused = dialog.open);
function done() {
  let s = get(key(), []);
  if (!s.includes(active)) save(key(), [...s, active]);
}
function win(msg) {
  done();
  modal("Nice work!", "<p>" + msg + "</p>", [
    ["Play again", route],
    ["All games", home],
  ]);
}
function home() {
  if (
    active === 6 &&
    get("hydration-tracker-completed-glasses", []).length === 8
  )
    done();
  location.hash = "";
}
function svgpic(d, v = "0 0 100 100") {
  return (
    '<svg viewBox="' +
    v +
    '" stroke="#1b3228" stroke-width="3" fill="none" stroke-linejoin="round">' +
    d +
    "</svg>"
  );
}
function fruit(i) {
  return svgpic(art[i]);
}
const covers = [
  "<div class=bunch><i></i><i></i><i></i></div>",
  svgpic(chest, "0 0 400 280"),
  svgpic(
    '<path fill="#ff8594" d="M6 29L37 6L56 30L30 59Z"/><path fill="#8bd585" d="M37 6L91 27L64 51L56 30Z"/><path fill="#ffdb35" d="M30 59L64 51L91 27V70L37 94L6 73V29Z"/><path fill="white" d="M29 84L38 62L86 10L98 20L49 74Z"/>',
  ),
  "<div class=duo>" + fruit(7) + fruit(7) + "</div>",
  svgpic(
    R(10, 10, 80, 80, cream, 5) +
      P("M36 10V90M63 10V90M10 36H90M10 63H90") +
      '<text x="16" y="30" stroke-width="1">5</text><text x="45" y="55" stroke-width="1">8</text><path fill="#ffd326" d="M48 97L52 77L91 30L101 42L64 88Z"/>',
  ),
  svgpic(
    O(43, 42, 32, sun) +
      O(43, 42, 24, white) +
      P("M63 68L87 93L95 85L70 61Z", green) +
      G(41, 41, 0.31, fish(red)),
  ),
  svgpic(
    P("M20 11L29 89H72L81 11Z", white) +
      P("M24 39Q40 28 54 39T77 39L72 89H29Z", "#68cdf7") +
      O(50, 11, 30, white, 6) +
      P("M40 61Q50 75 60 61") +
      O(37, 52, 2, I) +
      O(63, 52, 2, I),
  ),
];
function shelf() {
  let s = get(key(), []);
  main.innerHTML =
    '<section class=hero><div><b>YOUR DAILY BREAK</b><h1>Seven little wins.</h1>Pick a game and take a minute for yourself.</div><article><strong>Today’s progress</strong><b style="float:right">' +
    s.length +
    " of 7</b><div class=row>" +
    games
      .map(
        (_, i) =>
          '<i class="' +
          (s.includes(i) ? "yes" : "") +
          '">' +
          (s.includes(i) ? "✓" : i + 1) +
          "</i>",
      )
      .join("") +
    "</div>" +
    (s.length === 7
      ? "All seven complete!"
      : s.length
        ? "Keep going. " + (7 - s.length) + " to go!"
        : "Choose your first game.") +
    "</article></section><div class=row><h2>Today’s games</h2><button id=prev>←</button><button id=next>More →</button>7 games</div><div class=shelf>" +
    games
      .map(
        (g, i) =>
          '<a draggable=false href="#' +
          i +
          '"><div class=cover style="background:' +
          [
            "#cbeaff",
            "#ffe7a4",
            "#ffe1b6",
            "#d4edff",
            "#e3dfed",
            "#b4ebf1",
            "#d9f2fa",
          ][i] +
          '">' +
          covers[i] +
          "</div><h3>" +
          g +
          "</h3>" +
          tips[i] +
          "<small>" +
          desc[i] +
          "</small><strong>" +
          (s.includes(i) ? "✓ Play again" : "Play →") +
          "</strong></a>",
      )
      .join("") +
    "</div><footer>blinkit / games <span>Independent portfolio concept · Harsh Chaurasiya</span></footer>";
  let list = $(".shelf");
  $("#next").onclick = () => list.scrollBy({ left: 530, behavior: "smooth" });
  $("#prev").onclick = () => list.scrollBy({ left: -530, behavior: "smooth" });
  let origin;
  list.onpointerdown = (e) => {
    if (e.pointerType === "mouse") origin = [e.clientX, list.scrollLeft];
  };
  list.onpointermove = (e) => {
    if (origin && e.buttons && Math.abs(e.clientX - origin[0]) > 6) {
      list.setPointerCapture(e.pointerId);
      list.scrollLeft = origin[1] + origin[0] - e.clientX;
    }
  };
  list.onpointerup = () => (origin = null);
}
function route() {
  finger.toggle.hidden=false;
  fx.hush();
  clean();
  clean = () => {};
  dialog.close();
  paused = false;
  session++;
  document.onkeydown = null;
  active = /^#[0-6]$/.test(location.hash) ? +location.hash[1] : -1;
  $("#nav").innerHTML =
    active < 0
      ? "<b>Games</b>"
      : '<button onclick="home()">← All games</button> <b>' +
        games[active] +
        "</b>";
  main.innerHTML = "";
  scrollTo(0, 0);
  if (active < 0) return shelf();
  if (active === 6) {
    if (get("glass-date", today()) !== today())
      save("hydration-tracker-completed-glasses", []);
    save("glass-date", today());
    main.innerHTML =
      '<iframe title="Hydration tracker" src="hydration/"></iframe>';
    $("iframe").addEventListener("load", (e) => {
      const doc = e.target.contentDocument;
      doc.addEventListener(
        "click",
        (event) => {
          const glass = event.target.closest(".glass-card");
          if (glass || event.target.closest("#resetButton")) {
            fx.unlock();
            fx.play(
              glass?.getAttribute("aria-pressed") === "false"
                ? "water"
                : "drain",
            );
          }
        },
        true,
      );
    });
    tick(() => {
      if (get("hydration-tracker-completed-glasses", []).length === 8) done();
    }, 250);
    return;
  }
  [season, maze, colour, match, sudoku, spot][active]();
}
dialog.oncancel = (e) => {
  if (dialog.querySelector(".season,.preview")) home();
};
window.onhashchange = route;
window.onload = route;
$("#help").onclick = () =>
  modal(
    "How to play",
    "<p>" +
      ([
        "Select a season. Touch balloons with your index fingertip on camera, or use touch mode. One open palm wipes away weather. Gold +30, regular +10, black −10.",
        "Use arrows, WASD or tap the path. Collect the four clues and align the rings.",
        "Select a sketch, pick a colour and drag the wand. Use Fill to colour an enclosed area.",
        "Reveal two cards at a time and match all eight pairs.",
        "Each row, column and box needs digits 1–9 without repeats. Select a cell then a number.",
        "Tap the five extra objects in the copy.",
        "Tick each glass you drink.",
      ][active] ||
        "Pick a game. Scroll the shelf for more. Each completed game earns a check for today.") +
      "</p><p><b>Optional fingertip mode</b> · Aim with your index finger. Touch your thumb to it, then release to select. Pinch twice for cards, Sudoku cells and digits. Hold a pinch to draw, slide the maze dot or turn a ring. Point at the top or bottom edge to scroll. Balloon Blast uses direct pointing.</p><p>Video stays on this device. Press Esc or Stop camera to return to mouse and touch.</p>",
  );
function layout(title, info, body) {
  main.innerHTML =
    "<section class=game><aside><b>DAILY GAMES</b><h1>" +
    title +
    "</h1><p>" +
    info +
    "</p><div id=status role=status></div><div id=tools></div></aside>" +
    body +
    "</section>";
}
function match() {
  let deck = shuffle([...art.keys(), ...art.keys()]),
    first = null,
    moves = 0,
    total = 0,
    lock = false,
    time = 0,
    id = session;
  layout(
    "Memory Match",
    "Flip two cards at a time. Match all eight pairs.",
    "<div class=memory>" +
      deck
        .map((x, i) => '<button aria-label="Card ' + (i + 1) + '">b</button>')
        .join("") +
      "</div>",
  );
  let cards = [...document.querySelectorAll(".memory button")],
    stats = () =>
      status(total + " / 8 pairs · " + moves + " moves · " + time + "s");
  stats();
  tick(() => {
    if (total < 8) {
      time++;
      fx.play("tick");
      stats();
    }
  }, 1000);
  cards.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (lock || first === i || b.disabled) return;
        fx.play("flip");
        b.innerHTML = fruit(deck[i]);
        b.className = "open";
        if (first === null) {
          first = i;
          return;
        }
        moves++;
        let a = cards[first];
        if (deck[first] === deck[i]) {
          a.disabled = b.disabled = true;
          total++;
          first = null;
          if (total === 8) win("Eight pairs in " + moves + " moves.");
        } else {
          lock = true;
          setTimeout(() => {
            if (id === session) fx.play("flip");
            for (let n of [a, b]) {
              n.className = "";
              n.textContent = "b";
            }
            first = null;
            lock = false;
          }, 780);
        }
        stats();
      }),
  );
  $("#tools").innerHTML =
    '<button onclick="route()">Restart</button><button id=peek>Peek for 2 seconds</button>';
  $("#peek").onclick = () => {
    if (lock) return;
    fx.play("flip");
    lock = true;
    cards.forEach((n, i) => {
      if (!n.disabled) n.innerHTML = fruit(deck[i]);
    });
    setTimeout(() => {
      cards.forEach((n, i) => {
        if (id === session && i === 0) fx.play("flip");
        if (!n.disabled && first !== i) n.textContent = "b";
      });
      lock = false;
    }, 2000);
  };
}

function sudoku() {
  let [q, sol] = [
      "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
      "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
    ],
    digits = shuffle("123456789".split("")),
    map = (x) => digits[x - 1] || "0";
  q = [...q].map(map);
  sol = [...sol].map(map);
  let vals = q.slice(),
    idx = q.indexOf("0"),
    undo = [],
    notes = false,
    pencil = q.map(() => ""),
    mistakes = 0;
  layout(
    "Sudoku",
    "Use 1–9 once in each row, column and box.",
    "<div class=sudoku></div>",
  );
  function render() {
    status("Easy · " + mistakes + " mistakes");
    $(".sudoku").innerHTML = vals
      .map(
        (v, i) =>
          '<button class="' +
          (idx === i
            ? "selected"
            : ~~(i / 9) === ~~(idx / 9) || i % 9 === idx % 9
              ? "lit"
              : "") +
          '" style="color:' +
          (q[i] !== "0" ? I : v === "0" || sol[i] === v ? blue : red) +
          '">' +
          (v === "0" ? "<small>" + pencil[i] + "</small>" : v) +
          "</button>",
      )
      .join("");
    document.querySelectorAll(".sudoku button").forEach(
      (n, i) =>
        (n.onclick = () => {
          idx = i;
          render();
        }),
    );
    $("#tools").innerHTML =
      "<div class=pad>" +
      [...digits]
        .sort()
        .map((x) => "<button>" + x + "</button>")
        .join("") +
      "</div>" +
      ["Undo", "Erase", notes ? "Notes ✓" : "Notes", "Hint"]
        .map((s) => "<button>" + s + "</button>")
        .join("");
    document
      .querySelectorAll("#tools button")
      .forEach((b) => (b.onclick = () => input(b.textContent)));
  }
  function input(k) {
    if (k === "Undo") {
      if (undo.length) fx.play("pencil");
      if (undo.length) [idx, vals, pencil] = undo.pop();
    } else if (k.startsWith("Notes")) notes = !notes;
    else if (q[idx] === "0") {
      fx.play("pencil");
      undo.push([idx, vals.slice(), pencil.slice()]);
      if (notes && /^[1-9]$/.test(k) && vals[idx] === "0")
        pencil[idx] = pencil[idx].includes(k)
          ? pencil[idx].replace(k, "")
          : pencil[idx] + k;
      else {
        let v = k === "Erase" ? "0" : k === "Hint" ? sol[idx] : k;
        vals[idx] = v;
        pencil[idx] = "";
        if (v !== "0" && v !== sol[idx]) mistakes++;
      }
    }
    render();
    if (vals.join("") === sol.join("")) win("Grid complete!");
  }
  document.onkeydown = (e) => {
    if (paused) return;
    if (/^[1-9]$/.test(e.key)) input(e.key);
    if (e.key === "Backspace") input("Erase");
  };
  render();
}
function spot(s = 0) {
  let found = new Set(),
    reveal = false;
  let pics = [0, 1]
    .map(
      (b) =>
        "<div><h3>" +
        (b ? "Copy" : "Original") +
        "</h3><div class=scene>" +
        svgpic(
          base[s] +
            (b ? items[s].map(([x, y, d]) => G(x, y, 1, d)).join("") : ""),
          "0 0 640 340",
        ) +
        (b
          ? items[s]
              .map(
                ([x, y], i) =>
                  '<button aria-label="Extra object ' +
                  (i + 1) +
                  '" style="left:' +
                  (100 *
                    (x +
                      (s === 0 && i === 0
                        ? 17
                        : s === 2 && i === 2
                          ? 14
                          : 0))) /
                    640 +
                  "%;top:" +
                  (100 * (y - (s === 0 && i === 0 ? 13 : 0))) / 340 +
                  '%"></button>',
              )
              .join("")
          : "") +
        "</div></div>",
    )
    .join("");
  main.innerHTML =
    "<h1>Spot the difference</h1>Tap the five extra items in the copy.<div id=tabs></div><div class=pics>" +
    pics +
    "</div><div class=row><strong id=status>0 of 5 found</strong><button id=show>Show answers</button></div>";
  ["Ocean", "Fruit market", "Campsite"].forEach((n, i) => {
    let b = document.createElement("button");
    b.textContent = n;
    b.className = i === s ? "selected" : "";
    b.onclick = () => spot(i);
    $("#tabs").append(b);
  });
  let btns = [...document.querySelectorAll(".scene button")];
  btns.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (reveal || found.has(i)) return;
        fx.play("spot");
        found.add(i);
        b.className = "found";
        status(found.size + " of 5 found");
        if (found.size === 5) {
          done();
          modal("All five found!", "", [
            ["Next scene", () => spot((s + 1) % 3)],
            ["All games", home],
          ]);
        }
      }),
  );
  $("#show").onclick = () => {
    reveal = !reveal;
    btns.forEach(
      (b, i) => (b.className = reveal || found.has(i) ? "found" : ""),
    );
    $("#show").textContent = reveal ? "Hide answers" : "Show answers";
  };
}
function colour() {
  shelf();
  modal(
    "Who would you like to colour?",
    "<p>Choose a sketch to start drawing with your magic wand.</p>",
    [0, 1, 2].map((i) => [
      "<div class=preview>" +
        (i === 1 ? artwork(i, 225) : animal(i === 2 ? 1 : 0, 225)) +
        "</div>" +
        names[i] +
        " →",
      () => paint(i),
    ]),
  );
  $(".close").onclick = home;
}
function paint(i) {
  main.innerHTML =
    "<div class=row><h2>" +
    names[i] +
    '</h2><button onclick="route()">Change character</button><button class=primary id=finish>Done ✓</button></div><div class=paper><canvas width=1000 height=680></canvas></div><div class=palette><button id=wand>✦ Wand</button><button id=fill>Fill</button><button id=erase>Eraser</button><button id=undo>↶ Undo</button><button id=redo>↷ Redo</button><input aria-label="Colour" type=color value="#2675eb"><label>Size <input type=range min=3 max=85 value=24></label></div>';
  let canvas = $("canvas"),
    ctx = canvas.getContext("2d", { willReadFrequently: true }),
    img = new Image(),
    mode = "wand",
    down = false,
    h = [],
    r = [],
    back = document.createElement("canvas");
  back.width = 1000;
  back.height = 680;
  let b = back.getContext("2d", { willReadFrequently: true }),
    lines;
  function draw() {
    ctx.clearRect(0, 0, 1000, 680);
    ctx.drawImage(back, 0, 0);
    ctx.drawImage(img, 0, 0);
  }
  img.onload = () => {
    ctx.drawImage(img, 0, 0);
    lines = ctx.getImageData(0, 0, 1000, 680).data;
    draw();
  };
  img.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      i === 1 ? artwork(i, 1000) : animal(i === 2 ? 1 : 0, 1000),
    );
  for (let c of [
    red,
    "#ff8b28",
    sun,
    leaf,
    green,
    blue,
    "#8244de",
    pink,
    "#975634",
    I,
    white,
  ]) {
    let n = document.createElement("button");
    n.className = "swatch";
    n.style.background = c;
    n.title = c;
    n.onclick = () => {
      $("input").value = c;
      if (mode === "erase") $("#wand").click();
    };
    $(".palette").append(n);
  }
  for (let id of ["wand", "fill", "erase"])
    $("#" + id).onclick = () => {
      mode = id;
      for (let z of ["wand", "fill", "erase"])
        $("#" + z).className = z === id ? "selected" : "";
    };
  $("#wand").click();
  let snap = () => b.getImageData(0, 0, 1000, 680);
  function history(from, to) {
    if (from.length) {
      to.push(snap());
      b.putImageData(from.pop(), 0, 0);
      draw();
    }
  }
  $("#undo").onclick = () => history(h, r);
  $("#redo").onclick = () => history(r, h);
  function xy(e) {
    let a = canvas.getBoundingClientRect();
    return [
      Math.floor(((e.clientX - a.left) * 1000) / a.width),
      Math.floor(((e.clientY - a.top) * 680) / a.height),
    ];
  }
  fx.preparePencil();
  canvas.onpointerdown = (e) => {
    if (!lines) return;
    if(e.isTrusted) canvas.setPointerCapture(e.pointerId);
    h.push(snap());
    if (h.length > 16) h.shift();
    r = [];
    let [x, y] = xy(e),
      c = $("input").value;
    if (mode === "fill") {
      let im = snap(),
        v = new Uint32Array(im.data.buffer),
        start = y * 1000 + x,
        old = v[start],
        to =
          ((255 << 24) |
            (parseInt(c.slice(5), 16) << 16) |
            (parseInt(c.slice(3, 5), 16) << 8) |
            parseInt(c.slice(1, 3), 16)) >>>
          0,
        stack = [start];
      if (to === old || lines[4 * start + 3] > 35) return;
      fx.play("pencil");
      while (stack.length) {
        let j = stack.pop();
        if (v[j] !== old || lines[4 * j + 3] > 35) continue;
        v[j] = to;
        if (j % 1000) stack.push(j - 1);
        if (j % 1000 < 999) stack.push(j + 1);
        stack.push(j - 1000, j + 1000);
      }
      b.putImageData(im, 0, 0);
      draw();
      return;
    }
    down = true;
    b.globalCompositeOperation =
      mode === "erase" ? "destination-out" : "source-over";
    b.strokeStyle = c;
    b.lineWidth = $("input[type=range]").value;
    b.lineCap = b.lineJoin = "round";
    b.beginPath();
    fx.play("scrub");
    b.moveTo(x, y);
    b.lineTo(x + 0.1, y);
    b.stroke();
    draw();
  };
  canvas.onpointermove = (e) => {
    if (down) {
      fx.play("scrub");
      b.lineTo(...xy(e));
      b.stroke();
      draw();
    }
  };
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => {down=false;fx.stopPencil()};
  $("#finish").onclick = () => {
    done();
    modal("Your sketch is ready", "", [
      [
        "Download PNG",
        () => {
          let out = document.createElement("canvas");
          out.width = 1000;
          out.height = 680;
          let z = out.getContext("2d");
          z.fillStyle = "#e3bb88";
          z.fillRect(0, 0, 1000, 680);
          z.drawImage(canvas, 0, 0);
          let a = document.createElement("a");
          a.href = out.toDataURL();
          a.download = names[i] + ".png";
          a.click();
        },
      ],
      ["All games", home],
    ]);
  };
}

function maze() {
  const k = 1;
  let seed = new Date().getDate() + 13;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  let W = 14,
    H = 9,
    S = 58,
    seen = new Set(),
    edges = new Set(),
    path = [];
  function dfs(v, a) {
    seen.add(v);
    if (v === 125) path = a;
    let opts = [v - 14, v + 14, v % 14 ? v - 1 : -1, v % 14 < 13 ? v + 1 : -1];
    while (opts.length) {
      let u = opts.splice(Math.floor(rand() * opts.length), 1)[0];
      if (u >= 0 && u < 126 && !seen.has(u)) {
        edges.add(Math.min(v, u) + "-" + Math.max(v, u));
        dfs(u, [...a, u]);
      }
    }
  }
  dfs(0, [0]);
  let wall = "M0 58V522H812M0 0H812V464";
  for (let v = 0; v < 126; v++) {
    let x = (v % 14) * S,
      y = Math.floor(v / 14) * S;
    if (v % 14 < 13 && !edges.has(v + "-" + (v + 1)))
      wall += "M" + (x + S) + " " + y + "v58";
    if (v < 112 && !edges.has(v + "-" + (v + 14)))
      wall += "M" + x + " " + (y + S) + "h58";
  }
  let steps = [0, 0.2, 0.4, 0.6, 0.8, 1].map((r) =>
      Math.round(r * (path.length - 1)),
    ),
    digits = k ? [3, 8, 5, 2] : [7, 2, 4, 9];
  const xy = (v) => [(v % 14) * S + 29, Math.floor(v / 14) * S + 29];

  let trail = [0],
    clues = steps.slice(1, -1).map((i) => path[i]),
    got = [];
  layout(
    "Find the island",
    "Use the controller, arrow keys or tap an open path. Collect four clues and reach X.",
    '<div class="maze paper"></div>',
  );
  $("#tools").innerHTML =
    '<div class="arrows" role="group" aria-label="Maze controller">' +
    ["up", "left", "down", "right"].map(dir =>
      `<button type="button" class="move-${dir}" aria-label="Move ${dir}"></button>`
    ).join("") +
    '</div><button onclick="route()">Restart</button>';
  function render() {
    let cur = trail.at(-1);
    $(".maze").innerHTML = svgpic(
      P(wall) +
        '<polyline stroke="green" stroke-width="7" stroke-dasharray="5 8" points="' +
        trail.map(xy).join(" ") +
        '"/>' +
        [...clues, 125]
          .map((n, i) => {
            let [x, y] = xy(n);
            return (
              O(x, y, 22, i === 4 ? red : got.includes(n) ? leaf : sun) +
              '<text x="' +
              x +
              '" y="' +
              (y + 8) +
              '" stroke="none" fill="black" text-anchor="middle" font-size="25">' +
              (digits[i] || "X") +
              "</text>"
            );
          })
          .join("") +
        O(...xy(cur), 14, green),
      "-12 -12 836 546",
    );
    status(
      "Your clues   " +
        digits.map((n, i) => (got.includes(clues[i]) ? n : "_")).join("  ·  "),
    );
  }
  function move(d) {
    let v = trail.at(-1),
      u = v + d;
    if (!edges.has(Math.min(v, u) + "-" + Math.max(v, u))) return;
    fx.play(clues.includes(u)&&!got.includes(u)?"pickup":"ting");
    if (trail.at(-2) === u) trail.pop();
    else trail.push(u);
    if (clues.includes(u) && !got.includes(u)) got.push(u);
    render();
    if (u === 125) {
      document.onkeydown = null;
      lockGame(digits);
    }
  }
  let keys = ["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"],
    d = [-14, -1, 14, 1];
  document.onkeydown = (e) => {
    if (paused) return;
    let z = keys.indexOf(e.key);
    if (z < 0) z = ["w", "a", "s", "d"].indexOf(e.key);
    if (z >= 0) {
      e.preventDefault();
      move(d[z]);
    }
  };
  document
    .querySelectorAll(".arrows button")
    .forEach((b, i) => (b.onclick = () => move(d[i])));
  let lastStep=0;
  $(".maze").follow = (x,y,first) => {
    const t=performance.now();
    if (!first && t-lastStep<125) return;
    const svg=$(".maze svg");
    const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM().inverse());
    const [cx,cy]=xy(trail.at(-1)),dx=p.x-cx,dy=p.y-cy;
    if(Math.max(Math.abs(dx),Math.abs(dy))<S*.54)return;
    lastStep=t;
    move(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):14*Math.sign(dy));
  };
  $(".maze").onclick = (e) => {
    let a = $(".maze svg").getBoundingClientRect(),
      [x, y] = xy(trail.at(-1)),
      dx = ((e.clientX - a.left) * 836) / a.width - 12 - x,
      dy = ((e.clientY - a.top) * 546) / a.height - 12 - y;
    move(Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 14 * Math.sign(dy));
  };
  render();
}
function lockGame(digits) {
  let i = 0,
    pos = [0, 0, 0],
    word = "SHIP";
  layout(
    "Crack the code",
    "Align the letter, its alphabet position and your maze digit under the arrow. Drag a ring, tap a value or use + and −.",
    "<div class=dial></div>",
  );
  function render() {
    let letter = word[i],
      target = letter.charCodeAt(0) - 64;
    status("Clues   " + digits.join(" · ") + "   /   " + i + " locked");
    let labels = [
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""),
      Array.from({ length: 26 }, (_, n) => String(n + 1).padStart(2, "0")),
      [..."0123456789"],
    ];
    let circle = [0, 1, 2]
      .map(
        (r) =>
          "<g>" + O(
            300,
            300,
            [296, 230, 169][r],
            ["#efc27e", "#dfa462", "#ffe1a8"][r],
          ) +
          labels[r]
            .map((s, n) => {
              let a = ((n - pos[r]) * Math.PI * 2) / labels[r].length,
                x = 300 + Math.sin(a) * [263, 200, 136][r],
                y = 300 - Math.cos(a) * [263, 200, 136][r];
              return (
                (n === pos[r] ? O(x, y, 22, sun) : "") +
                '<text x="' +
                x +
                '" y="' +
                (y + 8) +
                '" stroke="none" fill="#332316" text-anchor="middle" font-size="22">' +
                s +
                "</text>"
              );
            })
            .join("") + "</g>",
      )
      .join("");
    $(".dial").innerHTML = svgpic(
      circle +
        O(300, 300, 100, green) +
        P("M300 204L269 252H290V321H310V252H331Z", sun),
      "0 0 600 600",
    );
    $("#tools").innerHTML =
      "<h2>Target   " +
      letter +
      " · " +
      target +
      " · " +
      digits[i] +
      "</h2>" +
      labels
        .map(
          (g, r) =>
            "<div class=row><button>−</button><strong>" +
            g[pos[r]] +
            "</strong><button>+</button></div>",
        )
        .join("") +
      "<button class=primary>Lock digit →</button><p id=msg></p>";
    document.querySelectorAll("#tools button").forEach(
      (b, n) =>
        (b.onclick = () => {
          if (n < 6) {
            turn(~~(n / 2), n % 2 ? 1 : -1);
            return;
          }
          if (pos.join() != [target - 1, target - 1, digits[i]].join()) {
            $("#msg").textContent = "Check the three highlighted values.";
            return;
          }
          fx.play("lock");
          if (++i === 4) {
            i = 3;
            done();
            modal(
              "Treasure found!",
              svgpic(chest, "0 0 400 280") + "<h3>100 gold coins!</h3>",
              [
                ["All games", home],
                ["Replay", route],
              ],
            );
          } else render();
        }),
    );
  }

  const dial=$(".dial"), size=r=>r===2?10:26, wrap=(x,n)=>((x%n)+n)%n;
  Object.assign(dial.style,{touchAction:"none",userSelect:"none",cursor:"grab"});
  let drag;
  function rotate(g,a){
    g.setAttribute("transform","rotate("+a+" 300 300)");
    for(const t of g.querySelectorAll("text"))
      t.setAttribute("transform","rotate("+(-a)+" "+t.getAttribute("x")+" "+(t.getAttribute("y")-8)+")");
  }
  function turn(r,v,offset=0){
    if(v&&!offset)fx.play("ratchet");
    pos[r]=wrap(pos[r]+v,size(r));
    render();
    const g=dial.querySelectorAll("svg > g")[r], start=offset+360*v/size(r), time=performance.now();
    if(!start||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    function frame(now){
      if(!g.isConnected||drag)return;
      const k=Math.max(0,1-(now-time)/190);
      rotate(g,start*k**3);
      if(k)requestAnimationFrame(frame);
    }
    frame(time);
  }
  function point(e){
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(dial.querySelector("svg").getScreenCTM().inverse());
    return [Math.atan2(p.x-300,300-p.y)*180/Math.PI,Math.hypot(p.x-300,p.y-300)];
  }
  dial.onpointerdown=e=>{
    if(drag||paused||e.button!==0)return;
    const [a,d]=point(e);
    if(d<100||d>300)return;
    render();
    drag={id:e.pointerId,r:d>230?0:d>169?1:2,a,total:0,step:0};
    if(e.isTrusted) dial.setPointerCapture(e.pointerId);
    dial.style.cursor="grabbing";
  };
  dial.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const [a,d]=point(e),{r}=drag;
    if(d<40)return;
    drag.total+=wrap(a-drag.a+180,360)-180;
    drag.a=a;
    if(Math.abs(drag.total)>2)drag.moved=true;
    if(!drag.moved)return;
    const n=size(r),step=Math.round(-drag.total*n/360);
    if(step!==drag.step)fx.play("ratchet");
    drag.step=step;
    const g=dial.querySelectorAll("svg > g")[r];
    rotate(g,drag.total);
    const t=g.querySelectorAll("text")[wrap(pos[r]+step,n)],mark=g.querySelectorAll("ellipse")[1];
    mark.setAttribute("cx",t.getAttribute("x"));
    mark.setAttribute("cy",t.getAttribute("y")-8);
    document.querySelectorAll("#tools strong")[r].textContent=t.textContent;
  };
  dial.onlostpointercapture=dial.onpointercancel=dial.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {r,step,moved,a,total}=drag;
    drag=null;
    dial.style.cursor="grab";
    if(e.type!=="pointerup")return render();
    turn(r,moved?step:Math.round(a*size(r)/360),moved?total:0);
  };
  render();
}

// Shared game effects. Audio is synthesised locally after user activation.
const fx = (() => {
  let ctx,
    output,
    noise,
    enabled = get("daily-sound", true);
  const voices = new Set(),
    last = new Map();
  const button = document.createElement("button");
  button.id = "sound";
  $("#help").before(button);
  function display() {
    button.setAttribute("aria-pressed", String(enabled));
    button.title = enabled ? "Mute game sounds" : "Enable game sounds";
    button.setAttribute("aria-label", button.title);
    button.innerHTML =
      '<svg width="21" height="21" style="vertical-align:middle" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path d="' +
      (enabled ? "M16 8q4 4 0 8M19 5q7 7 0 14" : "M16 9l6 6m0-6-6 6") +
      '"/></svg>';
    button.style.color = enabled ? "#08773c" : "#64746a";
    button.style.padding = "10px";
  }
  function unlock() {
    if (!enabled || !window.AudioContext) return;
    try {
      if (!ctx) {
        ctx = new AudioContext();
        output = ctx.createGain();
        output.gain.value = 0.52;
        output.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const a = noise.getChannelData(0);
        for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    } catch {
      enabled = false;
      display();
    }
  }
  let pencil, pencilTimer, pencilReady;
  function preparePencil(){
    if(!ctx || pencilReady)return;
    pencilReady=fetch("pencil.mp3").then(r=>r.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes))
      .then(buffer=>{pencil=buffer}).catch(()=>{pencilReady=null});
  }
  let stroke;
  function stopPencil(){
    clearTimeout(pencilTimer);
    if(!stroke)return;
    const {node,gain}=stroke;
    stroke=null;
    gain.gain.setTargetAtTime(0,ctx.currentTime,.009);
    node.stop(ctx.currentTime+.04);
  }
  function scribble(){
    preparePencil();
    if(!pencil)return false;
    if(!stroke){
      const node=ctx.createBufferSource(),gain=ctx.createGain();
      node.buffer=pencil;
      node.loop=true;
      node.loopStart=.22;
      node.loopEnd=2.25;
      gain.gain.value=0;
      gain.gain.linearRampToValueAtTime(.7,ctx.currentTime+.012);
      node.connect(gain).connect(output);
      node.onended=()=>{gain.disconnect();node.disconnect()};
      node.start(0,.24+Math.random()*1.1);
      stroke={node,gain};
    }
    clearTimeout(pencilTimer);
    pencilTimer=setTimeout(stopPencil,130);
    return true;
  }
  function hush() {
    stopPencil();
    for (const s of voices) s.stop();
    voices.clear();
    last.clear();
  }
  function voice(type, hz, end, duration, volume, delay = 0, attack = 0.004) {
    const s =
      type === "noise" ? ctx.createBufferSource() : ctx.createOscillator();
    const t = ctx.currentTime + delay,
      env = ctx.createGain();
    let freq;
    if (type === "noise") {
      s.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 0.85;
      s.connect(filter).connect(env);
      freq = filter.frequency;
    } else {
      s.type = type;
      freq = s.frequency;
      s.connect(env);
    }
    freq.setValueAtTime(hz, t);
    freq.exponentialRampToValueAtTime(end, t + duration);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(volume, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    env.connect(output);
    voices.add(s);
    s.onended = () => {
      voices.delete(s);
      env.disconnect();
      s.disconnect();
    };
    s.start(t, type === "noise" ? Math.random() * 0.36 : 0);
    s.stop(t + duration + 0.005);
  }
  function play(kind) {
    if (!ctx || !enabled || paused || document.hidden) return;
    let now = performance.now(),
      gap =
        { scrub: 54, rain: 165, snow: 145, flip: 40, tick: 650 }[kind] || 22;
    if (now - (last.get(kind) ?? -Infinity) < gap) return;
    last.set(kind, now);
    const hiss = (...a) => voice("noise", ...a),
      tone = (...a) => voice("sine", ...a);
    switch (kind) {
      case "pop":
        hiss(4600, 520, 0.16, 0.76);
        tone(485, 66, 0.185, 0.52);
        hiss(900, 180, 0.2, 0.42, 0.012);
        break;
      case "rain":
        hiss(1700, 460, 0.31, 0.32, 0, 0.052);
        tone(520, 215, 0.22, 0.054, 0.01, 0.042);
        break;
      case "snow":
        hiss(900, 380, 0.34, 0.46, 0, 0.04);
        hiss(4400, 1900, 0.23, 0.15, 0.05, 0.03);
        break;
      case "flip":
        hiss(730,2450,.19,.21,0,.048);
        hiss(2350,520,.16,.16,.064,.027);
        hiss(480,260,.095,.23,.129,.008);
        break;
      case "scrub":
        if(scribble())break;
        hiss(1650,2600,.102,.19,0,.013);
        for(let j=0;j<7;j++){
          const f=2250+Math.random()*3000;
          hiss(f,f*.68,.018+Math.random()*.02,.13+Math.random()*.16,j*.009,.002);
        }
        break;
      case "pickup":
        tone(660,675,.21,.19);
        tone(880,895,.24,.19,.065);
        tone(1320,1330,.44,.20,.135);
        break;
      case "ratchet":
        hiss(3500,900,.048,.31,0,.001);
        tone(1420,620,.043,.09,0,.001);
        hiss(1350,440,.056,.24,.017,.002);
        tone(410,270,.062,.12,.016,.002);
        break;
      case "spot":
      case "pencil":
        hiss(3700, 1380, 0.145, 0.32, 0, 0.014);
        hiss(1700, 3900, 0.12, 0.21, 0.067, 0.017);
        if (kind === "spot") tone(928, 946, 0.18, 0.105, 0.092);
        break;
      case "ting":
        tone(1230, 1226, 0.26, 0.19);
        tone(2465, 2460, 0.115, 0.046);
        break;
      case "lock":
        tone(990, 990, 0.23, 0.19);
        tone(1440, 1440, 0.3, 0.18, 0.104);
        break;
      case "tick":
        hiss(3700, 1600, 0.033, 0.13);
        tone(920, 610, 0.047, 0.064);
        break;
      case "water":
      case "drain":
        for (let j = 0; j < 4; j++) {
          let f = 385 + Math.random() * 580;
          tone(
            f,
            kind === "water" ? f * 1.7 : f * 0.65,
            0.124,
            0.165,
            j * 0.063,
            0.009,
          );
        }
        hiss(1800, 480, 0.41, 0.15, 0, 0.06);
        break;
    }
  }
  button.onclick = () => {
    enabled = !enabled;
    try {
      save("daily-sound", enabled);
    } catch {}
    display();
    if (enabled) {
      unlock();
      play("ting");
    } else hush();
  };
  for (const e of ["pointerdown", "keydown", "click"])
    document.addEventListener(e, unlock, true);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hush();
  });
  window.addEventListener("pagehide", hush);
  display();
  return { play, hush, unlock, stopPencil, preparePencil };
})();

// Optional camera pointer. Mouse, touch and keyboard remain available.
const finger = (() => {
  const toggle = document.createElement("button");
  toggle.id="fingerMode";
  toggle.textContent="Fingertip";
  toggle.title="Use your camera as a pointer";
  $("#help").before(toggle);
  toggle.setAttribute("aria-pressed","false");
  const tip=document.createElement("div"), dot=document.createElement("div");
  tip.id="fingerHint";
  tip.setAttribute("role","status");
  dot.id="fingerCursor";
  const css=document.createElement("style");
  css.textContent=`
    .cameraChoice{margin-top:8px;color:#07582d;background:#eaf6e8;font-size:14px}
    #fingerMode {background:#eaf6e8;color:#07582d;padding:10px 13px}
    #fingerMode[aria-pressed=true]{background:#08773c;color:white}
    #fingerHint,#fingerCursor{position:fixed;z-index:2147483646;pointer-events:none}
    #fingerHint{bottom:6px;left:50%;transform:translateX(-50%);border-radius:18px;background:#102e22;color:white;font-size:13px;padding:6px 14px;text-align:center;width:max-content;max-width:96vw}
    #fingerCursor{width:19px;height:19px;transform:translate(-50%,-50%);border-radius:50%;border:3px solid white;background:#0c5;box-shadow:0 0 0 2px #064,0 0 14px #0c5}
    #fingerCursor[data-down=true]{background:#ffcb21;box-shadow:0 0 0 3px #583a01}
    .airTarget{outline:3px solid #08773c!important;outline-offset:2px}
    @media(max-width:830px){nav{flex-wrap:wrap;gap:6px;padding:8px 0}nav button,#fingerMode{font-size:13px;padding:8px}#nav b{display:none}}
  `;
  document.head.append(css);
  let stream, video, frame, generation=0, last=-1, pos, hold, hover, tap, pressed=false, armed=false, missing, hintTimer;
  const root=()=>dialog.open?dialog:document.body;
  function hint(s){
    if(tip.parentNode!==root())root().append(tip);
    if(tip.textContent!==s)tip.textContent=s;
  }
  function mark(el){
    if(hover===el)return;
    hover?.classList.remove("airTarget");
    hover=el;
    if(el?.matches("button,a,input")&&!el.closest(".scene"))el.classList.add("airTarget");
  }
  function send(el,type,x,y){
    el.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:x,clientY:y,pointerId:777,pointerType:"pen",buttons:type==="pointerup"?0:1}));
  }
  function release(cancel=false){
    if(hold?.isConnected && hold.matches("canvas,.dial"))send(hold,cancel?"pointercancel":"pointerup",pos.x,pos.y);
    hold=null;pressed=false;
  }
  function reset(){
    release(true);mark(null);dot.remove();tap=pos=null;armed=false;
  }
  function stop(message){
    generation++;
    cancelAnimationFrame(frame);
    clearTimeout(hintTimer);
    reset();
    stream?.getTracks().forEach(t=>t.stop());
    if(video)video.srcObject=null;
    video=stream=null;
    toggle.textContent="Fingertip";
    toggle.setAttribute("aria-pressed","false");
    tip.remove();
    if(message){hint(message);hintTimer=setTimeout(()=>tip.remove(),5000)}
  }
  function hit(x,y){
    let el=document.elementFromPoint(x,y);
    if(el?.tagName==="IFRAME"){
      const box=el.getBoundingClientRect();
      el=el.contentDocument?.elementFromPoint(x-box.left,y-box.top);
    }
    return el?.closest("button,a,input,.paper canvas,.maze,.dial");
  }
  function drag(el,x,y,first){
    if(el.matches(".maze"))el.follow?.(x,y,first);
    else if(el.matches("input[type=range]")){
      const b=el.getBoundingClientRect();
      el.value=+el.min+Math.min(1,Math.max(0,(x-b.left)/b.width))*(el.max-el.min);
      el.dispatchEvent(new Event("input",{bubbles:true}));
    }else send(el,first?"pointerdown":"pointermove",x,y);
  }
  function press(el,x,y,now){
    if(!el || el.disabled)return;
    if(el.matches(".maze,.dial,.paper canvas,input[type=range]")){
      hold=el;drag(el,x,y,true);return;
    }
    if(el.matches("input[type=color]")){
      const grid=document.createElement("div");
      grid.style.cssText="display:grid;grid-template-columns:repeat(8,1fr);gap:5px";
      modal("Choose a colour","",[["Back",()=>{}]]);
      dialog.querySelector(".actions").before(grid);
      for(let j=0;j<40;j++){
        const b=document.createElement("button");
        b.style.cssText="padding:0;height:36px;background:hsl("+45*(j%8)+" 80% "+(20+15*Math.floor(j/8))+"%)";
        b.onclick=()=>{el.value="#"+b.style.backgroundColor.match(/\d+/g).map(n=>(+n).toString(16).padStart(2,"0")).join("");dialog.close()};
        grid.append(b);
      }
      return;
    }
    if(el.matches(".memory button,.sudoku button,.pad button")){
      if(tap?.el!==el||now-tap.time>1250){tap={el,time:now};return}
    }
    tap=null;
    el.click();
  }
  function update(h,now){
    if(!h){
      missing??=now;
      if(now-missing>150){reset();hint("Show one hand • Press Esc to stop the camera")}
      return;
    }
    missing=null;
    const dist=(a,b)=>Math.hypot((h[a].x-h[b].x)*video.videoWidth,(h[a].y-h[b].y)*video.videoHeight);
    const ratio=dist(4,8)/Math.max(1,dist(5,17),dist(0,9)*.85);
    const clamp=t=>Math.min(.999,Math.max(0,t));
    const x=innerWidth*clamp((.84-h[8].x)/.68),y=innerHeight*clamp((h[8].y-.09)/.7);
    const down=ratio < (pressed ? .59 : .34);
    if(!pos)pos={x,y};
    const k=Math.hypot(x-pos.x,y-pos.y)>45 ? .8 : .4;
    if((!down||pressed)&&(!down||hold)){pos.x+=(x-pos.x)*k;pos.y+=(y-pos.y)*k}
    if(dot.parentNode!==root())root().append(dot);
    dot.style.left=pos.x+"px";dot.style.top=pos.y+"px";dot.dataset.down=down;
    const target=hit(pos.x,pos.y);
    mark(hold||target);
    if(!down){
      if(pressed)release();
      armed=true;
    }else if(!pressed&&armed){
      pressed=true;
      press(target,pos.x,pos.y,now);
    }else if(hold?.isConnected)drag(hold,pos.x,pos.y,false);
    if(!stream)return;
    if(!down && (pos.y<15||pos.y>innerHeight-15)){
      const f=$("iframe");
      const w=dialog.open?dialog:f && document.elementFromPoint(pos.x,pos.y)===f ? f.contentWindow : window;
      w.scrollBy(0,pos.y<15?-18:18);
    }
    hint(tap&&now-tap.time<1250?"Pinch again on the same tile":active===3||active===4?
      "Double pinch a card, cell or digit • Esc stops camera":
      "Pinch thumb + index to select • Hold to drag • Esc to stop");
  }
  async function start(){
    const id=++generation;
    toggle.textContent="Stop camera";toggle.setAttribute("aria-pressed","true");
    fx.unlock();
    hint("Starting camera… Mouse and touch still work");
    try{
      const cam=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:960}},audio:false});
      if(id!==generation){cam.getTracks().forEach(t=>t.stop());return}
      stream=cam;
      video=document.createElement("video");video.muted=true;video.playsInline=true;video.srcObject=cam;
      await video.play();
      if(id!==generation)return;
      await loadHands();
      if(id!==generation)return;
      last=-1;
      function loop(now){
        if(id!==generation)return;
        try{
          if(video.readyState>=2 && video.currentTime!==last){
            last=video.currentTime;
            update(tracker.detectForVideo(video,now).landmarks[0],now);
          }
        }catch(e){console.warn(e);stop("Camera stopped • Use mouse or touch");return}
        if(id===generation)frame=requestAnimationFrame(loop);
      }
      cam.getVideoTracks()[0].onended=()=>{if(id===generation)stop("Camera disconnected")};
      frame=requestAnimationFrame(loop);
    }catch(e){if(id===generation)stop("Camera unavailable • Mouse and touch are ready")}
  }
  function sync(){
    const extra=dialog.querySelector(".cameraChoice");
    if(extra)extra.textContent=toggle.textContent;
  }
  new MutationObserver(sync).observe(toggle,{childList:true});
  new MutationObserver(()=>{
    if(!dialog.open||dialog.querySelector(".cameraChoice")||active===0)return;
    const extra=document.createElement("button");
    extra.className="cameraChoice";
    extra.textContent=toggle.textContent;
    extra.onclick=()=>toggle.click();
    dialog.append(extra);
  }).observe(dialog,{attributes:true,attributeFilter:["open"],childList:true});
  toggle.onclick=()=>toggle.getAttribute("aria-pressed")==="true"?stop():start();
  addEventListener("keydown",e=>{if(e.key==="Escape"&&stream){e.preventDefault();stop()}});
  addEventListener("pagehide",()=>stop());
  document.addEventListener("visibilitychange",()=>{if(document.hidden)stop()});
  addEventListener("hashchange",()=>{if(stream)reset()});
  function takeCamera(){
    const current=stream;
    stream=null;
    stop();
    if(current)current.getVideoTracks()[0].onended=null;
    return current;
  }
  return {stop, toggle, takeCamera, enabled:()=>!!stream};
})();

