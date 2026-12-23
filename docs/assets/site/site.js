// The one script the site adds. It imports the kit, so the kit loads once (adr:jca/20261223062019).
import { getPlayer } from "../jca/jca.js";

const start = () => {
  for (const box of document.querySelectorAll(".site-together")) {
    const button = box.querySelector(".site-play"), all = [...box.querySelectorAll("figure.jca")].map(getPlayer);
    button.hidden = matchMedia("(prefers-reduced-motion: reduce)").matches;
    button.addEventListener("click", () => all.forEach((p) => { p.pause(); p.render(0); p.play(); }));
  }
};
document.readyState === "complete" ? start() : addEventListener("load", start);
