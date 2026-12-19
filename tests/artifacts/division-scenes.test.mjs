import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const env = { window: {} };
const url = new URL("../../public/lessons/division/assets/world-3d.js", import.meta.url);
runInNewContext(readFileSync(url, "utf8"), env);
let guide;
const host = { addEventListener(){}, removeEventListener(){} };
const world = env.window.MerselWorld.mountBrickWall(host, {
  mode: "paint", onPaint(value) { guide = value; }
});
const move = (action, expected, index) => {
  assert.equal(world.navigatePaint(action, index), true);
  assert.equal(guide.current, expected);
  assert.equal(world.getState().mode, "paint");
};
assert.equal(guide.limit, 3);
assert.match(host.innerHTML, /24 ÷ 8 = ؟/);
move("next",1);
assert.match(host.innerHTML,/24 − 8 = 16/);
move("next",2);
move("prev",1);
move("replay",1);
move("step",3,3);
assert.match(host.innerHTML,/24 ÷ 8 = 3/);
move("next",0);
world.update({hasWindow:true,coats:2});
assert.equal(guide.limit,6);
move("step",6,6);
assert.match(host.innerHTML,/44 ÷ 8 = 5\.5/);
assert.equal(guide.done,true);
world.destroy();
