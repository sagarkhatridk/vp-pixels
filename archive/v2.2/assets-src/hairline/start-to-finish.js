/**
 * Start to finish: a camera, a strip of film, four photographs and an album, stacked in the order the studio
 * makes them. Choosing one opens the stack above it and gives it the bright line. Discrete choice, so tweens.
 */
const {
  Cam, circ, disposer, facing, fit, hull, mk, open, pointer, poly, prism, proj, rad, reflect, register, rings, rrect,
  seg, tdone, tset, tval, tween,
} = HL;
const NAMES = ["album", "photographs", "film", "camera"], REST_Z = [0, 23, 42, 58], STEP = 45;
const KZ = Math.cos(rad(30)); // height on screen of one world unit, before the camera's scale

function mount({ stage, svg, read }, value) {
  const bag = disposer(), S = 1.86, C = Cam(45, 0.5, S);
  let lift = value;
  fit(C, [[-50, -34, 0], [50, 34, 0], [50, -34, 0], [-50, 34, 0], [0, 0, REST_Z[3] + 44 + 20]], 200, 166);
  const P = proj(C), front = facing(C);
  const flat = (ring, z) => poly(ring.map((q) => P(q.u, q.v, z)));

  // A solid box with a rounded footprint. `mark` collects the outlines that turn bright when the layer is chosen.
  const box = (g, x0, y0, x1, y1, z0, z1, r, b, mark) => {
    const [ring, inner] = rings(x0, y0, x1, y1, r, b), p = prism(P, front, ring, inner, z0, z1);
    const sil = mk("path", { d: p.sil, class: "sil" }, g); mk("path", { d: p.crease, class: "nf lo" }, g); mark?.push(sil);
  };
  const line = (g, d, cls = "nf") => mk("path", { d, class: cls }, g);

  const draw = [
    (g, m) => { // album: a cover, a block of pages, a cover
      box(g, -40, -29, 40, 29, 0, 2.4, 4, 1.2, m); box(g, -36, -27, 38, 27, 2.4, 9, 2, 0.8); box(g, -40, -29, 40, 29, 9, 11.4, 4, 1.2, m);
      line(g, seg(P(-31, -28.6, 11.4), P(-31, 28.6, 11.4)), "nf");
      line(g, flat(rrect(-16, -13, 26, 13, 1.5, 4), 11.4));
    },
    (g, m) => { // four prints, not quite square to each other
      for (const [x, y] of [[-42, -30], [3, -28], [-39, 4], [6, 6]]) {
        box(g, x, y, x + 38, y + 26, 0, 1.4, 1.6, 0.8, m); line(g, flat(rrect(x + 4, y + 4, x + 34, y + 22, 0.8, 3), 1.4));
        line(g, open([[x + 6, y + 18], [x + 14, y + 10], [x + 20, y + 16], [x + 25, y + 11], [x + 32, y + 18]].map(([u, v]) => P(u, v, 1.4))), "nf lo");
      }
    },
    (g, m) => { // a strip of film with its perforations
      box(g, -58, -14, 58, 14, 0, 1.4, 1.4, 0.7, m);
      for (let i = 0; i < 4; i++) line(g, flat(rrect(-55 + i * 28, -8.5, -29 + i * 28, 8.5, 1.4, 4), 1.4));
      for (let i = 0; i < 16; i++) for (const y of [-11.4, 11.4]) line(g, flat(rrect(-55.4 + i * 7.2, y - 1.2, -52.2 + i * 7.2, y + 1.2, 0.6, 3), 1.4), "nf lo");
    },
    (g, m) => { // a camera, its lens towards the viewer's left
      box(g, -30, -9, 30, 9, 0, 26, 5, 1.6, m); box(g, -11, -7, 11, 7, 26, 34, 3.5, 1.4, m); box(g, 17, -4, 25, 4, 26, 29, 4, 1, m);
      const disc = (r, y) => circ(r, 40).map((q) => P(q.u, y, 13 + q.v)), tube = (r, y0, y1, cls) => mk("path", { d: poly(hull(disc(r, y0).concat(disc(r, y1)))), class: cls }, g);
      tube(12, 9, 11, "sil"); m.push(tube(10.4, 11, 21, "sil")); line(g, poly(disc(10.4, 21))); line(g, poly(disc(7.6, 21)));
      return line(g, poly(disc(4.4, 21)));
    },
  ];

  const all = mk("g", {}, svg); reflect(svg, all, P, front, rings(-40, -29, 40, 29, 4, 1.2)[0], 0, 12);
  let lens;
  const layers = draw.map((fn, i) => {
    // Guides hang from this layer to the one below, and are painted before the layer itself.
    const guides = i ? [[-1, 1], [1, -1]].map(([a, b]) => ({ el: line(all, "", "nf dash"), a, b })) : [];
    const g = mk("g", {}, all), mark = []; lens = fn(g, mark) || lens;
    return { g, mark, guides, z: tween(REST_Z[i]), last: null };
  });
  const HALF = [[40, 29], [40, 29], [40, 14], [30, 9]], TOP = [11.4, 1.4, 1.4, 34];
  lens.classList.add("hi");

  const B = register(stage, (_dt, now) => {
    let moving = false; const z = layers.map((l) => { if (!tdone(l.z, now)) moving = true; return tval(l.z, now); });
    layers.forEach((l, i) => {
      if (l.last === z[i] && (!i || layers[i - 1].seen === z[i - 1])) return;
      l.last = z[i]; l.g.setAttribute("transform", `translate(0 ${(-z[i] * S * KZ).toFixed(2)})`);
      for (const { el, a, b } of l.guides) { const x = a * Math.min(HALF[i][0], HALF[i - 1][0]), y = b * Math.min(HALF[i][1], HALF[i - 1][1]); el.setAttribute("d", seg(P(x, y, z[i]), P(x, y, z[i - 1] + TOP[i - 1]))); }
    });
    layers.forEach((l, i) => { l.seen = z[i]; });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  function pick(a) {
    if (a === act) return;
    const now = performance.now(), from = a < 0 ? act : a; act = a;
    layers.forEach((l, i) => {
      tset(l.z, REST_Z[i] + (a >= 0 && i > a ? lift : 0) + (a > 0 && i === a ? lift * 0.4 : 0), now, Math.abs(i - from) * STEP);
      l.mark.forEach((el) => el.classList.toggle("hi", i === a));
    });
    lens.classList.toggle("hi", a < 0); read.textContent = a < 0 ? "rest" : NAMES[a]; B.wake();
  }
  // The pointer is tested against the resting stack, never the moving one.
  const mid = REST_Z.map((z, i) => P(0, 0, z + (i === 3 ? 15 : TOP[i]))[1]);
  const hit = ([x, y]) => (Math.abs(x - 200) > 130 || y < mid[3] - 60 || y > mid[0] + 62 ? -1 : mid.reduce((best, m, i) => (Math.abs(y - m) < Math.abs(y - mid[best]) ? i : best), 0));
  bag.add(pointer(stage, { move: (p) => pick(hit(p)), leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lift = v; }, destroy: bag.dispose, pick };
}

hairline({
  name: "start-to-finish",
  means: "A camera, its film, the photographs and the album: choosing one opens the stack above it.",
  rules: [1, 2, 6, 10],
  range: [8, 14, 20],
  tour: [[200, 95], [200, 170], [200, 200], [200, 245], null],
  mount,
});
