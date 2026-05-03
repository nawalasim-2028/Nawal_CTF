const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

document.querySelectorAll(".collapsible-card").forEach((card) => {
  const toggle = card.querySelector(".card-toggle");
  const content = card.querySelector(".collapsible-content");

  if (!toggle || !content) return;

  toggle.addEventListener("click", () => {
    const isOpen = card.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
});

const intelDrawer = document.querySelector(".intel-drawer");
const intelDrawerToggle = document.querySelector(".intel-drawer-toggle");
const drawerClose = document.querySelector(".drawer-close");

function setIntelDrawer(open) {
  if (!intelDrawer || !intelDrawerToggle) return;

  intelDrawer.classList.toggle("is-open", open);
  intelDrawerToggle.setAttribute("aria-expanded", String(open));
}

if (intelDrawer && intelDrawerToggle) {
  intelDrawerToggle.addEventListener("click", () => {
    setIntelDrawer(!intelDrawer.classList.contains("is-open"));
  });
}

if (drawerClose) {
  drawerClose.addEventListener("click", () => setIntelDrawer(false));
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setIntelDrawer(false);
  }
});

const authStorageKey = "deadlockMysteryUser";

function getStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem(authStorageKey) || "null");
  } catch {
    return null;
  }
}

function isAuthenticated() {
  const stored = getStoredAuth();
  return Boolean(stored?.alias);
}

function requireAuthentication() {
  const path = window.location.pathname;
  const isLevelPage = /level\d+\.html$/.test(path);
  const isCertificatePage = /certificate\.html$/.test(path);
  if ((isLevelPage || isCertificatePage) && !isAuthenticated()) {
    window.location.href = "login.html";
  }
}

const certificateLink = document.getElementById("certificateLink");

function getStoredAlias() {
  const stored = getStoredAuth();
  return stored?.alias || "";
}

function allLevelsCompleted(progress = ensureProgress()) {
  return Array.from({ length: 12 }, (_, idx) => Boolean(progress.completedLevels?.[idx + 1])).every(Boolean);
}

function updateCertificateLink() {
  if (!certificateLink) return;
  certificateLink.hidden = !allLevelsCompleted();
}

