import "./style.css";

import editIcon from './assets/icons/edit.svg'
import deleteIcon from './assets/icons/delete.svg'
import dateIcon from './assets/icons/date.svg'

import {
  animatePageLoad,
  animateOnScroll,
  animateSearchBar,
  animateHideForm,
  animateShowForm,
  animateFilteredCard,
  animateShowConfirmDelete,
  animateHideConfirmDelete,
  animateDeleteCard,
  animateCardOnScroll
} from "./animation";

const searchBtn = document.querySelector('[data-action="search"]');
const searchInput = document.querySelector("#search");
const eventNameInput = document.querySelector("#name");
const eventSubTitleInput = document.querySelector("#organization");
const eventDateInput = document.querySelector("#date");
const addCardSubmitBtn = document.querySelector('[data-action="add-card"]');
const cardContainer = document.querySelector('[data-card="container"]');
const addCardBtn = document.querySelector('[data-action="show-card"]');
const hideFormBtn = document.querySelector('[data-action="hide-form"]');
const formContainer = document.querySelector('[data-action="card-form"]');
const filterBtns = document.querySelectorAll(
  '[data-action="all"], [data-action="upcoming"], [data-action="passed"]',
);

// ===== State =====
let searchTimeOut;
let currentEditId = null;

// ===== Element Structure =====
let cardInfo = ({ title, subTitle, date }) => {
  return `
     <div class="card-info">
        <div class="card-edit">
          <div data-action="edit"><img src="${editIcon}" alt="edit"></div>
          <div data-action="delete"><img src="${deleteIcon}" alt="delete"></div>
        </div>

        <div class="card-title-box">
          <h3 >${title}</h3>
          <p>${subTitle}</p>
        </div>

        <div class="card-date-box">
          <div><img src="${dateIcon}" alt="date"></div>
          <p>${date}</p>
        </div>
      </div>
`;
};

let cardCountdown = (timeObj) => {
  let { eventDate, eventId, days, hours, minutes, seconds } = timeObj;
  return `
      <div>
        <p class="live">Live Countdown</p>
        <div class="timer-box" data-timer="${eventId}" data-date="${eventDate}">
          <div>
            <div data-unit="days">${days || "00"}</div>
            <div>DAYS</div>
          </div>
          <div>
            <div data-unit="hours">${hours || "00"}</div>
            <div >HRS</div>
          </div>
          <div>
            <div data-unit="minutes">${minutes || "00"}</div>
            <div>MINS</div>
          </div>
          <div>
            <div data-unit="seconds">${seconds || "00"}</div>
            <div>SECS</div>
          </div>
        </div>
      </div>
`;
};

let confirmPopup = () => `
     <p>Are you sure you want to delete this event?</p>
     <div>
       <button class="delete" data-action="confirm-delete">Yes, delete</button>
       <button class="cancel" data-action="cancel-delete">No, keep it</button>
     </div>
`;

// ===== Main Functions =====
if (localStorage.events) createEventsCard();

function addCard() {
  if (!validateInputs()) return;
  const event = buildEventObject();
  cardContainer.querySelector("[data-msg='createEvent']")?.remove();
  saveEvent(event);
  renderCard(event);
  inputReset();
  animateCardOnScroll()
}

function editCard(e) {
  const timerId = e.target.closest(".card-box").querySelector(".timer-box")
    .dataset.timer;
  const events = JSON.parse(localStorage.events);
  const event = events.find((ev) => ev.eventId === Number(timerId));
  const title = event.title;
  const subTitle = event.subTitle;
  const date = event.eventDate;
  currentEditId = timerId;

  formContainer.classList.add("active");
  addCardSubmitBtn.innerHTML = "Save Changes";

  eventNameInput.value = title;
  eventSubTitleInput.value = subTitle;
  eventDateInput.value = msToInputDate(date);
}

function deleteCard(e) {
  const cardBox = e.target.closest(".card-box");
  const timerId = cardBox.querySelector(".timer-box").dataset.timer;
  let events = JSON.parse(localStorage.events);
  events = events.filter((event) => event.eventId !== Number(timerId));
  localStorage.events = JSON.stringify(events);
  cardBox.remove();
  showNoEventMsg();
}

