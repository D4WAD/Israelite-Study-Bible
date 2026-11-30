import { createCanvas } from "canvas";
import { writeFileSync } from "fs";

const sizes = [192, 512];
const BG = "#F6F4F0";
const PRIMARY = "#9B6B52";

for (const size of sizes) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = BG;
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, size * 0.18);
  ctx.fill();

  // Draw a stylised open book
  const cx = size / 2;
  const cy = size / 2;
  const bookW = size * 0.62;
  const bookH = size * 0.45;
  const bx = cx - bookW / 2;
  const by = cy - bookH / 2;

  ctx.strokeStyle = PRIMARY;
  ctx.lineWidth = size * 0.045;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Left page
  ctx.beginPath();
  ctx.moveTo(cx, by + bookH * 0.08);
  ctx.lineTo(bx + size * 0.04, by + bookH * 0.02);
  ctx.lineTo(bx, by + bookH);
  ctx.lineTo(cx, by + bookH);
  ctx.stroke();

  // Right page
  ctx.beginPath();
  ctx.moveTo(cx, by + bookH * 0.08);
  ctx.lineTo(bx + bookW - size * 0.04, by + bookH * 0.02);
  ctx.lineTo(bx + bookW, by + bookH);
  ctx.lineTo(cx, by + bookH);
  ctx.stroke();

  // Spine
  ctx.beginPath();
  ctx.moveTo(cx, by + bookH * 0.08);
  ctx.lineTo(cx, by + bookH);
  ctx.stroke();

  // Lines on left page
  for (let i = 1; i <= 3; i++) {
    const ly = by + bookH * (0.3 + i * 0.18);
    ctx.beginPath();
    ctx.lineWidth = size * 0.022;
    ctx.globalAlpha = 0.5;
    ctx.moveTo(bx + bookW * 0.08, ly);
    ctx.lineTo(cx - bookW * 0.05, ly);
    ctx.stroke();
  }

  // Lines on right page
  for (let i = 1; i <= 3; i++) {
    const ly = by + bookH * (0.3 + i * 0.18);
    ctx.beginPath();
    ctx.moveTo(cx + bookW * 0.05, ly);
    ctx.lineTo(bx + bookW - bookW * 0.08, ly);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  ctx.lineWidth = size * 0.045;

  // Flame / lamp glow above book
  const fx = cx;
  const fy = by - size * 0.1;
  ctx.fillStyle = PRIMARY;
  ctx.beginPath();
  ctx.moveTo(fx, fy - size * 0.08);
  ctx.bezierCurveTo(
    fx + size * 0.06, fy - size * 0.04,
    fx + size * 0.05, fy + size * 0.04,
    fx, fy + size * 0.06
  );
  ctx.bezierCurveTo(
    fx - size * 0.05, fy + size * 0.04,
    fx - size * 0.06, fy - size * 0.04,
    fx, fy - size * 0.08
  );
  ctx.fill();

  writeFileSync(`client/public/icon-${size}.png`, canvas.toBuffer("image/png"));
  console.log(`Generated icon-${size}.png`);
}
