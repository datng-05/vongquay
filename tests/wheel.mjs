import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { arrangeNames } from "../src/utils/arrangeNames.js";
import { segmentColor } from "../src/utils/drawWheel.js";
for (const input of ["AABBCC", "AAAAABBC", "AABBC", "AAAABCDE"]) {
  const names = arrangeNames([...input]);
  assert.deepEqual([...names].sort(), [...input].sort());
  const repeats = names.filter((name, i) => name === names[(i + 1) % names.length]);
  assert.equal(repeats.length, Math.max(0, 2 * input.match(/A/g).length - input.length));
}
for (let count = 2; count <= 25; count++) {
  for (let i = 0; i < count; i++) {
    assert.notEqual(segmentColor(i, count), segmentColor((i + 1) % count, count));
  }
}
const baseUrl = process.env.WHEEL_TEST_URL || "http://127.0.0.1:5173/";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const p = await browser.newPage({
    reducedMotion: "reduce",
    deviceScaleFactor: 0.6,
  });
  p.setDefaultTimeout(4000);
  await p.addInitScript(() => {
    window.sounds = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const result = start.apply(this, args);
      window.sounds.push(this.buffer.duration);
      return result;
    };
  });
  p.on("pageerror", (e) => console.error(e));
  await p.goto(baseUrl);
  const demo = await p.inputValue("textarea");
  await p.waitForSelector("canvas");
  await p.evaluate(() => document.fonts.ready);
  const rotor = p.locator(".wheel > span");
  assert.equal(await rotor.evaluate((el) => el.style.transform), "");
  for (const width of [1440, 768, 735, 390]) {
    await p.setViewportSize({
      width,
      height: { 1440: 900, 735: 791, 390: 844 }[width] ?? 1000,
    });
    const expected = {
      1440: [1080, 66, 344, 818, 312, 574],
      735: [16, 859, 703, 584, 671, 377],
      390: [16, 514, 358, 584, 326, 340],
    }[width];
    if (expected) {
      const panel = await p.locator(".panel").boundingBox();
      const list = await p.locator("textarea").boundingBox();
      const actual = [
        panel.x,
        panel.y,
        panel.width,
        panel.height,
        list.width,
        list.height,
      ];
      assert(actual.every((v, i) => Math.abs(v - expected[i]) <= 1));
    }
    const pointer = await p.locator(".pointer").boundingBox();
    assert(pointer.x + pointer.width <= width);
    if (width === 735) {
      const wheel = await p.locator(".wheel").boundingBox();
      assert(Math.abs(wheel.width - width * 0.88) < 1);
      assert(Math.abs(wheel.y - 168) < 1);
      assert((await p.locator("aside").boundingBox()).y > 791);
    }
    const hints = p.locator(".wheel text:visible textPath");
    assert.deepEqual(await hints.allTextContents(), [
      "Click to spin",
      "or press ctrl+enter",
    ]);
    await p.screenshot({ path: "node_modules/" + width + ".png" });
    console.log(
      width,
      await p.locator(".wheel").boundingBox(),
      await p.locator("aside").boundingBox(),
    );
    assert(
      await p.evaluate(
        () =>
          document.body.scrollWidth <= innerWidth &&
          Array.from(document.images).every((i) => i.naturalWidth > 0),
      ),
    );
  }
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.reload();
  await p.waitForSelector(".wheel > span[style]");
  const rate = await rotor.evaluate(async (el) => {
    const sample = () =>
      new Promise((resolve) =>
        requestAnimationFrame((time) =>
          resolve({ time, angle: parseFloat(el.style.transform.slice(7)) }),
        ),
      );
    const start = await sample();
    let end;
    do {
      end = await sample();
    } while (end.time - start.time < 300);
    return (end.angle - start.angle) / (end.time - start.time);
  });
  assert(Math.abs(rate - (2 * Math.PI) / 30000) < 0.000001);
  await p.fill("textarea", "An\nBình\nChi");
  await rotor.evaluate((el) => {
    window.spinFrames = [];
    const observer = new MutationObserver(() => {
      window.spinFrames.push([
        performance.now(),
        parseFloat(el.style.transform.slice(7)),
      ]);
    });
    observer.observe(el, { attributes: true, attributeFilter: ["style"] });
  });
  await p.click(".wheel");
  assert.equal(await p.locator(".wheel svg").count(), 0);
  await p.waitForSelector("dialog p", { timeout: 13000 });
  const winner = await p.locator("dialog p").innerText();
  const durations = await p.evaluate(() => window.sounds);
  console.log("Played sounds", durations.length, [...new Set(durations)]);
  assert(durations.filter((seconds) => seconds < 1).length > 10);
  assert(durations.at(-1) > 1);
  const offsets = await p.evaluate(() => {
    const frames = window.spinFrames;
    const firstFast = frames.findIndex(
      ([, angle], i) => i > 0 && Math.sin(angle - frames[i - 1][1]) > 0.05,
    );
    if (firstFast < 0 || frames[firstFast][0] - frames[0][0] > 500)
      throw Error("Expected a fast start");
    const [stop, finalAngle] = frames.at(-1);
    if (Math.abs(stop - frames[firstFast][0] - 10000) > 300)
      throw Error("Expected a ten-second default spin including the glide");
    return window.spinFrames
      .filter(([time]) => stop - time < 1600)
      .map(([, angle]) => Math.sin(angle - finalAngle));
  });
  assert(offsets[0] < -0.05);
  assert(offsets[0] > -0.3);
  assert(offsets.every((value, i) => !i || value >= offsets[i - 1] - 1e-6));
  assert.equal(offsets.at(-1), 0);
  assert.equal(await p.inputValue("textarea"), "An\nBình\nChi");
  assert((await p.locator("dialog").boundingBox()).width <= 358);
  assert.equal(await p.locator("canvas.fixed").count(), 1);
  const stopped = await rotor.getAttribute("style");
  // Successive bursts should reach both upper corners on mobile.
  for (const side of [0, 0.7]) {
    await p.waitForFunction((x) => {
      const canvas = document.querySelector("canvas.fixed");
      const { width, height } = canvas;
      const pixels = canvas
        .getContext("2d")
        .getImageData(width * x, 0, width * 0.3, height * 0.3).data;
      return pixels.some((value, i) => i % 4 === 3 && value > 0);
    }, side);
  }
  assert.equal(await rotor.getAttribute("style"), stopped);
  await p.getByRole("button", { name: "Remove", exact: true }).click();
  assert.equal(await p.locator("canvas.fixed").count(), 0);
  await p.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  assert.equal(await rotor.getAttribute("style"), stopped);
  assert.equal(await p.locator(".wheel svg").count(), 0);
  await p.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await p.inputValue("textarea"), ["An", "Bình", "Chi"].filter(name => name !== winner).join("\n"));
  await p.reload();
  assert.equal(await p.inputValue("textarea"), demo);
  await p.click(".tab:last-child");
  assert.equal(await p.innerText("li"), winner);
  await p.click(".tab:first-child");
  await p.fill("textarea", "");
  assert(await p.isDisabled(".wheel"));
  await p.fill("textarea", "Duy");
  await p.keyboard.press("Control+Enter");
  assert.equal(await p.innerText("dialog p"), "Duy");
  assert(await p.evaluate(() => window.sounds.at(-1) > 1));
  await p.getByRole("button", { name: "Close", exact: true }).click();
  assert.equal(await p.inputValue("textarea"), "Duy");
  await p.click(".hamburger");
  await p.click('[aria-label="English"]');
  await p.click(".hamburger");
  await p.click('[aria-label="Tùy chỉnh"]');
  await p.fill(
    "dialog input[type=text],dialog input:not([type])",
    "Thử nghiệm",
  );
  await p.keyboard.press("Escape");
  await p.fill("textarea", "Minh\nTrúc\nMinh");
  await p.check("input[type=checkbox]");
  await p.getByText("Xóa tên trùng", { exact: true }).click();
  assert.equal(await p.inputValue("textarea"), "Minh\nTrúc");
  await p.click(".hamburger");
  await p.click('[aria-label="Chia sẻ"]');
  const link = await p.inputValue("dialog input");
  const other = await browser.newPage({
    reducedMotion: "reduce",
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  await other.goto(link);
  assert.equal(await other.inputValue("textarea"), "Minh\nTrúc");
  assert.deepEqual(
    await other.locator(".wheel text:visible textPath").allTextContents(),
    ["Tap to spin"],
  );
  assert(await other.locator(".desktop-image").isVisible());
  await other.check("input[type=checkbox]");
  await other.click(".mobile-add");
  assert.equal(await other.inputValue("textarea"), "Minh\nTrúc\n");
  await other.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const faq = await other.locator('footer a[href="#faq"]').boundingBox();
  await other.touchscreen.tap(faq.x + faq.width / 2, faq.y + faq.height / 2);
  await other.selectOption("#spin-0", "Trúc");
  await other.tap("dialog .primary");
  await other.evaluate(() => window.scrollTo(0, 0));
  await other.tap(".wheel");
  assert.equal(await other.innerText("dialog p"), "Trúc");
  await other.getByRole("button", { name: "Remove", exact: true }).tap();
  await other.fill("textarea", "Minh\nMinh\nTrúc");
  await other.tap('footer a[href="#faq"]');
  await other.selectOption("#spin-0", "Minh");
  await other.tap("dialog .primary");
  await other.tap(".wheel");
  assert.equal(await other.innerText("dialog p"), "Minh");
  await other.getByRole("button", { name: "Remove", exact: true }).tap();
  assert.equal(await other.inputValue("textarea"), "Minh\nTrúc");
  await p.keyboard.press("Escape");
  await p.getByText("Thêm vòng quay", { exact: true }).click();
  assert.equal(await p.inputValue("textarea"), "");
  await p.selectOption("select", "0");
  assert.equal(await p.inputValue("textarea"), "Minh\nTrúc");
  const desktop = await browser.newPage({
    viewport: { width: 1504, height: 792 },
    deviceScaleFactor: 1.25,
    reducedMotion: "reduce",
  });
  await desktop.goto(baseUrl);
  const defaultNames = (await desktop.inputValue("textarea")).split("\n");
  const defaultColors = [
    "rgb(93, 173, 226)",
    "rgb(130, 224, 170)",
    "rgb(247, 220, 111)",
    "rgb(175, 122, 197)",
  ];
  await desktop.click(".wheel");
  const popup = desktop.locator("dialog.winner");
  await popup.waitFor();
  assert.equal((await popup.boundingBox()).width, 640);
  const selected = defaultNames.indexOf(await popup.locator("p").innerText());
  assert.equal(
    await desktop
      .locator(".pointer")
      .evaluate((el) => getComputedStyle(el, "::before").backgroundColor),
    defaultColors[selected % 4],
  );
  assert.equal(
    await popup
      .locator("h2")
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    defaultColors[selected % 4],
  );
  await desktop.keyboard.press("Escape");
  await desktop.fill("textarea", "Charles");
  await desktop.click('[aria-label="Customize"]');
  for (const input of await desktop.locator("input[type=color]").all()) {
    await input.fill("#112233");
  }
  await desktop.keyboard.press("Escape");
  await desktop.click(".wheel");
  await popup.waitFor();
  assert.deepEqual(
    await popup.locator("h2").evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.backgroundColor, style.color];
    }),
    ["rgb(17, 34, 51)", "rgb(255, 255, 255)"],
  );
  await popup.screenshot({ path: "node_modules/winner.png" });
  await desktop.keyboard.press("Escape");
  await desktop.fill("textarea", "An\nBình\nChi");
  await desktop.click('footer a[href="#faq"]');
  const order = ["Chi", "Chi", "An"];
  for (const [i, name] of order.entries()) {
    if (i) await desktop.getByText("+ Add spin", { exact: true }).click();
    await desktop.selectOption("#spin-" + i, name);
  }
  await desktop.click("dialog .primary");
  for (const expected of order) {
    await desktop.click(".wheel");
    assert.equal(await desktop.innerText("dialog p", { timeout: 3000 }), expected);
    await desktop.keyboard.press("Escape");
    assert.equal(await desktop.inputValue("textarea"), "An\nBình\nChi");
  }
  await desktop.reload();
  assert.equal(await desktop.inputValue("textarea"), demo);
  await desktop.click('footer a[href="#faq"]');
  assert.equal(await desktop.inputValue("#spin-0"), "");
  await desktop.keyboard.press("Escape");
  await desktop.click(".wheel");
  assert(defaultNames.includes(await desktop.innerText("dialog p")));
  console.log("PASS");
} finally {
  await browser.close();
}
