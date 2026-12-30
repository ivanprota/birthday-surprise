// Personalizzazione: inserisci qui il nome della festeggiata se vuoi usarlo nei testi.
const CONFIG = {
  // Facoltativo: URL di un endpoint Formspree (es. https://formspree.io/f/xxxxxxx).
  // Se lasciato vuoto, la scelta viene conservata solo nel browser della festeggiata.
  submissionEndpoint: ""
};

const screens = [...document.querySelectorAll(".screen")];
const progressFill = document.getElementById("progressFill");
let currentScreen = 1;
let selectedChoice = null;
let revealTimer = null;
let navigationTimer = null;
let navigationToken = 0;

const choiceEmojis = {
  "Sushi": "🍣", "Carne": "🥩", "Messicano": "🌮", "Pizza": "🍕",
  "Pesce": "🐟", "Hamburger": "🍔", "Cucina hawaiana": "🍜",
  "Aperitivo": "🥂", "Scegli tu!": "🤷‍♀️"
};

const entranceSelectors = [
  ".illustration", ".eyebrow", "h1", ".body-copy", ".password-hint",
  ".password-form", ".love-note", ".rules-card", ".teasing-copy",
  ".choice-status", ".primary-button", ".micro-copy", ".selected-result"
].join(",");

function revealScreenElements(screen) {
  const items = [...screen.querySelectorAll(entranceSelectors)];
  // La schermata finale mostra il regalo come un unico elemento animato.
  items.forEach((item, index) => {
    item.classList.remove("reveal-step", "is-revealed");
    item.style.setProperty("--reveal-delay", `${index * 1}ms`);
    item.classList.add("reveal-step");
    window.setTimeout(() => item.classList.add("is-revealed"), 80 + index * 1);
  });

  // Le singole regole entrano una dopo l'altra, dopo l'apparizione della card.
  if (screen.id === "screen-3") {
    screen.querySelectorAll(".rule").forEach((item, index) => {
      item.classList.remove("reveal-step", "is-revealed");
      item.style.setProperty("--reveal-delay", `${index * 150}ms`);
      item.classList.add("reveal-step");
      window.setTimeout(() => item.classList.add("is-revealed"), 650 + index * 450);
    });
  }
}

function showScreen(number) {
  if (revealTimer) {
    clearInterval(revealTimer);
    revealTimer = null;
  }
  if (navigationTimer) clearTimeout(navigationTimer);

  const token = ++navigationToken;
  const previous = screens[currentScreen - 1];
  const next = screens[number - 1];

  if (previous && previous !== next) {
    previous.classList.add("leaving");
  }

  navigationTimer = window.setTimeout(() => {
    if (token !== navigationToken) return;
    screens.forEach((screen) => {
      screen.classList.remove("active", "leaving");
    });
    next.classList.add("active");
    currentScreen = number;
    progressFill.style.width = `${(number / screens.length) * 100}%`;
    revealScreenElements(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (number === 5) resetChoiceScreen();
    if (number === 6) launchConfetti();
  }, previous && previous !== next ? 230 : 0);
}

// La prima schermata parte già aperta, ma i suoi contenuti entrano in sequenza.
revealScreenElements(screens[0]);

document.getElementById("passwordForm").addEventListener("submit", (event) => {
  event.preventDefault();
  // Qualsiasi valore, anche vuoto, viene accettato intenzionalmente.
  showScreen(2);
});

document.querySelectorAll(".next-button").forEach((button) => {
  button.addEventListener("click", () => showScreen(Number(button.dataset.next)));
});

document.getElementById("revealButton").addEventListener("click", () => {
  const gift = document.getElementById("bigGift");
  gift.classList.add("open");
  const button = document.getElementById("revealButton");
  button.disabled = true;
  button.textContent = "Preparati... ✨";
  window.setTimeout(() => showScreen(5), 850);
});

function resetChoiceScreen() {
  const cards = [...document.querySelectorAll(".choice-card")];
  const confirmButton = document.getElementById("confirmChoice");
  const status = document.getElementById("choiceStatus");
  const grid = document.getElementById("choicesGrid");
  const showButton = document.getElementById("showChoicesButton");
  const footnote = document.getElementById("choiceFootnote");

  cards.forEach((card) => {
    card.classList.remove("visible", "selected");
    card.disabled = true;
  });
  grid.classList.add("is-hidden");
  confirmButton.classList.add("is-hidden");
  footnote.classList.add("is-hidden");
  showButton.classList.remove("is-hidden");
  showButton.disabled = false;
  showButton.textContent = "Mostra ✨";
  confirmButton.disabled = true;
  selectedChoice = null;
  status.textContent = "Quando sei pronta, premi mostra... ✨";
}

function revealChoices() {
  const cards = [...document.querySelectorAll(".choice-card")];
  const confirmButton = document.getElementById("confirmChoice");
  const status = document.getElementById("choiceStatus");
  const grid = document.getElementById("choicesGrid");
  const showButton = document.getElementById("showChoicesButton");
  const footnote = document.getElementById("choiceFootnote");

  showButton.classList.add("is-hidden");
  grid.classList.remove("is-hidden");
  status.textContent = "Vediamo cosa ti ho preparato... 💗";
  let index = 0;

  const revealNext = () => {
    if (index < cards.length) {
      cards[index].classList.add("visible");
      cards[index].disabled = false;
      index += 1;
      status.textContent = index === cards.length
        ? "E ora... scegli con saggezza! 💗"
        : "Una possibilità alla volta... ✨";
    } else {
      clearInterval(revealTimer);
      revealTimer = null;
      confirmButton.classList.remove("is-hidden");
      footnote.classList.remove("is-hidden");
    }
  };

  revealNext();
  revealTimer = window.setInterval(revealNext, 2000);
}

document.getElementById("showChoicesButton").addEventListener("click", revealChoices);

document.querySelectorAll(".choice-card").forEach((card) => {
  card.addEventListener("click", () => {
    if (card.disabled) return;
    document.querySelectorAll(".choice-card").forEach((item) => item.classList.remove("selected"));
    card.classList.add("selected");
    selectedChoice = card.dataset.choice;
    document.getElementById("confirmChoice").disabled = false;
  });
});

document.getElementById("confirmChoice").addEventListener("click", async () => {
  if (!selectedChoice) return;
  const button = document.getElementById("confirmChoice");
  button.disabled = true;
  button.textContent = "Un attimo...";

  const selection = {
    choice: selectedChoice,
    selectedAt: new Date().toISOString()
  };

  // Memorizzazione locale: utile come fallback, ma non invia la scelta al proprietario.
  try { localStorage.setItem("birthday-surprise-choice", JSON.stringify(selection)); } catch (_) {}

  if (CONFIG.submissionEndpoint) {
    try {
      const response = await fetch(CONFIG.submissionEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(selection)
      });
      if (!response.ok) throw new Error("Invio non riuscito");
    } catch (error) {
      console.error("Non è stato possibile inviare la scelta:", error);
    }
  }

  document.getElementById("resultEmoji").textContent = choiceEmojis[selectedChoice] || "🎁";
  document.getElementById("resultName").textContent = selectedChoice;
  showScreen(6);
});

function launchConfetti() {
  const container = document.getElementById("confetti");
  container.innerHTML = "";
  const colors = ["#e9a9bf", "#dcd3f2", "#f4d8a8", "#c98aa4", "#b8a8df"];
  for (let i = 0; i < 42; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDelay = `${Math.random() * 1.1}s`;
    piece.style.setProperty("--drift", `${Math.random() * 150 - 75}px`);
    container.appendChild(piece);
  }
}