function renderCertificatePage() {
  if (!window.location.pathname.endsWith("certificate.html")) return;
  const auth = getStoredAuth();
  const alias = auth?.alias?.trim() || "UNKNOWN H4X0R";
  const progress = ensureProgress();
  const complete = allLevelsCompleted(progress);
  const lockedPanel = document.getElementById("certificateLocked");
  const certificateCard = document.getElementById("certificateCard");
  const aliasTarget = document.getElementById("certificateAlias");
  const cardAlias = document.getElementById("cardAlias");
  const certificateName = document.getElementById("certificateName");
  const certificateOwner = document.getElementById("certificateOwner");
  const certificateDate = document.getElementById("certificateDate");
  const downloadBtn = document.getElementById("downloadCertificate");
  const certificateStatus = document.getElementById("certificateStatus");

  if (!complete || !auth?.alias) {
    if (lockedPanel) lockedPanel.hidden = false;
    if (certificateCard) certificateCard.hidden = true;
    if (downloadBtn) downloadBtn.disabled = true;
    if (certificateStatus) certificateStatus.textContent = "Complete all 12 levels to unlock this certificate.";
    return;
  }

  if (lockedPanel) lockedPanel.hidden = true;
  if (certificateCard) certificateCard.hidden = false;
  if (aliasTarget) aliasTarget.textContent = alias;
  if (cardAlias) cardAlias.textContent = `Alias: ${alias}`;
  if (certificateName) certificateName.textContent = alias;
  if (certificateOwner) certificateOwner.textContent = alias;
  if (certificateDate) certificateDate.textContent = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  if (certificateStatus) certificateStatus.textContent = "Your signature is engraved in the DeadLock ledger.";

  if (downloadBtn) {
    downloadBtn.disabled = false;
    downloadBtn.onclick = () => {
      const downloadName = alias.replace(/[^A-Za-z0-9_-]/g, "_");
      const url = generateCertificatePNG(alias, certificateDate?.textContent || "");
      const link = document.createElement("a");
      link.href = url;
      link.download = `DeadLock-${downloadName}-Certificate.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
  }
}

function generateCertificatePNG(alias, issueDate) {
  const width = 1400;
  const height = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#0b111a");
  bg.addColorStop(0.15, "#08111b");
  bg.addColorStop(0.4, "#001a19");
  bg.addColorStop(1, "#03080c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(0,255,136,0.35)";
  ctx.lineWidth = 16;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  const glow = ctx.createRadialGradient(width * 0.8, height * 0.18, 0, width * 0.8, height * 0.18, 260);
  glow.addColorStop(0, "rgba(0,255,136,0.45)");
  glow.addColorStop(1, "rgba(0,255,136,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(255,255,255,0.06)";
  for (let i = 0; i < 28; i += 1) {
    ctx.fillRect(80 + i * 42, 180, 18, 880);
  }

  ctx.fillStyle = "#00ff88";
  ctx.font = "bold 64px Inter";
  ctx.fillText("DEADLOCK MYSTERY", 100, 160);

  ctx.fillStyle = "#f4fff7";
  ctx.font = "700 44px Inter";
  ctx.fillText("Certificate of Full Clearance", 100, 240);

  ctx.fillStyle = "rgba(0,255,136,0.28)";
  ctx.fillRect(100, 280, width - 220, 3);

  ctx.fillStyle = "#f4fff7";
  ctx.font = "600 42px Inter";
  ctx.fillText(`Alias: ${alias}`, 100, 360);

  ctx.font = "500 34px Inter";
  ctx.fillStyle = "rgba(244,255,247,0.9)";
  ctx.fillText("Status: Hacker Certification Unlocked", 100, 430);

  ctx.font = "500 32px Inter";
  ctx.fillStyle = "rgba(0,255,136,0.8)";
  ctx.fillText(`Score: ${ensureProgress().points} points`, 100, 500);
  ctx.fillText(`Issued: ${issueDate}`, 100, 550);

  ctx.fillStyle = "rgba(0,255,136,0.12)";
  ctx.fillRect(100, 610, width - 220, 1);

  ctx.font = "700 136px Inter";
  ctx.fillStyle = "rgba(0,255,136,0.12)";
  ctx.fillText("H4X", 860, 760);

  ctx.fillStyle = "#00ff88";
  ctx.font = "700 48px Inter";
  ctx.fillText("FINAL NODE", 100, 760);

  ctx.strokeStyle = "rgba(0,255,136,0.45)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(100, 820);
  ctx.lineTo(width - 100, 820);
  ctx.stroke();

  ctx.font = "600 28px Inter";
  ctx.fillStyle = "#aaffc9";
  ctx.fillText("Certificate generated from alias and verified completion of all 12 levels.", 100, 880);

  return canvas.toDataURL("image/png");
}

function markLoginContinue() {
  if (!isAuthenticated()) return;
  const path = window.location.pathname;
  if (path.endsWith("login.html")) {
    const continueBtn = document.getElementById("continueBtn");
    if (continueBtn) continueBtn.hidden = false;
  }
}

// ====== Level page query selectors
const levelWorkspace = document.querySelector(".level-workspace");
const terminalOpenButtons = document.querySelectorAll(".terminal-open");
const terminalClose = document.querySelector(".terminal-close");
const terminalForm = document.getElementById("terminalForm");
const terminalInput = document.getElementById("terminalInput");
const terminalOutput = document.getElementById("ctfTerminalOutput");
const solvedCount = document.getElementById("levelSolvedCount");

// ====== Level context and user identity
function getPageLevel() {
  if (document.body.dataset.level) {
    return document.body.dataset.level;
  }

  const match = window.location.pathname.match(/level(\d+)\.html$/i);
  return match ? `level${match[1]}` : "level1";
}

const pageLevel = getPageLevel();
const terminalUser = pageLevel === "level1" ? "ari" : "alice";
const progressStorageKey = "deadlockMysteryProgress";
const levelNames = {
  1: "Recon Pulse",
  2: "Packet Trace",
  3: "Hash Fracture",
  4: "Whisper in the Code",
  5: "Proxy Mirage",
  6: "Kernel Ghost",
  7: "Cipher Bloom",
  8: "Firewall Choir",
  9: "Zero Day Orbit",
  10: "Root Wake",
  11: "Black Ice",
  12: "The DeadLock Flag"
};

function getUserProgress() {
  try {
    return JSON.parse(localStorage.getItem(progressStorageKey)) || {};
  } catch {
    return {};
  }
}

function saveUserProgress(progress) {
  localStorage.setItem(progressStorageKey, JSON.stringify(progress));
}

function ensureProgress() {
  const progress = getUserProgress();
  progress.currentLevel = progress.currentLevel || 1;
  progress.points = typeof progress.points === "number" ? progress.points : 1200;
  progress.completedLevels = progress.completedLevels || {};
  progress.solvedFlags = progress.solvedFlags || {};
  progress.bonusAwarded = progress.bonusAwarded || {};
  saveUserProgress(progress);
  return progress;
}

function getLevelNumber() {
  const match = pageLevel.match(/level(\d+)/);
  return match ? Number(match[1]) : null;
}

function getLevelName(level) {
  return levelNames[level] || `Level ${level}`;
}

function getNextLevelPath(levelNum) {
  return levelNum >= 1 && levelNum < 12 ? `level${levelNum + 1}.html` : null;
}

function updateNextLevelButton() {
  const levelNum = getLevelNumber();
  const button = document.getElementById("nextLevelBtn");
  if (!button || !levelNum) {
    return;
  }

  const nextPath = getNextLevelPath(levelNum);
  if (!nextPath) {
    button.hidden = true;
    return;
  }

  const totalTasks = document.querySelectorAll(".task-card").length;
  const solved = document.querySelectorAll(".task-card.is-solved").length;
  const unlocked = totalTasks > 0 && solved === totalTasks;

  button.hidden = false;
  button.disabled = !unlocked;
  button.textContent = unlocked
    ? `Proceed to Level ${levelNum + 1}`
    : `Complete all tasks to unlock Level ${levelNum + 1}`;

  button.onclick = () => {
    if (unlocked) {
      window.location.href = nextPath;
    }
  };
}

function hydrateLevelTasks() {
  const progress = ensureProgress();
  const solvedFlags = progress.solvedFlags?.[pageLevel] || [];
  if (!solvedFlags.length) return;

  document.querySelectorAll(".task-card").forEach((task) => {
    const expectedFlag = task.dataset.flag;
    if (!expectedFlag || !solvedFlags.includes(expectedFlag)) return;

    task.classList.add("is-solved");
    const input = task.querySelector("input");
    const submit = task.querySelector(".submit-flag");
    const result = task.querySelector(".flag-result");
    if (input) input.disabled = true;
    if (submit) submit.disabled = true;
    if (result) {
      result.classList.remove("error");
      result.classList.add("success");
      result.textContent = "Flag already captured.";
    }
  });
}

function addNextLevelButton() {
  const taskStack = document.querySelector(".task-stack");
  const levelActions = document.querySelector(".level-actions");
  const container = taskStack || levelActions;
  if (!container) return;

  let nextButton = document.getElementById("nextLevelBtn");
  if (!nextButton) {
    nextButton = document.createElement("button");
    nextButton.id = "nextLevelBtn";
    nextButton.type = "button";
    nextButton.className = "secondary-cta next-level-btn";
    nextButton.textContent = "Checking next level...";
    container.appendChild(nextButton);
  }

  updateNextLevelButton();
}

function updateHeaderPoints() {
  const headerPoints = document.getElementById("headerPoints");
  if (headerPoints) {
    headerPoints.textContent = String(ensureProgress().points);
  }
}

function refreshIntelPanel() {
  const progress = ensureProgress();
  const currentStage = document.getElementById("currentStage");
  const currentObjective = document.getElementById("currentObjective");
  const intelScore = document.getElementById("intelScore");
  const nextUnlock = document.getElementById("nextUnlock");
  const estimateTime = document.getElementById("estimateTime");

  if (currentStage) {
    currentStage.textContent = `Level ${progress.currentLevel}`;
  }
  if (currentObjective) {
    currentObjective.textContent = getLevelName(progress.currentLevel);
  }
  if (intelScore) {
    intelScore.textContent = String(progress.points);
  }
  if (nextUnlock) {
    nextUnlock.textContent = getLevelName(Math.min(progress.currentLevel + 1, 12));
  }
  const threatRating = progress.currentLevel >= 8 ? "Critical" : progress.currentLevel >= 4 ? "Elevated" : "Normal";
  const threatElement = document.getElementById("intelThreat");
  if (threatElement) {
    threatElement.textContent = threatRating;
  }
  if (estimateTime) {
    const hours = Math.max(1, 8 - progress.currentLevel);
    const minutes = Math.max(10, 48 - progress.currentLevel * 2);
    estimateTime.textContent = `${hours}h ${minutes}m`;
  }
}

function markFlagSolved(flag) {
  const level = pageLevel;
  const progress = ensureProgress();
  progress.solvedFlags[level] = progress.solvedFlags[level] || [];
  if (progress.solvedFlags[level].includes(flag)) {
    return false;
  }

  progress.solvedFlags[level].push(flag);
  progress.points += 120;
  saveUserProgress(progress);
  updateHeaderPoints();
  refreshIntelPanel();
  return true;
}

function completeLevelIfFinished() {
  const levelNum = getLevelNumber();
  if (!levelNum) return;

  const totalTasks = document.querySelectorAll(".task-card").length;
  const solved = document.querySelectorAll(".task-card.is-solved").length;
  if (solved !== totalTasks || totalTasks === 0) return;

  const progress = ensureProgress();
  if (!progress.completedLevels[levelNum]) {
    progress.completedLevels[levelNum] = true;
    progress.points += 300;
    progress.currentLevel = Math.min(levelNum + 1, 12);
    saveUserProgress(progress);
  }

  updateHeaderPoints();
  refreshIntelPanel();
  updateCertificateLink();
  updateNextLevelButton();
}

function initializeProgress() {
  const progress = ensureProgress();
  const levelNum = getLevelNumber();
  if (levelNum && progress.currentLevel < levelNum) {
    progress.currentLevel = levelNum;
    saveUserProgress(progress);
  }
  updateHeaderPoints();
  refreshIntelPanel();
}

// ====== Terminal response maps for each active level
const terminalCommandsByLevel = {
  level1: {
    help: [
      "Available commands:",
      "pwd",
      "whoami",
      "ls /vault",
      "cat /vault/welcome.txt",
      "scan localhost",
      "grep beacon /logs/auth.log",
      "decode ZGVhZGxvY2tfcmVjb25fcHVsc2U=",
      "clear"
    ],
    pwd: ["/home/ari"],
    whoami: ["ari"],
    "ls /vault": [
      "recon-map.txt",
      "welcome.txt",
      "encoded-fragment.b64",
      "FLAG: DM{recon_map_found}"
    ],
    "cat /vault/welcome.txt": [
      "Welcome Ari.",
      "The first access token was copied before lockdown.",
      "FLAG: DM{ari_entry_token}"
    ],
    "scan localhost": [
      "Starting DeadLock mini scan...",
      "22/tcp closed ssh",
      "80/tcp filtered http",
      "8080/tcp open escape-panel",
      "FLAG: DM{open_port_8080}"
    ],
    "grep beacon /logs/auth.log": [
      "03:14:08 auth.notice deadlock-soc beacon=shadow-beacon user=unknown",
      "FLAG: DM{shadow_beacon_seen}"
    ],
    "decode ZGVhZGxvY2tfcmVjb25fcHVsc2U=": [
      "decoded: A3thonix2.0",
      "FLAG: A3thonix2.0"
    ]
  },
  level2: {
    help: [
      "Available commands:",
      "pwd",
      "whoami",
      "ls /captures",
      "tcpdump -r /captures/session.pcap",
      "strings /captures/session.pcap | grep token",
      "grep \"Authorization\" /captures/session.pcap",
      "decode 746f6b656e5f6e6574",
      "clear"
    ],
    pwd: ["/home/alice"],
    whoami: ["alice"],
    "ls /captures": [
      "session.pcap",
      "notes.txt",
      "FLAG: DM{packet_capture_ready}"
    ],
    "tcpdump -r /captures/session.pcap": [
      "reading packet capture...",
      "10:12:22 IP 10.0.0.5.443 > 10.0.0.12.52014: Flags [P.], seq 1:88, ack 1",
      "10:12:22 IP 10.0.0.12.52014 > 10.0.0.5.443: Flags [P.], seq 1:102, ack 89",
      "FLAG: DM{tcpdump_session_seen}"
    ],
    "strings /captures/session.pcap | grep token": [
      "session_token=token_net",
      "http_token=hidden_payload",
      "FLAG: DM{http_header_token}"
    ],
    "grep \"Authorization\" /captures/session.pcap": [
      "Authorization: Bearer 746f6b656e5f6e6574",
      "FLAG: DM{hidden_payload_found}"
    ],
    "decode 746f6b656e5f6e6574": [
      "decoded: token_net",
      "FLAG: DM{packet_trace_complete}"
    ]
  }
};

const terminalCommands = terminalCommandsByLevel[pageLevel] || terminalCommandsByLevel.level1;

function writeTerminalLine(content, type = "output") {
  if (!terminalOutput) return;

  const line = document.createElement("p");
  const label = document.createElement("span");
  label.textContent = type === "command" ? terminalUser : "vm";
  line.append(label, ` ${content}`);
  terminalOutput.appendChild(line);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function setTerminal(open) {
  if (!levelWorkspace) return;

  levelWorkspace.classList.toggle("terminal-active", open);
  if (open && terminalInput) {
    terminalInput.focus();
  }
}

terminalOpenButtons.forEach((button) => {
  button.addEventListener("click", () => setTerminal(true));
});

if (terminalClose) {
  terminalClose.addEventListener("click", () => setTerminal(false));
}

if (terminalForm && terminalInput) {
  terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const command = terminalInput.value.trim();
    if (!command) return;

    writeTerminalLine(`$ ${command}`, "command");
    terminalInput.value = "";

    if (command === "clear") {
      terminalOutput.innerHTML = "";
      return;
    }

    const response = terminalCommands[command];
    if (!response) {
      writeTerminalLine("command not found. Type 'help' for available commands.");
      return;
    }

    response.forEach((line) => writeTerminalLine(line));
  });
}

function updateSolvedCount() {
  if (!solvedCount) return;

  const solved = document.querySelectorAll(".task-card.is-solved").length;
  solvedCount.textContent = String(solved);
  refreshIntelPanel();
  updateNextLevelButton();
}

document.querySelectorAll(".hint-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const task = button.closest(".task-card");
    if (!task) return;

    const isOpen = task.classList.toggle("hint-open");
    button.setAttribute("aria-expanded", String(isOpen));
  });
});

document.querySelectorAll(".task-card").forEach((task) => {
  const input = task.querySelector("input");
  const submit = task.querySelector(".submit-flag");
  const result = task.querySelector(".flag-result");
  const expectedFlag = task.dataset.flag;

  if (!input || !submit || !result || !expectedFlag) return;

  submit.addEventListener("click", () => {
    const value = input.value.trim();
    const isCorrect = value === expectedFlag;

    result.classList.remove("success", "error");
    result.classList.add(isCorrect ? "success" : "error");
    result.textContent = isCorrect ? "Correct flag accepted." : "Incorrect flag. Use the terminal and hint.";

    if (isCorrect) {
      const isNew = markFlagSolved(expectedFlag);
      task.classList.add("is-solved");
      input.disabled = true;
      submit.disabled = true;
      updateSolvedCount();
      if (isNew) {
        completeLevelIfFinished();
      }
    }
  });
});

if (window.lucide) {
  window.lucide.createIcons();
}

requireAuthentication();
markLoginContinue();
initializeProgress();
hydrateLevelTasks();
addNextLevelButton();
updateCertificateLink();
renderCertificatePage();

const canvas = document.getElementById("particleCanvas");
const ctx = canvas?.getContext("2d");
const particles = [];
const pointer = { x: 0, y: 0, active: false };
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function seedParticles() {
  particles.length = 0;
  const count = Math.min(80, Math.max(34, Math.floor(window.innerWidth / 20)));

  for (let index = 0; index < count; index += 1) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      radius: Math.random() * 1.8 + 0.8,
      hue: Math.random() > 0.58 ? "0, 255, 136" : "45, 212, 191"
    });
  }
}

function drawParticles() {
  if (!canvas || !ctx) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles.forEach((particle, index) => {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
    if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${particle.hue}, 0.75)`;
    ctx.shadowColor = `rgba(${particle.hue}, 0.55)`;
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;

    for (let next = index + 1; next < particles.length; next += 1) {
      const other = particles[next];
      const dx = particle.x - other.x;
      const dy = particle.y - other.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 120) {
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(other.x, other.y);
        ctx.strokeStyle = `rgba(0, 255, 136, ${0.09 * (1 - distance / 120)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    if (pointer.active) {
      const dx = particle.x - pointer.x;
      const dy = particle.y - pointer.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 150) {
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.strokeStyle = `rgba(214, 168, 79, ${0.14 * (1 - distance / 150)})`;
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(drawParticles);
}

if (canvas && ctx) {
  resizeCanvas();
  seedParticles();

  if (!prefersReducedMotion) {
    drawParticles();
  }

  window.addEventListener("resize", () => {
    resizeCanvas();
    seedParticles();
  });

  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  });

  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });
}
