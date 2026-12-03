function initTimerStopwatch() {
  const timerCard = document.getElementById("timer-card");
  const display = document.getElementById("timer-display");
  const status = document.getElementById("timer-status");
  const startPauseButton = document.getElementById("timer-start-pause");
  const resetButton = document.getElementById("timer-reset");
  const modeButtons = Array.from(
    document.querySelectorAll("[data-timer-mode]"),
  );
  const setupPanel = document.getElementById("timer-setup-panel");
  const minutesInput = document.getElementById("timer-minutes");
  const secondsInput = document.getElementById("timer-seconds");

  if (
    !timerCard ||
    !display ||
    !status ||
    !startPauseButton ||
    !resetButton ||
    !setupPanel ||
    !minutesInput ||
    !secondsInput
  ) {
    return;
  }

  let mode = "stopwatch";
  let tickId = null;

  let stopwatchRunning = false;
  let stopwatchStartedAt = 0;
  let stopwatchElapsedMs = 0;

  let countdownRunning = false;
  let countdownEndAt = 0;
  let countdownRemainingMs = 0;

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function formatStopwatch(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const centiseconds = Math.floor((ms % 1000) / 10);

    if (hours > 0) {
      return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
    }

    return `${pad2(minutes)}:${pad2(seconds)}.${pad2(centiseconds)}`;
  }

  function formatCountdown(ms) {
    const safeMs = Math.max(0, ms);
    const totalSeconds = Math.ceil(safeMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
    }

    return `${pad2(minutes)}:${pad2(seconds)}`;
  }

  function isStopwatchMode() {
    return mode === "stopwatch";
  }

  function getTimerDurationMs() {
    const minutes = Math.max(0, Number(minutesInput.value) || 0);
    const seconds = Math.min(59, Math.max(0, Number(secondsInput.value) || 0));
    return (minutes * 60 + seconds) * 1000;
  }

  function setSetupEnabled(enabled) {
    minutesInput.disabled = !enabled;
    secondsInput.disabled = !enabled;
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function updateStartPauseLabel() {
    const running = isStopwatchMode() ? stopwatchRunning : countdownRunning;
    startPauseButton.textContent = running ? "Pause" : "Start";
  }

  function updateDisplay() {
    if (isStopwatchMode()) {
      const current = stopwatchRunning
        ? stopwatchElapsedMs + (Date.now() - stopwatchStartedAt)
        : stopwatchElapsedMs;
      display.textContent = formatStopwatch(current);
      return;
    }

    const current = countdownRunning
      ? countdownEndAt - Date.now()
      : countdownRemainingMs;
    display.textContent = formatCountdown(current);
  }

  function stopTicking() {
    if (tickId !== null) {
      clearInterval(tickId);
      tickId = null;
    }
  }

  function startTicking() {
    stopTicking();
    tickId = setInterval(() => {
      if (isStopwatchMode()) {
        updateDisplay();
        return;
      }

      const remaining = countdownEndAt - Date.now();
      if (remaining <= 0) {
        countdownRunning = false;
        countdownRemainingMs = 0;
        stopTicking();
        updateDisplay();
        updateStartPauseLabel();
        setSetupEnabled(true);
        setStatus("Time's up!");
        return;
      }

      updateDisplay();
    }, 50);
  }

  function pauseAll() {
    if (stopwatchRunning) {
      stopwatchElapsedMs += Date.now() - stopwatchStartedAt;
      stopwatchRunning = false;
    }

    if (countdownRunning) {
      countdownRemainingMs = Math.max(0, countdownEndAt - Date.now());
      countdownRunning = false;
    }

    stopTicking();
    updateDisplay();
    updateStartPauseLabel();
    if (isStopwatchMode()) {
      setSetupEnabled(true);
    } else if (countdownRemainingMs > 0) {
      setSetupEnabled(true);
    }
  }

  function resetCurrentMode() {
    pauseAll();
    setStatus("");

    if (isStopwatchMode()) {
      stopwatchElapsedMs = 0;
      display.textContent = "00:00.00";
      return;
    }

    countdownRemainingMs = getTimerDurationMs();
    display.textContent = formatCountdown(countdownRemainingMs);
    setSetupEnabled(true);
  }

  function applyCountdownDurationFromInputs() {
    if (countdownRunning) return;

    countdownRemainingMs = getTimerDurationMs();
    updateDisplay();
  }

  function updateModeUi() {
    timerCard.dataset.mode = mode;

    modeButtons.forEach((button) => {
      const isActive = button.dataset.timerMode === mode;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    setupPanel.hidden = isStopwatchMode();
    updateStartPauseLabel();

    if (isStopwatchMode()) {
      display.textContent = formatStopwatch(stopwatchElapsedMs);
      setSetupEnabled(true);
    } else {
      if (!countdownRunning && countdownRemainingMs === 0) {
        countdownRemainingMs = getTimerDurationMs();
      }
      display.textContent = formatCountdown(countdownRemainingMs);
      setSetupEnabled(!countdownRunning);
    }
  }

  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const nextMode = button.dataset.timerMode;
      if (nextMode === mode) return;

      pauseAll();
      mode = nextMode;
      setStatus("");
      updateModeUi();
    });
  });

  startPauseButton.addEventListener("click", () => {
    if (isStopwatchMode()) {
      if (stopwatchRunning) {
        pauseAll();
        return;
      }

      stopwatchRunning = true;
      stopwatchStartedAt = Date.now();
      setStatus("Stopwatch running");
      startTicking();
      updateStartPauseLabel();
      return;
    }

    if (countdownRunning) {
      pauseAll();
      return;
    }

    if (countdownRemainingMs <= 0) {
      countdownRemainingMs = getTimerDurationMs();
    }

    if (countdownRemainingMs <= 0) {
      setStatus("Set a duration greater than zero.");
      return;
    }

    countdownRunning = true;
    countdownEndAt = Date.now() + countdownRemainingMs;
    setSetupEnabled(false);
    setStatus("Timer running");
    startTicking();
    updateStartPauseLabel();
  });

  resetButton.addEventListener("click", () => {
    resetCurrentMode();
  });

  minutesInput.addEventListener("change", applyCountdownDurationFromInputs);
  secondsInput.addEventListener("change", applyCountdownDurationFromInputs);

  updateModeUi();
  resetCurrentMode();
}