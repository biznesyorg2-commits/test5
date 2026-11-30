(function () {
  "use strict";

  /* ---------- Sticky header state on scroll ---------- */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (window.scrollY > 12) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  }
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById("navToggle");
  var primaryNav = document.getElementById("primaryNav");
  navToggle.addEventListener("click", function () {
    var isOpen = primaryNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });
  primaryNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      primaryNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- Hero configurator ---------- */
  var configGrid = document.getElementById("configuratorGrid");
  var configResult = document.getElementById("configuratorResult");
  var configResultText = document.getElementById("configuratorResultText");
  if (configGrid) {
    configGrid.querySelectorAll(".config-option").forEach(function (btn) {
      btn.addEventListener("click", function () {
        configGrid.querySelectorAll(".config-option").forEach(function (b) {
          b.setAttribute("aria-selected", "false");
        });
        btn.setAttribute("aria-selected", "true");
        configResultText.textContent = btn.getAttribute("data-result");
        configResult.hidden = false;
      });
    });
  }

  /* ---------- Booking multi-step form ---------- */
  var form = document.getElementById("bookingForm");
  if (form) {
    var steps = Array.prototype.slice.call(form.querySelectorAll(".form-step"));
    var progressSteps = Array.prototype.slice.call(form.querySelectorAll(".progress-step"));
    var current = 0;
    var backBtn = document.getElementById("stepBack");
    var nextBtn = document.getElementById("stepNext");
    var submitBtn = document.getElementById("stepSubmit");
    var successMsg = document.getElementById("formSuccess");
    var errorMsg = document.getElementById("formError");

    function render() {
      steps.forEach(function (s, i) {
        s.classList.toggle("is-active", i === current);
      });
      progressSteps.forEach(function (p, i) {
        p.classList.toggle("is-active", i === current);
        p.classList.toggle("is-done", i < current);
      });
      backBtn.hidden = current === 0;
      nextBtn.hidden = current === steps.length - 1;
      submitBtn.hidden = current !== steps.length - 1;
    }

    nextBtn.addEventListener("click", function () {
      if (current < steps.length - 1) {
        current++;
        render();
      }
    });
    backBtn.addEventListener("click", function () {
      if (current > 0) {
        current--;
        render();
      }
    });

    // Pill selectors (radio-like buttons) within any step.
    // If the group has a data-syncs attribute, the chosen label is written
    // into the matching hidden input so it travels with the Web3Forms submission.
    form.querySelectorAll(".pill-group").forEach(function (group) {
      var syncTargetId = group.getAttribute("data-syncs");
      var syncTarget = syncTargetId ? document.getElementById(syncTargetId) : null;

      group.querySelectorAll(".pill").forEach(function (pill) {
        pill.addEventListener("click", function () {
          group.querySelectorAll(".pill").forEach(function (p) {
            p.setAttribute("aria-checked", "false");
          });
          pill.setAttribute("aria-checked", "true");
          if (syncTarget) syncTarget.value = pill.textContent.trim();
        });
      });
    });

    var submitBtnDefaultLabel = submitBtn.textContent;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      errorMsg.hidden = true;
      successMsg.hidden = true;
      submitBtn.disabled = true;
      submitBtn.textContent = "Wysyłanie…";

      var accessKey = form.querySelector('[name="access_key"]').value;
      if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
        // No real key configured yet — this only happens in the demo/dev state.
        console.warn(
          "DriveCare demo: wklej prawdziwy Web3Forms access key w index.html, aby formularz realnie wysyłał zgłoszenia."
        );
        successMsg.hidden = false;
        submitBtn.textContent = "Zgłoszenie wysłane";
        return;
      }

      var formData = new FormData(form);

      fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      })
        .then(function (res) {
          return res.json();
        })
        .then(function (data) {
          if (data.success) {
            successMsg.hidden = false;
            submitBtn.textContent = "Zgłoszenie wysłane";
          } else {
            throw new Error(data.message || "Nieznany błąd Web3Forms");
          }
        })
        .catch(function (err) {
          console.error("Web3Forms error:", err);
          errorMsg.hidden = false;
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtnDefaultLabel;
        });
    });

    render();
  }

  /* ---------- Problem -> solution accordion (single open) ---------- */
  function setupAccordionGroup(selectorTrigger) {
    var triggers = document.querySelectorAll(selectorTrigger);
    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var isOpen = trigger.getAttribute("aria-expanded") === "true";
        trigger.setAttribute("aria-expanded", String(!isOpen));
      });
    });
  }
  setupAccordionGroup(".problem-trigger");
  setupAccordionGroup(".faq-trigger");

  /* ---------- Services tabs ---------- */
  var servicesNav = document.getElementById("servicesNav");
  if (servicesNav) {
    var tabs = Array.prototype.slice.call(servicesNav.querySelectorAll(".service-tab"));
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");

        var targetId = tab.getAttribute("data-target");
        document.querySelectorAll(".service-panel").forEach(function (panel) {
          var match = panel.id === targetId;
          panel.hidden = !match;
          panel.classList.toggle("is-active", match);
        });
      });
    });
  }

  /* ---------- Journey progress on scroll ---------- */
  var journeyTrack = document.getElementById("journeyTrack");
  var journeyFill = document.getElementById("journeyFill");
  var journeyDesc = document.getElementById("journeyDesc");
  if (journeyTrack) {
    var journeySteps = Array.prototype.slice.call(journeyTrack.querySelectorAll(".journey-step"));

    function activateJourney(index) {
      journeySteps.forEach(function (s, i) {
        s.classList.toggle("is-active", i <= index);
      });
      var pct = (index / (journeySteps.length - 1)) * 100;
      journeyFill.style.width = pct + "%";
      journeyDesc.textContent = journeySteps[index].getAttribute("data-desc");
    }

    journeySteps.forEach(function (step, i) {
      step.addEventListener("click", function () {
        activateJourney(i);
      });
    });

    var journeyObserver = new IntersectionObserver(
      function (entries) {
        if (entries[0].isIntersecting) {
          var idx = 0;
          var raf = function () {
            if (idx < journeySteps.length) {
              activateJourney(idx);
              idx++;
              setTimeout(raf, 220);
            }
          };
          raf();
          journeyObserver.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    journeyObserver.observe(journeyTrack);

    activateJourney(0);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll(
    ".section-inner > h2, .configurator, .vehicle-card, .status-board, .compare-grid"
  );
  revealTargets.forEach(function (el) {
    el.classList.add("reveal");
  });
  var revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealTargets.forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ---------- Reviews ticker: pause on hover/focus ---------- */
  var reviewsTrack = document.querySelector(".reviews-track");
  if (reviewsTrack) {
    var ticker = reviewsTrack.closest(".reviews-ticker");
    ticker.addEventListener("mouseenter", function () {
      reviewsTrack.style.animationPlayState = "paused";
    });
    ticker.addEventListener("mouseleave", function () {
      reviewsTrack.style.animationPlayState = "running";
    });
  }
})();

/* ==========================================================
   CHATBOT: bot scenariuszowy (bez AI, 0 zł)
   Cała treść rozmowy jest w obiekcie FLOW poniżej — edytuj tylko tam.
   ========================================================== */
(function () {
  "use strict";

  var launcher = document.getElementById("cbLauncher");
  var panel = document.getElementById("cbPanel");
  if (!launcher || !panel) return;
  var log = document.getElementById("cbLog");
  var closeBtn = document.getElementById("cbClose");
  var restartBtn = document.getElementById("cbRestart");

  var PHONE = "+48 555 000 555";
  var PHONE_HREF = "tel:+48555000555";
  var state = {};
  var started = false;
  var busy = false;

  var MENU = { label: "Wróć do menu", to: "start", quiet: true };
  var BOOK = { label: "Umów wizytę", to: "book_service", primary: true };
  var CALL = { label: "Zadzwoń", href: PHONE_HREF };

  /* ---------- Treść rozmowy (fikcyjne dane demo) ---------- */
  var FLOW = {
    start: {
      text: ["Cześć! Jestem wirtualnym asystentem DriveCare.", "W czym mogę pomóc?"],
      options: [
        { label: "Cennik", to: "cennik" },
        { label: "Godziny i adres", to: "godziny" },
        { label: "Mam problem z autem", to: "problem" },
        { label: "Pytania o wizytę", to: "pytania" },
        BOOK,
        { label: "Rozmowa z człowiekiem", to: "kontakt" }
      ]
    },

    cennik: {
      html:
        "<p>Przykładowe ceny (dane demo):</p>" +
        '<ul class="cb-prices">' +
        "<li><span>Diagnostyka komputerowa</span><span>od 120 zł</span></li>" +
        "<li><span>Wymiana oleju</span><span>od 100 zł</span></li>" +
        "<li><span>Serwis klimatyzacji</span><span>od 180 zł</span></li>" +
        "<li><span>Wymiana kół</span><span>od 120 zł</span></li>" +
        "<li><span>Kontrola zawieszenia</span><span>od 100 zł</span></li>" +
        "</ul>" +
        "<p>Dokładną wycenę dostajesz przed rozpoczęciem naprawy.</p>",
      options: [{ label: "Co obejmuje diagnostyka?", to: "diag" }, BOOK, MENU]
    },

    diag: {
      text: [
        "Diagnostyka obejmuje komputerowy odczyt błędów, kasowanie błędów, kontrolę parametrów oraz diagnostykę silnika i elektroniki.",
        "Trwa zwykle od 20 do 40 minut."
      ],
      options: [
        { label: "Umów diagnostykę", to: "book_term", set: { service: "Diagnostyka" }, primary: true },
        { label: "Cennik", to: "cennik" },
        MENU
      ]
    },

    godziny: {
      text: [
        "Pracujemy od poniedziałku do piątku w godzinach 8:00–18:00 oraz w soboty od 9:00 do 13:00.",
        "Adres: ul. Demonstracyjna 10, 00-000 Miasto Demo."
      ],
      options: [
        { label: "Czy jesteście teraz otwarci?", to: "teraz" },
        { label: "Czy są dziś wolne stanowiska?", to: "wolne" },
        BOOK,
        MENU
      ]
    },

    teraz: {
      text: function () {
        var d = new Date();
        var day = d.getDay();
        var h = d.getHours() + d.getMinutes() / 60;
        var open = (day >= 1 && day <= 5 && h >= 8 && h < 18) || (day === 6 && h >= 9 && h < 13);
        return open
          ? ["Tak, teraz jesteśmy otwarci. Możesz zadzwonić albo od razu przyjechać."]
          : ["Teraz mamy zamknięte. Zgłoszenie możesz zostawić online, a my odezwiemy się w godzinach pracy."];
      },
      options: [CALL, BOOK, MENU]
    },

    wolne: {
      text: [
        "Dziś wolne jest jedno stanowisko (Stanowisko 04). To dane demonstracyjne, tak jak tablica „Dzisiaj w serwisie” na stronie."
      ],
      options: [BOOK, MENU]
    },

    problem: {
      text: ["Co się dzieje z Twoim autem?"],
      options: [
        { label: "Świeci kontrolka", to: "p_kontrolka" },
        { label: "Piszczą hamulce", to: "p_hamulce" },
        { label: "Dziwne dźwięki", to: "p_dzwieki" },
        { label: "Klimatyzacja nie chłodzi", to: "p_klima" },
        { label: "Auto wibruje lub ściąga", to: "p_wibracje" },
        { label: "Problem z odpalaniem", to: "p_odpalanie" },
        MENU
      ]
    },

    pytania: {
      text: ["Wybierz pytanie:"],
      options: [] // uzupełniane niżej z tablicy FAQ
    },

    kontakt: {
      text: [
        "Najszybciej porozmawiasz z mechanikiem przez telefon: " + PHONE + ".",
        "Odbieramy w godzinach pracy: pon–pt 8:00–18:00, sob 9:00–13:00."
      ],
      options: [
        { label: "Zadzwoń", href: PHONE_HREF, primary: true },
        { label: "Umów online", to: "book_service" },
        MENU
      ]
    },

    /* ---- Rezerwacja: bot zbiera usługę i termin, resztę dokańcza formularz ---- */
    book_service: {
      text: ["Na jaką usługę chcesz się umówić?"],
      options: ["Diagnostyka", "Opony", "Hamulce", "Olej", "Klimatyzacja", "Inne"]
        .map(function (s) { return { label: s, to: "book_term", set: { service: s } }; })
        .concat([MENU])
    },

    book_term: {
      text: function () {
        return ["Usługa: " + state.service + ".", "Kiedy chcesz przyjechać?"];
      },
      options: ["Dzisiaj", "Jutro", "Ten tydzień", "Inny termin"]
        .map(function (t) { return { label: t, to: "book_done", set: { term: t } }; })
        .concat([{ label: "Zmień usługę", to: "book_service", quiet: true }])
    },

    book_done: {
      text: function () {
        return [
          "Mam: " + state.service + ", termin: " + state.term + ".",
          "Przeniosę Cię do formularza z tymi wyborami. Wystarczy dodać auto i numer telefonu."
        ];
      },
      options: [
        { label: "Przejdź do formularza", run: "fillForm", primary: true },
        { label: "Zmień termin", to: "book_term", quiet: true },
        MENU
      ]
    },

    po_form: {
      text: ["Gotowe. Formularz czeka na stronie. Gdybyś miał jeszcze jakieś pytanie, wybierz poniżej."],
      options: [MENU]
    }
  };

  /* Problemy: [klucz, etykieta, odpowiedź, usługa do rezerwacji] */
  [
    ["p_kontrolka", "Świeci kontrolka",
      "Podłączamy komputer diagnostyczny, odczytujemy kody błędów i sprawdzamy, co faktycznie wymaga naprawy. Jeśli kontrolka jest czerwona lub miga, lepiej nie jedź dalej i zadzwoń do nas.",
      "Diagnostyka"],
    ["p_hamulce", "Piszczą hamulce",
      "To sygnał do kontroli układu hamulcowego. Najczęściej zużyte są klocki lub tarcze. Sprawdzamy je razem z płynem hamulcowym.",
      "Hamulce"],
    ["p_dzwieki", "Dziwne dźwięki",
      "Kontrolujemy układ wydechowy i zawieszenie. Pomoże nam, jeśli powiesz, kiedy auto hałasuje: na nierównościach, w zakręcie czy przy hamowaniu.",
      "Diagnostyka"],
    ["p_klima", "Klimatyzacja nie chłodzi",
      "Sprawdzamy poziom czynnika, szczelność układu i sprawność sprężarki, a następnie serwisujemy klimatyzację.",
      "Klimatyzacja"],
    ["p_wibracje", "Auto wibruje lub ściąga",
      "Najczęściej to koła wymagające wyważenia lub ustawienia geometrii, czasem zużyte elementy zawieszenia. Sprawdzamy oba na jednym stanowisku.",
      "Opony"],
    ["p_odpalanie", "Problem z odpalaniem",
      "Sprawdzamy stan akumulatora, alternator i wykonujemy pełną diagnostykę układu rozruchowego.",
      "Diagnostyka"]
  ].forEach(function (p) {
    FLOW[p[0]] = {
      text: [p[2]],
      options: [
        { label: "Umów wizytę", to: "book_term", set: { service: p[3] }, primary: true },
        { label: "Inny problem", to: "problem" },
        MENU
      ]
    };
  });

  /* Pytania: [klucz, pytanie, odpowiedź] */
  [
    ["q_umow", "Czy muszę umawiać wizytę?",
      "Nie jest to konieczne, ale rezerwacja online pozwala uniknąć oczekiwania i od razu przydziela stanowisko."],
    ["q_diag", "Ile trwa diagnostyka?",
      "Podstawowa diagnostyka komputerowa trwa zwykle od 20 do 40 minut, zależnie od zgłaszanego problemu."],
    ["q_wycena", "Czy dostanę wycenę przed naprawą?",
      "Tak. Zakres i koszt prac przedstawiamy przed rozpoczęciem naprawy. Bez Twojej akceptacji nic się nie zaczyna."],
    ["q_rano", "Czy mogę zostawić auto rano?",
      "Tak, przyjmujemy auta od samego rana, a status naprawy możesz śledzić przez cały dzień."],
    ["q_czesci", "Czy mogę przyjechać z własnymi częściami?",
      "Tak, po wcześniejszym ustaleniu szczegółów z serwisem."],
    ["q_marki", "Czy serwisujecie wszystkie marki?",
      "Obsługujemy pojazdy większości popularnych marek."],
    ["q_platnosc", "Jak wygląda płatność?",
      "Gotówką, kartą lub przelewem. Ustalamy to przy odbiorze auta."]
  ].forEach(function (q) {
    FLOW.pytania.options.push({ label: q[1], to: q[0] });
    FLOW[q[0]] = {
      text: [q[2]],
      options: [{ label: "Inne pytanie", to: "pytania" }, BOOK, MENU]
    };
  });
  FLOW.pytania.options.push(MENU);

  /* ---------- Silnik rozmowy ---------- */
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  function go(key) {
    var node = FLOW[key];
    if (!node) return;
    busy = true;

    var typing = el("div", "cb-msg cb-msg--bot cb-typing");
    typing.setAttribute("aria-hidden", "true");
    typing.innerHTML = "<span></span><span></span><span></span>";
    log.appendChild(typing);
    scrollDown();

    setTimeout(function () {
      typing.remove();
      var bubble = el("div", "cb-msg cb-msg--bot");
      if (node.html) {
        bubble.innerHTML = node.html;
      } else {
        var lines = typeof node.text === "function" ? node.text() : node.text;
        lines.forEach(function (t) { bubble.appendChild(el("p", null, t)); });
      }
      log.appendChild(bubble);
      renderOptions(node.options);
      scrollDown();
      busy = false;
    }, 450);
  }

  function renderOptions(opts) {
    var wrap = el("div", "cb-options");
    opts.forEach(function (o) {
      var cls = "cb-opt" + (o.primary ? " cb-opt--primary" : "") + (o.quiet ? " cb-opt--quiet" : "");
      var item;
      if (o.href) {
        item = el("a", cls, o.label);
        item.href = o.href;
      } else {
        item = el("button", cls, o.label);
        item.type = "button";
        item.addEventListener("click", function () { choose(o, wrap); });
      }
      wrap.appendChild(item);
    });
    log.appendChild(wrap);
    var first = wrap.querySelector(".cb-opt");
    if (first) first.focus({ preventScroll: true });
  }

  function choose(o, wrap) {
    if (busy) return;
    wrap.remove();
    log.appendChild(el("div", "cb-msg cb-msg--user", o.label));
    if (o.set) {
      Object.keys(o.set).forEach(function (k) { state[k] = o.set[k]; });
    }
    if (o.run === "fillForm") {
      go("po_form");
      fillForm();
      return;
    }
    go(o.to);
  }

  /* Klika w pigułki formularza rezerwacji, więc wartości trafiają do ukrytych pól Web3Forms */
  function fillForm() {
    var form = document.getElementById("bookingForm");
    if (form) {
      form.querySelectorAll(".pill").forEach(function (p) {
        var t = p.textContent.trim();
        if (t === state.service || t === state.term) p.click();
      });
    }
    closePanel();
    var target = document.getElementById("rezerwacja");
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }

  function openPanel() {
    panel.classList.add("is-open");
    launcher.hidden = true;
    launcher.setAttribute("aria-expanded", "true");
    if (!started) {
      started = true;
      go("start");
    } else {
      var first = log.querySelector(".cb-opt");
      if (first) first.focus({ preventScroll: true });
    }
  }

  function closePanel() {
    panel.classList.remove("is-open");
    launcher.hidden = false;
    launcher.setAttribute("aria-expanded", "false");
  }

  launcher.addEventListener("click", openPanel);
  closeBtn.addEventListener("click", function () {
    closePanel();
    launcher.focus();
  });
  restartBtn.addEventListener("click", function () {
    if (busy) return;
    log.innerHTML = "";
    state = {};
    go("start");
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("is-open")) {
      closePanel();
      launcher.focus();
    }
  });
})();
