import { WORDS } from "./words.js";

const board = document.getElementById("board");
const movesEl = document.getElementById("moves");
const foundEl = document.getElementById("found");
const timerEl = document.getElementById("timer");
const statusMessage = document.getElementById("statusMessage");
const newGameBtn = document.getElementById("newGameBtn");
const activityText = document.getElementById("activityText");
const newActivityBtn = document.getElementById("newActivityBtn");

const speechSupported =
  "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
let spanishVoice = null;

let moves = 0;
let startTime = null;
let timerId = null;
let hasStarted = false;
let speakTimeoutId = null;
let gameOver = false;

const TOTAL_CARDS = 60;
const THIEF_CARD = {
  id: "thief",
  text: "ladrón",
  icon: "🕵️‍♂️",
  type: "thief"
};

const ACTIVITY_TEMPLATES = [
  "Di en voz alta: {word}.",
  "Escribe una frase con: {word}.",
  "Cuenta tres cosas relacionadas con: {word}.",
  "Busca la carta con: {word}.",
  "Describe el emoji sin decir la palabra: {word}.",
  "Haz un gesto que represente: {word}."
];

const shuffle = (array) => {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}:${remainder.toString().padStart(2, "0")}`;
};

const preferredVoiceOrder = ["google", "natural", "premium", "microsoft"];

const pickSpanishVoice = (voices) => {
  const spanishVoices = voices.filter((voice) =>
    voice.lang.toLowerCase().startsWith("es")
  );
  if (!spanishVoices.length) return null;

  const scored = spanishVoices
    .map((voice) => {
      const name = voice.name.toLowerCase();
      const rank = preferredVoiceOrder.findIndex((label) =>
        name.includes(label)
      );
      return { voice, rank: rank === -1 ? preferredVoiceOrder.length : rank };
    })
    .sort((a, b) => a.rank - b.rank);

  return scored[0].voice;
};

const loadVoices = () => {
  if (!speechSupported) return;
  const voices = window.speechSynthesis.getVoices();
  spanishVoice = pickSpanishVoice(voices);
};

const speakSpanish = (text) => {
  if (!speechSupported || !text) return;
  window.speechSynthesis.cancel();
  if (speakTimeoutId) {
    window.clearTimeout(speakTimeoutId);
  }
  speakTimeoutId = window.setTimeout(() => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = spanishVoice?.lang || "es-ES";
    if (spanishVoice) {
      utterance.voice = spanishVoice;
    }
    utterance.rate = 0.9;
    utterance.pitch = 1.05;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  }, 120);
};

const stopSpeech = () => {
  if (!speechSupported) return;
  if (speakTimeoutId) {
    window.clearTimeout(speakTimeoutId);
    speakTimeoutId = null;
  }
  window.speechSynthesis.cancel();
};

const updateTimer = () => {
  if (!startTime) {
    timerEl.textContent = "0:00";
    return;
  }
  const seconds = Math.floor((Date.now() - startTime) / 1000);
  timerEl.textContent = formatTime(seconds);
};

const startTimer = () => {
  if (hasStarted) return;
  hasStarted = true;
  startTime = Date.now();
  timerId = window.setInterval(updateTimer, 1000);
};

const stopTimer = () => {
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
  }
  hasStarted = false;
};

const updateStats = () => {
  movesEl.textContent = `${moves}`;
  foundEl.textContent = gameOver ? "Sí" : "No";
};

const showStatus = (message) => {
  statusMessage.textContent = message;
};

const isImageIcon = (icon) =>
  typeof icon === "string" &&
  (/^https?:\/\//i.test(icon) ||
    /^\//.test(icon) ||
    /\.(png|jpe?g|svg|gif|webp)$/i.test(icon));

const createIconMarkup = (icon, alt) => {
  if (isImageIcon(icon)) {
    return `<img class="card-icon" src="${icon}" alt="${alt}" loading="lazy" />`;
  }
  return `<span class="card-emoji" aria-hidden="true">${icon}</span>`;
};

const createCard = ({ id, text, icon, type }) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "card";
  button.dataset.cardId = id;
  button.dataset.text = text;
  button.dataset.icon = icon;
  button.dataset.type = type;
  button.setAttribute("aria-label", "Carta de memoria");
  const iconMarkup = createIconMarkup(icon, text);
  button.innerHTML = `
    <span class="card-inner">
      <span class="card-face card-front">?</span>
      <span class="card-face card-back">
        <span class="icon-bubble">
          ${iconMarkup}
        </span>
        <span class="card-word">${text}</span>
      </span>
    </span>
  `;
  button.addEventListener("click", () => handleCardClick(button));
  return button;
};

const disableAllCards = () => {
  board.querySelectorAll(".card").forEach((card) => {
    card.disabled = true;
  });
};

const handleCardClick = (card) => {
  if (gameOver || card.classList.contains("flipped")) {
    return;
  }

  startTimer();
  card.classList.add("flipped");
  moves += 1;
  updateStats();
  speakSpanish(card.dataset.text);

  if (card.dataset.type === "thief") {
    card.classList.add("thief-found");
    gameOver = true;
    stopTimer();
    showStatus("¡Encontraste al ladrón!");
    updateStats();
    disableAllCards();
  } else {
    showStatus("Sigue buscando al ladrón.");
  }
};

const buildDeck = () => {
  const selection = shuffle(WORDS).slice(0, TOTAL_CARDS - 1);
  const cards = selection.map((word) => ({
    id: word.id,
    text: word.es,
    icon: word.icon,
    type: "word"
  }));
  cards.push(THIEF_CARD);
  return shuffle(cards);
};

const setActivity = () => {
  if (!activityText) return;
  const word = WORDS[Math.floor(Math.random() * WORDS.length)];
  const template =
    ACTIVITY_TEMPLATES[Math.floor(Math.random() * ACTIVITY_TEMPLATES.length)];
  activityText.textContent = template.replace("{word}", word.es);
};

const resetGame = () => {
  stopTimer();
  stopSpeech();
  startTime = null;
  timerEl.textContent = "0:00";
  moves = 0;
  gameOver = false;
  board.innerHTML = "";
  updateStats();
  showStatus("Elige una carta para empezar.");
  setActivity();

  const deck = buildDeck();
  deck.forEach((card) => board.appendChild(createCard(card)));
};

newGameBtn.addEventListener("click", resetGame);

if (newActivityBtn) {
  newActivityBtn.addEventListener("click", setActivity);
}

resetGame();

if (speechSupported) {
  loadVoices();
  window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
}
