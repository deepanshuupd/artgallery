// New Year fireworks on a see-through canvas over the page: thin streaking bursts, a chowki of
// dots, and "2027" itself, whose sparks fly to their places, hang a moment and fall.

type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; colour: string; drag: number; gravity: number; tail: number;
  /** A spark with a place to go: it flies there, waits, and only then falls freely. */
  home?: { fromX: number; fromY: number; toX: number; toY: number; fly: number; hold: number } };
type Rocket = { fromX: number; fromY: number; toX: number; toY: number; age: number; duration: number; burst: () => void };
type Dot = { x: number; y: number; gold: boolean };
export type Burst = "year" | "chowki" | "streaks";

// On the geru hero the sparks are light; over the white page the same bursts use deeper colours.
const onGeru = [["#ffffff", "#ffd36b"], ["#ffd36b", "#ff9d3c"], ["#8fe3cf", "#ffffff"], ["#ffb3c7", "#ffe9d2"]];
const onWhite = [["#c4401f", "#f0a51e"], ["#1f7a63", "#f0a51e"], ["#b8326a", "#e8823a"], ["#2b6f93", "#35a08a"]];
const maxSparks = 2600;
const random = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const easeOut = (p: number) => 1 - (1 - p) ** 3;

/** The artwork of the year as dots, in units of its own width, measured from its centre. */
function readDots(image: HTMLImageElement, columns: number): Dot[] {
  const canvas = document.createElement("canvas");
  const step = 5;
  canvas.width = columns * step;
  canvas.height = Math.round(canvas.width * image.naturalHeight / image.naturalWidth);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [];
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const dots: Dot[] = [];
  for (let y = 2; y < canvas.height; y += step) for (let x = 2; x < canvas.width; x += step) {
    const at = (y * canvas.width + x) * 4;
    if (data[at + 3] > 110) dots.push({ x: (x - canvas.width / 2 + random(-1, 1)) / canvas.width, y: (y - canvas.height / 2 + random(-1, 1)) / canvas.width, gold: data[at + 2] < 170 });
  }
  return dots;
}

