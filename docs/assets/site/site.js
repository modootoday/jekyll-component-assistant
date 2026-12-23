// The one script the site adds. It imports the kit, so the kit loads once (adr:jca/20261223062019).
import { getPlayer } from "../jca/jca.js";

/** Several scenes that start at the same moment. */
function together(box) {
  const button = box.querySelector(".site-play"), all = [...box.querySelectorAll("figure.jca")].map(getPlayer);
  button.hidden = matchMedia("(prefers-reduced-motion: reduce)").matches;
  button.addEventListener("click", () => all.forEach((p) => { p.pause(); p.render(0); p.play(); }));
}

/** A scene with a choice of shape, frame and colour, and the line that draws the same on another page. */
function studio(box) {
  const fig = box.querySelector("figure.jca"), form = box.querySelector("form"), line = form.querySelector("code"), status = form.querySelector("[role=status]"), player = getPlayer(fig);
  const update = () => {
    const pick = (name) => form.querySelector(`[name=${name}]:checked`), canvas = pick("canvas"), shell = pick("shell").value, scheme = pick("scheme").value;
    Object.assign(fig.dataset, { jcaCanvas: canvas.value, jcaShell: shell, jcaLayout: shell === "phone" ? "phone" : canvas.dataset.layout });
    if (scheme) fig.dataset.jcaScheme = scheme; else delete fig.dataset.jcaScheme;
    player.render(player.frame);
    const own = shell === form.dataset.shell ? "" : ` shell="${shell}"`;
    line.textContent = `{% include jca/scene.html scene="${fig.dataset.jcaScene}" canvas="${canvas.value}"${own}${scheme && ` scheme="${scheme}"`} %}`;
    status.textContent = "";
  };
  form.addEventListener("change", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  form.querySelector("button").addEventListener("click", () => navigator.clipboard.writeText(line.textContent).then(() => "Copied.", () => "Could not copy. Select the text instead.").then((text) => { status.textContent = text; }));
  form.hidden = false;
  update();
}

const start = () => {
  document.querySelectorAll(".site-together").forEach(together);
  document.querySelectorAll(".site-studio").forEach(studio);
};
document.readyState === "complete" ? start() : addEventListener("load", start);
