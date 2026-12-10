const $ = (id) => document.getElementById(id);
const make = (tag, cls, text = "") => {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  return e;
};
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const steps = [...document.querySelectorAll(".step")];
let current = 0;

// Colors and text from config.js
for (const [k, v] of Object.entries(CONFIG.colors))
  document.documentElement.style.setProperty("--" + k, v);
$("date").textContent = CONFIG.birthday;
$("hello").textContent = "For " + CONFIG.herName;
$("sign").textContent = "Yours, " + CONFIG.yourName;
for (const k of ["welcome", "cakeWish", "finalTitle", "finalMessage"])
  $(k).textContent = CONFIG[k];

document
  .querySelectorAll("[data-t]")
  .forEach((e) => (e.textContent = CONFIG.ui[e.dataset.t]));

// Flower petals, outer ring first
[
  [12, 62, "#a52c44"],
  [10, 47, "#cc5d6e"],
  [7, 32, "#edb1a4"],
].forEach(([n, r, color], ring) => {
  for (let i = 0; i < n; i++) {
    const w = r * 0.4,
      a = (i * 360) / n + ring * 17;
    $("flower").insertAdjacentHTML(
      "beforeend",
      `<g transform="rotate(${a})"><path class="petal" style="animation-delay:${2.6 + ring * 0.4 + i * 0.04}s" fill="${color}" d="M0 0C${-w} ${-r * 0.3} ${-w} ${-r} 0 ${-r * 0.92}C${w} ${-r} ${w} ${-r * 0.3} 0 0"/></g>`,
    );
  }
});
$("flower").insertAdjacentHTML(
  "beforeend",
  '<g class="heart"><circle r="9" fill="#e3c27e"/><circle r="6" fill="none" stroke="#7a4a1c" stroke-width="3" stroke-dasharray="1 3"/></g>',
);

// Drifting petals
if (!calm)
  for (let i = 0; i < 12; i++) {
    const p = make("i", "");
    p.style.cssText = `left:${Math.random() * 100}%;animation-duration:${14 + Math.random() * 14}s;animation-delay:-${Math.random() * 20}s`;
    $("petals").append(p);
  }

// Move to the next step
document.querySelectorAll(".next").forEach(
  (b) =>
    (b.onclick = () => {
      $("video").pause();
      steps[current].hidden = true;
      steps[++current].hidden = false;
      scrollTo(0, 0);
      if (current === steps.length - 1) fireworks();
    }),
);

// Cake
let lit = CONFIG.candles;
for (let i = 0; i < CONFIG.candles; i++) {
  const c = make("button", "candle");
  c.setAttribute("aria-label", "Blow out candle " + (i + 1));
  c.onclick = () => {
    c.classList.add("out");
    c.disabled = true;
    if (--lit === 0) {
      $("cakeWish").textContent = CONFIG.ui.wishDone;
      $("cakeNext").hidden = false;
      spray(innerWidth / 2, innerHeight / 2, 160, 11);
    }
  };
  $("candles").append(c);
}

// Quiz
let q = 0;
function ask() {
  const item = CONFIG.quiz[q];
  $("question").textContent = item.q;
  $("options").replaceChildren(
    ...item.options.map((text, i) => {
      const b = make("button", "option", text);
      b.onclick = () => {
        if (i !== item.answer) {
          b.disabled = true;
          $("reply").textContent = item.wrong;
          return;
        }
        b.classList.add("right");
        $("options")
          .querySelectorAll("button")
          .forEach((x) => (x.disabled = true));
        $("reply").textContent = CONFIG.ui.right;
        setTimeout(() => {
          if (++q < CONFIG.quiz.length) {
            $("reply").textContent = "";
            ask();
          } else $("quizNext").hidden = false;
        }, 1100);
      };
      return b;
    }),
  );
}
ask();

// Envelope and typewriter (tap the letter to show it all)
$("envelope").onclick = () => {
  $("envelope").classList.add("open");
  $("envelope").disabled = true;
  setTimeout(burst, 600);
  setTimeout(() => {
    $("envelope").hidden = true;
    $("letter").hidden = false;
  }, 1700);
  let n = 0;
  setTimeout(() => {
    if (calm) n = CONFIG.letter.length;
    const timer = setInterval(() => {
      $("letter").textContent = CONFIG.letter.slice(0, ++n);
      if (n >= CONFIG.letter.length) {
        clearInterval(timer);
        $("letterNext").hidden = false;
      }
    }, 35);
  }, 2900);
  $("letter").onclick = () => (n = CONFIG.letter.length);
};