/** `year` is the homepage's own 2027, whose place the sparks take while it is on screen. */
export function createNewYearShow(canvas: HTMLCanvasElement, year: HTMLImageElement | null, hero: HTMLElement | null) {
  const context = canvas.getContext("2d");
  const sparks: Spark[] = [];
  const rockets: Rocket[] = [];
  const flashes: { x: number; y: number; age: number; size: number }[] = [];
  let dots: Dot[] = [];
  const columns = window.innerWidth < 768 ? 84 : 118;
  let width = 0, height = 0, frame = 0, last = 0, yearBusy = 0, pace = 16;

  const fit = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    if (!context || (width === window.innerWidth && height === window.innerHeight)) return;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
  };
  const overHero = (y: number) => (hero?.getBoundingClientRect().bottom ?? 0) > y;
  const add = (spark: Spark) => { if (sparks.length < maxSparks) sparks.push(spark); };
  const flash = (x: number, y: number, size: number) => flashes.push({ x, y, age: 0, size });

  const streaks = (x: number, y: number) => {
    const colours = pick(overHero(y) ? onGeru : onWhite);
    const reach = Math.min(width * .34, 190) * random(.75, 1);
    const count = 64;
    flash(x, y, 34);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + random(-.05, .05);
      const inner = i % 3 === 0;
      const speed = reach * 2.5 * (inner ? random(.35, .6) : random(.85, 1.05));
      add({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: random(1.1, 1.6), size: inner ? 1.5 : 2, colour: colours[inner ? 1 : 0], drag: 2.5, gravity: 70, tail: .085 });
    }
  };

  // Sparks that each know their place in a drawing.
  const drawing = (x: number, y: number, shape: { x: number; y: number; colour: string; size: number }[], hold: number) => {
    flash(x, y, 60);
    for (const point of shape) {
      const toX = x + point.x, toY = y + point.y;
      add({ x, y, vx: point.x * random(.1, .4) + random(-14, 14), vy: random(-46, 8), age: 0, life: hold + random(1.3, 2), size: point.size, colour: point.colour, drag: .9, gravity: 120, tail: .05,
        home: { fromX: x, fromY: y, toX, toY, fly: random(.42, .62), hold: hold + random(0, .35) } });
    }
  };

  const chowki = (x: number, y: number) => {
    const [main, accent] = pick(overHero(y) ? onGeru : onWhite);
    const radius = Math.min(width * .24, 130);
    const shape: Parameters<typeof drawing>[2] = [];
    const ring = (at: number, count: number, colour: string, size: number, wave = 0) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2, r = radius * (at + wave * Math.abs(Math.sin(angle * 6)));
        shape.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r, colour, size });
      }
    };
    ring(.12, 6, accent, 3.4); ring(.34, 20, main, 2.6); ring(.48, 72, accent, 2.4, .2); ring(.82, 48, main, 2.6); ring(1, 24, accent, 3.6);
    drawing(x, y, shape, .55);
  };

  const showYear = () => {
    // Where the homepage's own 2027 is, if it can be seen; otherwise the sky above the page.
    const box = year?.getBoundingClientRect();
    const seated = Boolean(box && box.width && box.top > 60 && box.bottom < height - 40);
    const size = seated ? box!.width : Math.min(width * .82, 460);
    const x = seated ? box!.left + box!.width / 2 : width / 2, y = seated ? box!.top + box!.height / 2 : Math.max(height * .3, size * .3 + 70);
    const light = overHero(y);
    return { x, y, burst() {
      const now = performance.now();
      if (!dots.length || now < yearBusy) { streaks(x, y); return; }
      yearBusy = now + 2600;
      const spark = size / columns * .74;
      drawing(x, y, dots.map(dot => ({ x: dot.x * size, y: dot.y * size, colour: light ? (dot.gold ? "#ffffff" : pick(["#ffd35e", "#ffc53d", "#ffe08a"])) : dot.gold ? "#e0911a" : pick(["#b5361f", "#c9501f", "#a32c1b"]), size: spark })), 1.05);
      if (seated && year) {
        // The sparks stand in for the picture, then fall away from it.
        year.dataset.spent = "true";
        window.setTimeout(() => { delete year.dataset.spent; }, 1250);
      }
    } };
  };

  const paint = (now: number) => {
    if (!context) return;
    const dt = Math.min((now - last) / 1000, .04);
    // The running frame time; a phone that falls behind drops the halos first.
    pace += (dt * 1000 - pace) * .1;
    last = now;
    context.clearRect(0, 0, width, height);
    context.lineCap = "round";

    for (let i = rockets.length - 1; i >= 0; i--) {
      const rocket = rockets[i];
      rocket.age += dt;
      if (rocket.age < 0) continue;
      const p = Math.min(rocket.age / rocket.duration, 1), up = 1 - (1 - p) ** 1.9;
      const x = rocket.fromX + (rocket.toX - rocket.fromX) * up + Math.sin(p * 9) * 3 * (1 - p), y = rocket.fromY + (rocket.toY - rocket.fromY) * up;
      const light = overHero(y);
      context.globalAlpha = 1 - p * .4;
      context.fillStyle = light ? "#fff3d6" : "#d9661c";
      context.beginPath(); context.arc(x, y, 2.4, 0, 7); context.fill();
      for (let k = 0; k < 2; k++) add({ x, y, vx: random(-12, 12), vy: random(20, 70), age: 0, life: random(.25, .55), size: 1.3, colour: light ? "#ffd36b" : "#f0a51e", drag: 2, gravity: 40, tail: .03 });
      if (p >= 1) { rockets.splice(i, 1); rocket.burst(); }
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
      const item = flashes[i];
      item.age += dt / .28;
      if (item.age >= 1) { flashes.splice(i, 1); continue; }
      const radius = item.size * (.5 + item.age);
      const glow = context.createRadialGradient(item.x, item.y, 0, item.x, item.y, radius);
      glow.addColorStop(0, "#fff1c4"); glow.addColorStop(1, "#ffb84700");
      context.globalAlpha = (1 - item.age) * .8;
      context.fillStyle = glow;
      context.fillRect(item.x - radius, item.y - radius, radius * 2, radius * 2);
    }

    let kept = 0;
    for (const spark of sparks) {
      spark.age += dt;
      if (spark.age >= spark.life) continue;
      const home = spark.home, before = { x: spark.x, y: spark.y };
      let alpha: number;
      if (home && spark.age < home.fly + home.hold) {
        const p = easeOut(Math.min(spark.age / home.fly, 1));
        spark.x = home.fromX + (home.toX - home.fromX) * p;
        spark.y = home.fromY + (home.toY - home.fromY) * p;
        alpha = p < 1 ? 1 : .78 + .22 * Math.sin(now / 55 + home.toX * 3);
      } else {
        const decay = Math.exp(-spark.drag * dt);
        spark.vx *= decay;
        spark.vy = spark.vy * decay + spark.gravity * dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        const start = home ? home.fly + home.hold : 0;
        alpha = Math.max(0, 1 - ((spark.age - start) / (spark.life - start)) ** 2.2);
        if (!home && spark.age > spark.life * .6) alpha *= .55 + .45 * Math.sin(now / 30 + spark.vx);
      }
      context.globalAlpha = Math.max(0, alpha);
      context.strokeStyle = spark.colour;
      context.lineWidth = spark.size;
      context.beginPath();
      const flying = home && spark.age < home.fly + home.hold;
      context.moveTo(flying ? before.x : spark.x - spark.vx * spark.tail, flying ? before.y : spark.y - spark.vy * spark.tail);
      context.lineTo(spark.x + .01, spark.y);
      if (home && pace < 22) {
        // A soft halo, so the drawing glows while it hangs in the sky.
        context.lineWidth = spark.size * 2.7;
        context.globalAlpha = Math.max(0, alpha) * .2;
        context.stroke();
        context.lineWidth = spark.size;
        context.globalAlpha = Math.max(0, alpha);
      }
      context.stroke();
      sparks[kept++] = spark;
    }
    sparks.length = kept;
    context.globalAlpha = 1;
    if (sparks.length || rockets.length || flashes.length) frame = requestAnimationFrame(paint);
    else { frame = 0; context.clearRect(0, 0, width, height); }
  };

  return {
    /** Reads the picture of the year once; until then a year firework is an ordinary one. */
    async ready(source: string) {
      const image = new Image();
      image.src = source;
      await image.decode();
      dots = readDots(image, columns);
    },
    launch(fromX: number, fromY: number, kind: Burst, delay = 0) {
      if (!context || rockets.length > 9) return;
      fit();
      const sky = { x: width * random(.16, .84), y: height * random(.14, .46) };
      const target = kind === "year" ? showYear() : { ...sky, burst: () => (kind === "chowki" ? chowki : streaks)(sky.x, sky.y) };
      rockets.push({ fromX, fromY, toX: target.x, toY: target.y, age: -delay, duration: random(.55, .7), burst: target.burst });
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(paint); }
    },
    destroy() {
      cancelAnimationFrame(frame);
      frame = 0;
      sparks.length = rockets.length = flashes.length = 0;
      if (year) delete year.dataset.spent;
      canvas.width = canvas.height = 0;
    },
  };
}