function saveChanges() {
  updateEventInStorage();
  updateCardInDom();
  formContainer.classList.remove("active");
  inputReset();
}

// ===== Helper Functions =====
function validateInputs() {
  let isValid =
    !eventNameInput.value || !eventSubTitleInput.value || !eventDateInput.value;
  if (isValid) {
    addCardSubmitBtn.nextElementSibling.classList.add("active");
    return false;
  }
  addCardSubmitBtn.nextElementSibling.classList.remove("active");
  return true;
}

function buildEventObject() {
  const title = eventNameInput.value;
  const subTitle = eventSubTitleInput.value;
  const date = eventDateInput.value;
  const eventDate = new Date(eventDateInput.value).getTime();
  let timerId = 0;

  if (localStorage.timerId) {
    timerId = Number(localStorage.timerId);
  }

  return {
    eventId: timerId,
    title,
    subTitle,
    date: formatDate(date),
    eventDate,
  };
}

function saveEvent(event) {
  let events = [];
  let timerId = 0;
  if (localStorage.events) {
    events = JSON.parse(localStorage.events);
    timerId = Number(localStorage.timerId);
  }
  timerId++;
  events.push(event);
  localStorage.events = JSON.stringify(events);
  localStorage.timerId = JSON.stringify(timerId);
}

function renderCard(event) {
  let cardBox = document.createElement("div");
  cardBox.classList.add("card-box");
  cardBox.innerHTML =
    cardInfo(event) +
    cardCountdown({ ...event, ...calculateCountdown(event.eventDate) });
  cardContainer.append(cardBox);
  startCountdown(event.eventId);
}

function updateCardInDom() {
  const cardBox = document
    .querySelector(`[data-timer='${currentEditId}']`)
    .closest(".card-box");
  const title = cardBox.querySelector("h3");
  const subTitle = cardBox.querySelector("p");
  const date = cardBox.querySelector(".card-date-box p");
  title.textContent = eventNameInput.value;
  subTitle.textContent = eventSubTitleInput.value;
  date.textContent = formatDate(eventDateInput.value);
}

function updateEventInStorage() {
  let events = JSON.parse(localStorage.events);
  const timerId = Number(currentEditId);

  events = events.map((event) => {
    if (event.eventId === timerId) {
      return {
        ...event,
        title: eventNameInput.value,
        subTitle: eventSubTitleInput.value,
        date: formatDate(eventDateInput.value),
        eventDate: new Date(eventDateInput.value).getTime(),
      };
    }
    return event;
  });

  localStorage.events = JSON.stringify(events);
}

function createEventsCard() {
  const events = JSON.parse(localStorage.events);
  events.forEach((event) => {
    let cardBox = document.createElement("div");
    cardBox.classList.add("card-box");
    cardBox.innerHTML = cardInfo(event) + cardCountdown(event);
    cardContainer.append(cardBox);
    startCountdown(event.eventId);
  });
}

function formatDate(dateStr) {
  let date = new Date(dateStr);
  let month = date.toLocaleDateString("en", { month: "long" }).toUpperCase();
  let day = date.getDate();
  let year = date.getFullYear();

  let hour = new Date().getHours();
  let minute = new Date().getMinutes();

  return `${month} ${day}, ${year} • ${hour}:${minute}`;
}

function msToInputDate(ms) {
  const date = new Date(ms);
  return date.toISOString().split("T")[0];
}

function showNoEventMsg() {
  if (cardContainer.childElementCount === 0) {
    cardContainer.innerHTML = `<p class="no-event-msg" data-msg="createEvent">No events added yet. Start by creating a new event.</p>`;
  }
}
showNoEventMsg();

function inputReset() {
  eventNameInput.value = "";
  eventSubTitleInput.value = "";
  eventDateInput.value = "";
  addCardSubmitBtn.innerHTML = "Add Event";
}

