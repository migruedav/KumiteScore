const INITIAL_TIME = 90;

const state = {
  aka: 0,
  ao: 0,
  seconds: INITIAL_TIME,
  running: false,
  timerId: null,
  senshu: null,
};

const scoreOutputs = {
  aka: document.querySelector("#aka-score"),
  ao: document.querySelector("#ao-score"),
};

const timerOutput = document.querySelector("#timer");
const statusOutput = document.querySelector("#status");
const toggleButton = document.querySelector("#toggle-timer");
const resetButton = document.querySelector("#reset-match");
const senshuButtons = document.querySelectorAll("[data-senshu]");

const keyboardMap = {
  "1": { side: "aka", points: 1, label: "Yuko" },
  "2": { side: "aka", points: 2, label: "Waza-Ari" },
  "3": { side: "aka", points: 3, label: "Ippon" },
  "4": { side: "ao", points: 1, label: "Yuko" },
  "5": { side: "ao", points: 2, label: "Waza-Ari" },
  "6": { side: "ao", points: 3, label: "Ippon" },
};

function playBuzzer() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    return;
  }

  const audioContext = new AudioContext();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;

  oscillator.type = "square";
  oscillator.frequency.setValueAtTime(620, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.28, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.78);
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function render() {
  scoreOutputs.aka.value = state.aka;
  scoreOutputs.ao.value = state.ao;
  timerOutput.value = formatTime(state.seconds);
  toggleButton.textContent = state.running ? "Yame" : "Hajime";
  senshuButtons.forEach((button) => {
    const isActive = button.dataset.senshu === state.senshu;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function setStatus(message) {
  statusOutput.textContent = message;
}

function flashScore(side) {
  const output = scoreOutputs[side];
  output.classList.remove("flash");
  void output.offsetWidth;
  output.classList.add("flash");
}

function addScore(side, points, label) {
  state[side] += points;
  render();
  flashScore(side);
  setStatus(`${side === "aka" ? "AKA" : "AO"}: ${label} (+${points})`);
}

function subtractPoint(side) {
  state[side] = Math.max(0, state[side] - 1);
  render();
  flashScore(side);
  setStatus(`${side === "aka" ? "AKA" : "AO"}: -1`);
}

function setSenshu(side) {
  state.senshu = side;
  render();
  setStatus(`Senshu: ${side === "aka" ? "AKA" : "AO"}`);
}

function tick() {
  if (state.seconds <= 0) {
    stopTimer();
    setStatus("Tiempo terminado");
    return;
  }

  state.seconds -= 1;
  render();

  if (state.seconds === 0) {
    stopTimer();
    playBuzzer();
    setStatus("Tiempo terminado");
  }
}

function startTimer() {
  if (state.running || state.seconds <= 0) {
    return;
  }

  state.running = true;
  state.timerId = window.setInterval(tick, 1000);
  setStatus("Combate en marcha");
  render();
}

function stopTimer() {
  state.running = false;
  window.clearInterval(state.timerId);
  state.timerId = null;
  render();
}

function toggleTimer() {
  if (state.running) {
    stopTimer();
    setStatus("Pausado");
  } else {
    startTimer();
  }
}

function resetMatch() {
  stopTimer();
  state.aka = 0;
  state.ao = 0;
  state.seconds = INITIAL_TIME;
  state.senshu = null;
  setStatus("Listo");
  render();
}

function adjustTime(delta) {
  state.seconds = Math.max(0, state.seconds + delta);
  if (state.seconds === 0) {
    stopTimer();
  }
  setStatus(delta > 0 ? "Tiempo agregado" : "Tiempo reducido");
  render();
}

document.querySelectorAll(".score-button").forEach((button) => {
  button.addEventListener("click", () => {
    const side = button.dataset.side;
    const points = Number(button.dataset.points);
    const label = button.textContent.replace(/[0-9]/g, "").trim();
    addScore(side, points, label);
  });
});

senshuButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setSenshu(button.dataset.senshu);
  });
});

document.querySelectorAll("[data-adjust]").forEach((button) => {
  button.addEventListener("click", () => {
    adjustTime(Number(button.dataset.adjust));
  });
});

document.querySelectorAll("[data-subtract]").forEach((button) => {
  button.addEventListener("click", () => {
    subtractPoint(button.dataset.subtract);
  });
});

toggleButton.addEventListener("click", toggleTimer);
resetButton.addEventListener("click", resetMatch);

window.addEventListener("keydown", (event) => {
  if (event.repeat) {
    return;
  }

  const scoringAction = keyboardMap[event.key];
  if (scoringAction) {
    addScore(scoringAction.side, scoringAction.points, scoringAction.label);
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();
    toggleTimer();
    return;
  }

  if (event.key.toLowerCase() === "s") {
    setSenshu("aka");
    return;
  }

  if (event.key.toLowerCase() === "d") {
    setSenshu("ao");
    return;
  }

  if (event.key.toLowerCase() === "r") {
    resetMatch();
  }
});

render();
