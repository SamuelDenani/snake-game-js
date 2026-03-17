import "./style.css";
import { Game } from "./game";

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
  <canvas width="25" height="25"></canvas>
  <span class="points"></span>
  <span class="state"></span>
`;

new Game(180);