// ===== Countdown =====
function startCountdown(timerId) {
  const timerEl = document.querySelector(`[data-timer="${timerId}"]`);
  const targetDate = timerEl.dataset.date;

  const intervalId = setInterval(() => {
    let { days, hours, minutes, seconds, diff } =
      calculateCountdown(targetDate);

    if (diff <= 0) {
      const cardBox = timerEl.closest(".card-box");
      let editBtn = cardBox.querySelector("[data-action='edit']");
      editBtn.style.display = "none";
      clearInterval(intervalId);
      updateDisplay(timerEl, 0, 0, 0, 0);
      timerEl.closest(".card-box").classList.add("passed");
      return;
    }

    updateDisplay(timerEl, days, hours, minutes, seconds);
  }, 1000);
}

function calculateCountdown(date) {
  let targetDate = Number(date);
  let now = new Date().getTime();
  let diff = targetDate - now;
  let days = Math.floor(diff / (1000 * 60 * 60 * 24));
  let hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  let minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  let seconds = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, minutes, seconds, diff };
}

function updateDisplay(timerEl, days, hours, minutes, seconds) {
  const pad = (n) => String(n).padStart(2, "0");
  timerEl.querySelector('[data-unit="days"]').textContent = pad(days);
  timerEl.querySelector('[data-unit="hours"]').textContent = pad(hours);
  timerEl.querySelector('[data-unit="minutes"]').textContent = pad(minutes);
  timerEl.querySelector('[data-unit="seconds"]').textContent = pad(seconds);
}

// ===== Event Listeners =====
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const cards = document.querySelectorAll(".card-box");
    const action = btn.dataset.action;

    animateFilteredCard(cards, (card) => {
      if (action === "all") return true;
      if (action === "upcoming") return !card.classList.contains("passed");
      if (action === "passed") return card.classList.contains("passed");
    });
  });
});

searchBtn.addEventListener("click", () => {
  animateSearchBar(searchInput);
  searchInput.focus();
});

searchInput.addEventListener("input", (e) => {
  clearTimeout(searchTimeOut);
  searchTimeOut = setTimeout(() => {
    const cards = document.querySelectorAll(".card-box");
    const searchTerm = e.target.value.toLowerCase();
    cards.forEach((card) => {
      let title = card.querySelector("h3").textContent.toLowerCase();
      if (title.includes(searchTerm)) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  }, 500);
});

addCardBtn.addEventListener("click", () => {
  formContainer.classList.add("active");
  animateShowForm(formContainer);
  eventNameInput.focus();
});

hideFormBtn.addEventListener("click", () => {
  animateHideForm(formContainer, () => {
    formContainer.style.display = "none";
  });
  inputReset();
});

document.forms[0].addEventListener("submit",(e) => {
  e.preventDefault();

  if (addCardSubmitBtn.innerHTML === "Save Changes") {
    saveChanges();
    return;
  }
  addCard();

})

cardContainer.addEventListener("click", (e) => {
  if (e.target.closest("[data-action='delete']")) {
    let oldPopup = document.querySelector(".pop-up");
    oldPopup?.remove();
    const popup = document.createElement("div");
    popup.classList.add("pop-up");
    popup.innerHTML = confirmPopup();
    document.body.append(popup);
    animateShowConfirmDelete();
    const confirmDeleteBtn = popup.querySelector(
      '[data-action="confirm-delete"]',
    );
    const cancelDeleteBtn = popup.querySelector(
      '[data-action="cancel-delete"]',
    );

    confirmDeleteBtn.addEventListener("click", () => {
      animateDeleteCard(e,deleteCard)
      animateHideConfirmDelete(() => popup.remove());
    });

    cancelDeleteBtn.addEventListener("click", () => {
      animateHideConfirmDelete(() => popup.remove());
    });
  } else if (e.target.closest("[data-action='edit']")) {
    animateShowForm(formContainer);
    editCard(e);
    formContainer.scrollIntoView({behavior: "smooth", block: "center"});
  }
});

document.addEventListener("DOMContentLoaded", () => {
  animatePageLoad();
  animateOnScroll();
  animateCardOnScroll()

});
