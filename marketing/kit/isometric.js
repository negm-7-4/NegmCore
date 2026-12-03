/*
 * buildBoard({ columns }) — fills .board from data, then flags the page ready
 * for render.cjs once fonts and every image have loaded.
 *
 * Column: { offset: px (vertical shift, masonry), cards: Card[] }
 * Card:
 *   { type: "screen", src, w, h, theme: "light"|"dark", pos: "center top", zoom: 1.8 }
 *     zoom: detail crop — magnifies the screenshot around `pos` (e.g. "62% 40%").
 *   { type: "phone",  src, w, finish: "#1d1f24", pos, status: "#fff" }
 *     status: paints a status-bar strip and drops the screenshot below it,
 *     for captures that start at the app's own top bar (no system status bar).
 *   { type: "html",   html, w, h, theme }
 * Any card also takes `cls`: extra class names for a one-off style (e.g. a hero glow).
 */
(function () {
  const el = (tag, cls, style) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (style) Object.assign(node.style, style);
    return node;
  };

  function screenCard(c) {
    const card = el("div", `card ${c.theme || "light"}`, { width: `${c.w}px`, height: `${c.h}px` });
    const img = el("img", null, { objectPosition: c.pos || "center top" });
    if (c.zoom) Object.assign(img.style, { transform: `scale(${c.zoom})`, transformOrigin: c.pos || "center" });
    img.src = c.src;
    img.alt = "";
    card.append(img);
    return card;
  }

  function phoneCard(c) {
    const phone = el("div", "phone");
    phone.style.setProperty("--pw", `${c.w}px`);
    if (c.finish) phone.style.setProperty("--finish", c.finish);
    const screen = el("div", "screen");
    const img = el("img", c.status ? "below-status" : null, { objectPosition: c.pos || "center top" });
    img.src = c.src;
    img.alt = "";
    if (c.status) screen.append(el("div", "status", { background: c.status }));
    screen.append(el("div", "notch"), img);
    phone.append(screen);
    return phone;
  }

  function htmlCard(c) {
    const card = el("div", `card ${c.theme || "light"}`, { width: `${c.w}px`, height: `${c.h}px` });
    card.innerHTML = c.html;
    return card;
  }

  const build = { screen: screenCard, phone: phoneCard, html: htmlCard };
  const make = (c) => {
    const node = build[c.type](c);
    if (c.cls) node.classList.add(...c.cls.split(" "));
    return node;
  };

  window.buildBoard = function ({ columns }) {
    const board = document.querySelector(".board");
    for (const col of columns) {
      const node = el("div", "col", { marginTop: `${col.offset || 0}px` });
      for (const card of col.cards) node.append(make(card));
      board.append(node);
    }
    const images = [...document.images].map((img) =>
      img.complete ? Promise.resolve() : new Promise((r) => (img.onload = img.onerror = r)),
    );
    Promise.all([document.fonts.ready, ...images]).then(() => {
      document.documentElement.dataset.ready = "true";
    });
  };
})();
