const TARGET_YEAR = 2027;

const welcomeScreen = document.getElementById("welcome-screen");
const vaultScreen = document.getElementById("vault-screen");
const openVaultBtn = document.getElementById("open-vault-btn");
const backToWelcomeBtn = document.getElementById("back-to-welcome");
const lettersGrid = document.getElementById("letters-grid");

const modal = document.getElementById("letter-modal");
const closeModalBtn = document.getElementById("close-modal");
const modalMonth = document.getElementById("modal-month");
const modalTitle = document.getElementById("modal-title");
const modalPhotoWrap = document.getElementById("modal-photo-wrap");
const modalPhoto = document.getElementById("modal-photo");
const modalBody = document.getElementById("modal-body");
const modalExtra = document.getElementById("modal-extra");
const modalSign = document.getElementById("modal-sign");

const bgMusic = document.getElementById("bg-music");
const musicToggle = document.getElementById("music-toggle");
const toast = document.getElementById("toast");
const secretTrigger = document.getElementById("secret-trigger");

// Preview ke liye true kar sakti hain; GitHub deploy se pehle false rakhein
let testUnlockAll = false;
let secretClicks = 0;
let clickTimer;

function isMonthUnlocked(monthIndex) {
  if (testUnlockAll) return true;
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  return year > TARGET_YEAR || (year === TARGET_YEAR && month >= monthIndex);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function renderLetters() {
  lettersGrid.innerHTML = "";

  LETTERS_2027.forEach((letter, index) => {
    const monthIndex = letter.monthIndex ?? (letter.month ? letter.month - 1 : index);
    const unlocked = isMonthUnlocked(monthIndex);
    const card = document.createElement("button");
    card.type = "button";
    card.className = `envelope-card ${unlocked ? "unlocked" : "locked"}`;
    card.setAttribute("aria-disabled", String(!unlocked));

    const num = String(index + 1).padStart(2, "0");
    card.innerHTML = `
      <p class="month-num">Letter ${num}</p>
      <div class="card-icon">${unlocked ? "💌" : "🔒"}</div>
      <h3 class="card-month">${letter.monthName}</h3>
      <span class="card-status">${unlocked ? "Tap to open" : `Opens 1st ${letter.monthName}`}</span>
    `;

    card.addEventListener("click", () => {
      if (unlocked) {
        openLetter(letter);
      } else {
        showToast(`Pakray gaye! Abhi ${letter.monthName} aaya hi nahi hai — thora sabr kar lo.`);
      }
    });
    lettersGrid.appendChild(card);
  });
}

function openLetter(letter) {
  modalMonth.textContent = `${letter.monthName} ${TARGET_YEAR}`;
  modalTitle.textContent = letter.title;
  modalBody.textContent = letter.body;
  modalExtra.textContent = letter.extra;

  if (modalSign) {
    modalSign.textContent = letter.sign || "— Always cheering for you";
  }

  if (letter.photo) {
    modalPhoto.src = letter.photo;
    modalPhoto.alt = `${letter.monthName} memory`;
    modalPhotoWrap.hidden = false;
  } else {
    modalPhoto.removeAttribute("src");
    modalPhotoWrap.hidden = true;
  }

  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}

openVaultBtn.addEventListener("click", () => {
  welcomeScreen.classList.remove("active");
  vaultScreen.classList.add("active");
  renderLetters();
});

backToWelcomeBtn.addEventListener("click", () => {
  vaultScreen.classList.remove("active");
  welcomeScreen.classList.add("active");
});

closeModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

if (musicToggle && bgMusic) {
  musicToggle.addEventListener("click", async () => {
    if (!bgMusic.currentSrc && !bgMusic.querySelector("source")?.getAttribute("src")) return;
    if (bgMusic.paused) {
      try {
        await bgMusic.play();
        musicToggle.textContent = "♪ Music On";
        musicToggle.setAttribute("aria-pressed", "true");
      } catch {
        showToast("assets/music.mp3 add karein ya browser interaction check karein.");
      }
    } else {
      bgMusic.pause();
      musicToggle.textContent = "♪ Music Off";
      musicToggle.setAttribute("aria-pressed", "false");
    }
  });
}

if (secretTrigger) {
  secretTrigger.addEventListener("click", () => {
    secretClicks++;
    clearTimeout(clickTimer);
    clickTimer = setTimeout(() => { secretClicks = 0; }, 1000);

    if (secretClicks === 3) {
      testUnlockAll = !testUnlockAll;
      secretClicks = 0;
      renderLetters();
      showToast(testUnlockAll ? "Test Mode ON: All 12 unlocked." : "Test Mode OFF: Date lock active.");
    }
  });
}

renderLetters();