import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";

gsap.registerPlugin(SplitText, ScrollTrigger, Flip);

export {
  animatePageLoad,
  animateOnScroll,
  animateCardOnScroll,
  animateSearchBar,
  animateHideForm,
  animateShowForm,
  animateFilteredCard,
  animateShowConfirmDelete,
  animateHideConfirmDelete,
  animateDeleteCard,
};

function animatePageLoad() {
  const tl = gsap.timeline();
  const navEle = ["[alt='logo']", "[data-animate='search']", "nav button"];
  const splitHeader = SplitText.create("h1", { type: "chars, words" });
  const splitParagraph = SplitText.create("h1 ~ p", { type: "chars, words" });

  tl.from("nav", {
    y: -100,
    duration: 1,
    clearProps: "transform",
  });
  tl.from(
    navEle,
    {
      y: -100,
      stagger: 0.2,
      clearProps: "transform",
    },
    "<80%",
  );

  tl.from(
    splitHeader.chars,
    {
      y: 30,
      opacity: 0,
      stagger: 0.03,
    },
    "<50%",
  );

  tl.from(
    splitParagraph.chars,
    {
      x: 10,
      opacity: 0,
      stagger: { amount: 0.5 },
    },
    "<50%",
  );

  tl.from(
    "[data-action='card-form']",
    {
      scale: 0,
      opacity: 0,
      duration: 1,
      ease: "power1.out",
    },
    "<50%",
  );
}

function animateOnScroll() {
  const splitSubHeader = SplitText.create("h2", { type: "chars, words" });
  const splitSubP = SplitText.create("h2 ~ p", { type: "words" });
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: "#container",
      start: "top 85%",
    },
  });

  tl.from(splitSubHeader.chars, {
    scale: 2,
    opacity: 0,
    ease: "power1.out",
  });

  tl.from(
    splitSubP.words,
    {
      x: 10,
      opacity: 0,
      stagger: { amount: 0.5 },
      ease: "power1.out",
    },
    "<50%",
  );

  tl.from(
    "ul",
    {
      x: 200,
      opacity: 0,
      ease: "power1.out",
    },
    "<50%",
  );

  tl.from(
    "ul li",
    {
      y: -50,
      opacity: 0,
      stagger: 0.1,
      ease: "power1.out",
    },
    "<50%",
  );

  tl.from(
    ".no-event-msg",
    {
      y: -50,
      opacity: 0,
      ease: "power1.out",
    },
    "<50%",
  );
}

function animateCardOnScroll() {
  ScrollTrigger.getAll()
    .filter((st) => st.vars.trigger?.classList?.contains("card-box"))
    .forEach((st) => st.kill());
  gsap.utils.toArray(".card-box").forEach((card) => {
    gsap.set(card, { y: 0, scale: 1, opacity: 1 }); // ✅ ابقه
    gsap.from(card, {
      scrollTrigger: {
        trigger: card,
        start: "top 90%",
        toggleActions: "play none none reverse",
      },
      y: 30,
      scale: 0.8,
      opacity: 0,
      ease: "back.out",
    });
  });
  ScrollTrigger.refresh();
}

let isSearchBarActive = false;
function animateSearchBar(ele) {
  if (window.innerWidth > 640) return;

  if (isSearchBarActive) {
    gsap.to(ele, {
      left: "200vw",
      ease: "power1.out",
      onComplete: () => {
        gsap.set(ele, {
          left: "-100vw",
        });
      },
    });
    isSearchBarActive = false;
    return;
  }

  gsap.to(ele, {
    left: 0,
    opacity: 1,
    ease: "power1.out",
  });
  isSearchBarActive = true;
}

function animateHideForm(form, onComplete) {
  gsap.to(form, {
    scale: 0,
    opacity: 0,
    height: 0,
    onComplete: () => {
      onComplete();
      ScrollTrigger.refresh();
    },
  });
}

function animateShowForm(form) {
  gsap.set(form, { display: "block" });
  gsap.to(form, {
    scale: 1,
    opacity: 1,
    height: "auto",
    duration: 1,
    onComplete: () => {
      ScrollTrigger.refresh();
    },
  });
}

function animateFilteredCard(cards, filterFn) {
  const passedCards = gsap.utils
    .toArray(cards)
    .filter((card) => !filterFn(card));
  const upcomingCards = gsap.utils
    .toArray(cards)
    .filter((card) => filterFn(card));

  gsap.to(passedCards, {
    opacity: 0,
    scale: 0,
    duration: 0.3,
    onComplete: () => {
      passedCards.forEach((card) => (card.style.display = "none"));

      const state = Flip.getState(cards);

      upcomingCards.forEach((card) => (card.style.display = "block"));

      Flip.from(state, {
        scale: true,
        duration: 0.5,
        ease: "power1.out",
        onEnter: (elements) => {
          gsap.fromTo(
            elements,
            { opacity: 0, scale: 0 },
            { opacity: 1, scale: 1 },
          );
        },
        onComplete: () => {
          ScrollTrigger.refresh();
        },
      });
      ScrollTrigger.refresh();
    },
  });
}

function animateShowConfirmDelete() {
  gsap.from(".pop-up", {
    left: "-100%",
    opacity: 0,
    ease: "back.out",
  });
}

function animateHideConfirmDelete(onComplete) {
  gsap.to(".pop-up", {
    left: "100%",
    opacity: 0,
    ease: "back.in",
    onComplete,
  });
}

function animateDeleteCard(ev, deleteCard) {
  const card = ev.target.closest(".card-box");
  gsap.to(card, {
    scale: 0,
    opacity: 0,
    duration: 1,
    ease: "back.in",
    onComplete: () => {
      deleteCard(ev);
      ScrollTrigger.refresh();
    },
  });
}
