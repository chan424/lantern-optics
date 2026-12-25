const canvas = document.getElementById("optics");
const ctx = canvas.getContext("2d");
const angleSlider = document.getElementById("angle");
const angleValue = document.getElementById("angle-value");
const surfaceSelect = document.getElementById("surface");
const iAngleEl = document.getElementById("i-angle");
const rAngleEl = document.getElementById("r-angle");
const tAngleEl = document.getElementById("t-angle");
const notesEl = document.getElementById("notes");
const resetBtn = document.getElementById("reset");

const STORAGE_KEY = "lantern-optics-settings";

const media = {
  glass: 1.5,
  water: 1.33,
  air: 1.0,
  exit: 1.5 // n1 for glass to air
};

function loadSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const { angle, surface } = JSON.parse(saved);
      if (angle != null) angleSlider.value = angle;
      if (surface) surfaceSelect.value = surface;
    }
  } catch (e) {}
}

function saveSettings() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      angle: Number(angleSlider.value),
      surface: surfaceSelect.value
    })
  );
}

function deg(rad) {
  return (rad * 180) / Math.PI;
}

function rad(deg) {
  return (deg * Math.PI) / 180;
}

function draw() {
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Surface line
  const midY = h * 0.55;
  ctx.strokeStyle = "#0c4a6e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(40, midY);
  ctx.lineTo(w - 40, midY);
  ctx.stroke();

  // Normal
  ctx.strokeStyle = "#94a3b8";
  ctx.setLineDash([6, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w / 2, midY - 160);
  ctx.lineTo(w / 2, midY + 160);
  ctx.stroke();
  ctx.setLineDash([]);

  const iDeg = Number(angleSlider.value);
  const iRad = rad(iDeg);
  const surface = surfaceSelect.value;

  // Incident ray (from upper left)
  const hitX = w / 2;
  const hitY = midY;
  const rayLen = 180;
  const startX = hitX - rayLen * Math.sin(iRad);
  const startY = hitY - rayLen * Math.cos(iRad);

  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(hitX, hitY);
  ctx.stroke();

  // Arrow head on incident
  drawArrow(startX, startY, hitX, hitY, "#dc2626");

  // Reflection always
  const refX = hitX + rayLen * Math.sin(iRad);
  const refY = hitY - rayLen * Math.cos(iRad);
  ctx.beginPath();
  ctx.moveTo(hitX, hitY);
  ctx.lineTo(refX, refY);
  ctx.stroke();
  drawArrow(hitX, hitY, refX, refY, "#dc2626");

  let tDeg = null;
  let note = "Equal angles of incidence and reflection.";

  if (surface === "mirror") {
    tAngleEl.textContent = "—";
    notesEl.textContent = note;
  } else {
    let n1 = 1.0;
    let n2 = media.glass;
    if (surface === "water") n2 = media.water;
    if (surface === "exit") {
      n1 = 1.5;
      n2 = 1.0;
    }

    const sinT = (n1 / n2) * Math.sin(iRad);
    if (Math.abs(sinT) > 1) {
      // Total internal reflection
      tAngleEl.textContent = "TIR";
      note = `Total internal reflection. Critical angle ≈ ${Math.round(deg(Math.asin(n2 / n1)))}°.`;
      notesEl.textContent = note;
    } else {
      const tRad = Math.asin(sinT);
      tDeg = Math.round(deg(tRad));
      tAngleEl.textContent = tDeg + "°";

      // Refracted ray downward
      const refRaxX = hitX + rayLen * Math.sin(tRad);
      const refRaxY = hitY + rayLen * Math.cos(tRad);
      ctx.strokeStyle = "#2563eb";
      ctx.beginPath();
      ctx.moveTo(hitX, hitY);
      ctx.lineTo(refRaxX, refRaxY);
      ctx.stroke();
      drawArrow(hitX, hitY, refRaxX, refRaxY, "#2563eb");

      note = `n₁ = ${n1}, n₂ = ${n2}. Snell's law holds.`;
      if (surface === "exit") note += " Ray bends away from the normal.";
      else note += " Ray bends toward the normal.";
      notesEl.textContent = note;
    }
  }

  iAngleEl.textContent = iDeg;
  rAngleEl.textContent = iDeg;
  angleValue.textContent = iDeg;

  // Labels
  ctx.fillStyle = "#1c1917";
  ctx.font = "14px system-ui";
  ctx.fillText("incident", startX - 10, startY - 8);
  ctx.fillText("reflected", refX - 20, refY - 8);
  if (tDeg != null && surface !== "mirror") {
    ctx.fillStyle = "#2563eb";
    ctx.fillText("refracted", hitX + 10, hitY + 30);
  }

  ctx.fillStyle = "#0c4a6e";
  ctx.font = "13px system-ui";
  const label = surface === "mirror" ? "mirror" : surface === "water" ? "water" : surface === "exit" ? "glass → air" : "glass";
  ctx.fillText(label, w / 2 - 30, midY + 22);
}

function drawArrow(x1, y1, x2, y2, color) {
  const headLen = 10;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
}

function update() {
  draw();
  saveSettings();
}

angleSlider.addEventListener("input", update);
surfaceSelect.addEventListener("change", update);
resetBtn.addEventListener("click", () => {
  angleSlider.value = 30;
  surfaceSelect.value = "mirror";
  update();
});

loadSettings();
update();