// bursts, with a placeholder when a file is missing
function photo(i) {
  const p = CONFIG.photos[i],
    img = make("img", "");
  img.alt = p.caption;
  img.onerror = () =>
    img.replaceWith(make("span", "placeholder", "Add " + p.file));
  img.src = "assets/" + p.file;
  return img;
}
let shown = 0;
function show(i) {
  shown = (i + CONFIG.photos.length) % CONFIG.photos.length;
  $("big").replaceChildren(photo(shown));
  $("caption").textContent = CONFIG.photos[shown].caption;
  $("lightbox").hidden = false;
}
CONFIG.photos.forEach((p, i) => {
  const b = make("button", "");
  b.setAttribute("aria-label", "View " + p.caption);
  b.className = "polaroid";
  const shot = make("span", "shot");
  shot.append(photo(i));
  b.append(shot, make("span", "cap", p.caption));
  b.onclick = () => show(i);
  $("gallery").append(b);
});
$("close").onclick = () => ($("lightbox").hidden = true);
$("prev").onclick = () => show(shown - 1);
$("nextPhoto").onclick = () => show(shown + 1);
addEventListener("keydown", (e) => {
  if ($("lightbox").hidden) return;
  if (e.key === "Escape") $("close").click();
  if (e.key === "ArrowLeft") show(shown - 1);
  if (e.key === "ArrowRight") show(shown + 1);
});

function burst() {
  if (calm) return;
  for (let i = 0; i < 18; i++) {
    const f = make("div", "fly");
    f.append(photo(i % CONFIG.photos.length));
    document.body.append(f);
    const angle = (i / 18) * Math.PI * 2,
      far = 150 + Math.random() * 250;
    f.animate(
      [
        { transform: "scale(.2)", opacity: 1 },
        {
          transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far * 1.4}px) rotate(${Math.random() * 60 - 30}deg)`,
          opacity: 1,
          offset: 0.7,
        },
        {
          transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far * 1.4 + 120}px)`,
          opacity: 0,
        },
      ],
      { duration: 2200, easing: "ease-out" },
    ).onfinish = () => f.remove();
  }
}

// Video
$("video").onerror = () => {
  $("video").hidden = true;
  $("noVideo").hidden = false;
};
$("video").src = "assets/" + CONFIG.video;

$("tape").setAttribute("aria-label", "Play the tape " + CONFIG.ui.tape);
$("tape").onclick = () => {
  const v = $("video"),
    step = current;
  // Unlock sound while we still have her tap (needed on phones)
  v.play().catch(() => {});
  v.pause();
  $("player").classList.add("playing");
  $("tape").disabled = true;
  setTimeout(
    () => {
      if (current !== step) return;
      $("player").hidden = true;
      $("screen").hidden = false;
      if (!v.error) v.play().catch(() => {}); // if blocked, she taps play
    },
    calm ? 0 : 3000,
  );
};

// Reason cards
const seen = new Set();
CONFIG.reasons.forEach((text, i) => {
  const b = make("button", "flip"),
    inner = make("span", "");
  const front = make("i", "", "Reason " + (i + 1)),
    back = make("i", "", text);
  back.setAttribute("aria-hidden", "true");
  inner.append(front, back);
  b.append(inner);
  b.onclick = () => {
    const on = b.classList.toggle("on");
    front.setAttribute("aria-hidden", on);
    back.setAttribute("aria-hidden", !on);
    seen.add(i);
    if (seen.size === CONFIG.reasons.length) $("reasonsNext").hidden = false;
  };
  $("reasons").append(b);
});

// Gifts
CONFIG.gifts.forEach((g, i) => {
  const b = make("button", "gift");
  b.setAttribute("aria-label", "Open gift " + (i + 1));
  b.onclick = () => {
    b.classList.add("on");
    $("prize").textContent = g.title + "\n" + g.text;
    $("giftNext").hidden = false;
  };
  $("gifts").append(b);
});

// Confetti and fireworks share one canvas
const sky = $("sky"),
  ctx = sky.getContext("2d");
let bits = [],
  running = false;
function resize() {
  sky.width = innerWidth;
  sky.height = innerHeight;
}
resize();
addEventListener("resize", resize);

function spray(x, y, count, speed) {
  if (calm) return;
  const colors = [
    CONFIG.colors.accent,
    CONFIG.colors.gold,
    CONFIG.colors.paper,
  ];
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2,
      s = Math.random() * speed;
    bits.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 70 + Math.random() * 50,
      color: colors[i % 3],
    });
  }
  if (!running) {
    running = true;
    draw();
  }
}
function draw() {
  ctx.clearRect(0, 0, sky.width, sky.height);
  bits = bits.filter((b) => b.life-- > 0);
  for (const b of bits) {
    b.x += b.vx;
    b.y += b.vy;
    b.vy += 0.09;
    b.vx *= 0.98;
    ctx.globalAlpha = Math.min(1, b.life / 30);
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, 5, 7);
  }
  if (bits.length) requestAnimationFrame(draw);
  else running = false;
}
function fireworks() {
  let n = 0;
  const boom = () => {
    spray(
      innerWidth * (0.15 + Math.random() * 0.7),
      innerHeight * (0.1 + Math.random() * 0.4),
      70,
      7,
    );
    if (++n < 12) setTimeout(boom, 550);
  };
  boom();
}
$("replay").onclick = () => location.reload();
