const gameBoard = document.querySelector("#game-board");
const movesDisplay = document.querySelector("#moves");
const matchesDisplay = document.querySelector("#matches");
const timerDisplay = document.querySelector("#timer");
const messageDisplay = document.querySelector("#message");
const restartButton = document.querySelector("#restart");

const characters = [
  "Goku", "Vegeta", "Gohan", "Piccolo",
  "Trunks", "Bulma", "Frieza", "Cell"
];

let moves = 0;
let matches = 0;
let firstCard = null;
let boardLocked = false;
let timerId = null;
let flipBackId = null;
let startTime = 0;

function updateTimer() {
  const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;

  timerDisplay.textContent =
    `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function turnCardFaceDown(card) {
  card.textContent = "";
  card.classList.add("face-down");
  card.setAttribute("aria-label", `Card ${card.dataset.number}, face down`);
}

function flipCard(card) {
  if (boardLocked || card === firstCard || card.disabled) {
    return;
  }

  // Start the timer on the first valid click of the round.
  if (timerId === null) {
    startTime = Date.now();
    timerId = setInterval(updateTimer, 1000);
  }

  const character = card.dataset.character;
  card.classList.remove("face-down");
  card.textContent = character;
  card.setAttribute("aria-label", `Card ${card.dataset.number}, ${character}`);

  // Remember the first card and wait for a second pick.
  if (firstCard === null) {
    firstCard = card;
    return;
  }

  // Picking a second card completes one move.
  moves++;
  movesDisplay.textContent = moves;

  if (firstCard.dataset.character === character) {
    matches++;
    matchesDisplay.textContent = matches;

    firstCard.disabled = true;
    card.disabled = true;
    firstCard = null;

    if (matches === characters.length) {
      clearInterval(timerId);
      timerId = null;
      updateTimer();

      messageDisplay.textContent =
        `You found all ${matches} pairs in ${moves} moves!`;
    }

    return;
  }

  // Leave the wrong pair visible for one second.
  boardLocked = true;

  flipBackId = setTimeout(() => {
    turnCardFaceDown(firstCard);
    turnCardFaceDown(card);

    firstCard = null;
    boardLocked = false;
    flipBackId = null;
  }, 1000);
}

function startGame() {
  // Cancel any timer or pending flip from the previous round.
  clearInterval(timerId);
  clearTimeout(flipBackId);
  timerId = null;
  flipBackId = null;

  moves = 0;
  matches = 0;
  firstCard = null;
  boardLocked = false;

  movesDisplay.textContent = "0";
  matchesDisplay.textContent = "0";
  timerDisplay.textContent = "00:00";
  messageDisplay.textContent = "";
  gameBoard.replaceChildren();

  // Make two copies of each character and shuffle the deck.
  const deck = [...characters, ...characters];

  for (let i = deck.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));

    const currentCard = deck[i];
    deck[i] = deck[randomIndex];
    deck[randomIndex] = currentCard;
  }

  // Create one button for each shuffled card.
  for (let i = 0; i < deck.length; i++) {
    const card = document.createElement("button");

    card.type = "button";
    card.classList.add("card");
    card.dataset.character = deck[i];
    card.dataset.number = i + 1;
    turnCardFaceDown(card);

    card.addEventListener("click", () => {
      flipCard(card);
    });

    gameBoard.appendChild(card);
  }
}

restartButton.addEventListener("click", startGame);
startGame();