const app = document.getElementById("app");
const DISCLAIMER_TEXT =
  "Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.";

let answers = {};
let currentIndex = 0;

// Helper to create an element with an optional class name and text content.
function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

// Clears the main container before drawing a new screen.
function clearApp() {
  app.textContent = "";
}

// Shows the welcome screen with a heading, short intro, privacy note and Start button.
function start() {
  clearApp();

  const card = createEl("section", "card welcome-card");
  const eyebrow = createEl("p", "eyebrow", "Природна нега · Скопје");
  const heading = createEl("h1", "", "Пронајдете ја вашата природна рутина за нега");
  const intro = createEl(
    "p",
    "intro-text",
    "Одговорете на неколку кратки прашања и добијте предлог рутина со вистински Pura Perla производи, прилагодена на вашите потреби."
  );
  const startButton = createEl("button", "btn btn-primary", "Започни");
  startButton.type = "button";
  startButton.addEventListener("click", () => {
    currentIndex = 0;
    showQuestion(currentIndex);
  });

  const privacyNote = createEl(
    "p",
    "privacy-note",
    "Вашите одговори не се зачувуваат и не се испраќаат никаде — се користат само на оваа страница."
  );

  card.append(eyebrow, heading, intro, startButton, privacyNote);
  app.appendChild(card);
}

// Checks whether the user has picked an answer for the given question.
function hasAnswer(question) {
  const value = answers[question.id];
  if (question.multiple) {
    return Array.isArray(value) && value.length > 0;
  }
  return Boolean(value);
}

// Handles clicking an option on a single-choice question and moves forward.
function selectSingleOption(question, optionValue) {
  answers[question.id] = optionValue;

  if (question.id === "skinType" && optionValue === "normal") {
    showResult(answers);
    return;
  }

  goToNextQuestion();
}

// Toggles an option on or off for a multi-select question.
function toggleMultiOption(question, optionValue, button) {
  const selected = Array.isArray(answers[question.id]) ? [...answers[question.id]] : [];
  const exists = selected.includes(optionValue);
  const updated = exists
    ? selected.filter((item) => item !== optionValue)
    : [...selected, optionValue];

  answers[question.id] = updated;
  const isSelected = updated.includes(optionValue);
  button.classList.toggle("is-selected", isSelected);
  button.setAttribute("aria-pressed", String(isSelected));
}

// Advances to the next question or displays the result screen at the end.
function goToNextQuestion() {
  if (currentIndex < QUESTIONS.length - 1) {
    currentIndex += 1;
    showQuestion(currentIndex);
  } else {
    showResult(answers);
  }
}

// Moves back to the previous question or welcome screen while keeping answers.
function goBack() {
  if (currentIndex === 0) {
    start();
    return;
  }
  currentIndex -= 1;
  showQuestion(currentIndex);
}

// Builds the progress text and visual bar for the current question number.
function createProgressHeader(index) {
  const wrapper = createEl("div", "progress-wrapper");
  const total = QUESTIONS.length;
  const label = createEl("p", "progress-label", `Прашање ${index + 1} од ${total}`);

  const track = createEl("div", "progress-track");
  track.setAttribute("role", "progressbar");
  track.setAttribute("aria-valuemin", "1");
  track.setAttribute("aria-valuemax", String(total));
  track.setAttribute("aria-valuenow", String(index + 1));

  const fill = createEl("div", "progress-fill");
  const percent = Math.round(((index + 1) / total) * 100);
  fill.style.width = `${percent}%`;

  track.appendChild(fill);
  wrapper.append(label, track);
  return wrapper;
}

// Renders one question screen from QUESTIONS with Back, validation and early stop.
function showQuestion(index) {
  clearApp();
  const question = QUESTIONS[index];
  const card = createEl("section", "card question-card");

  const progress = createProgressHeader(index);
  const group = createEl("p", "eyebrow", question.group);
  const title = createEl("h2", "question-title", question.text);
  const hint = question.multiple
    ? createEl("p", "question-hint", "Можете да изберете повеќе одговори.")
    : null;

  const optionsList = createEl("div", "options-list");
  const errorMessage = createEl("p", "error-message");
  errorMessage.setAttribute("role", "alert");

  question.options.forEach((option) => {
    const optionBtn = createEl("button", "option-btn", option.label);
    optionBtn.type = "button";

    const currentValue = answers[question.id];
    const isSelected = question.multiple
      ? Array.isArray(currentValue) && currentValue.includes(option.value)
      : currentValue === option.value;

    optionBtn.classList.toggle("is-selected", isSelected);
    optionBtn.setAttribute("aria-pressed", String(isSelected));

    optionBtn.addEventListener("click", () => {
      errorMessage.textContent = "";
      if (question.multiple) {
        toggleMultiOption(question, option.value, optionBtn);
      } else {
        selectSingleOption(question, option.value);
      }
    });

    optionsList.appendChild(optionBtn);
  });

  const nav = createEl("div", "question-nav");
  const backBtn = createEl("button", "btn btn-secondary", "Назад");
  backBtn.type = "button";
  backBtn.addEventListener("click", goBack);
  nav.appendChild(backBtn);

  const nextBtn = createEl(
    "button",
    "btn btn-primary",
    index === QUESTIONS.length - 1 ? "Прикажи рутина" : "Продолжи"
  );
  nextBtn.type = "button";
  nextBtn.addEventListener("click", () => {
    if (!hasAnswer(question)) {
      errorMessage.textContent = "Ве молиме изберете барем еден одговор за да продолжите.";
      return;
    }
    if (question.id === "skinType" && answers.skinType === "normal") {
      showResult(answers);
      return;
    }
    goToNextQuestion();
  });

  if (question.multiple || hasAnswer(question)) {
    nav.appendChild(nextBtn);
  }

  card.append(progress, group, title);
  if (hint) {
    card.appendChild(hint);
  }
  card.append(optionsList, errorMessage, nav);
  app.appendChild(card);
}

// Converts the customer's answers into the true/false flags defined in rules.js.
function getFlags(userAnswers) {
  const problems = Array.isArray(userAnswers.problems) ? userAnswers.problems : [];
  const age = userAnswers.age;
  const acne = userAnswers.acne;
  const blackheads = userAnswers.blackheads;

  return {
    oily: userAnswers.skinType === "oily",
    dry: userAnswers.skinType === "dry",
    tight: userAnswers.afterWash === "tight" || userAnswers.afterWash === "partly-tight",
    sensitive: userAnswers.sensitivity === "often" || userAnswers.sensitivity === "very",
    pores: problems.includes("pores"),
    peeling: problems.includes("dry-peeling"),
    spots: problems.includes("pigment-spots") || problems.includes("acne-marks"),
    blackheads: Boolean(blackheads) && blackheads !== "no",
    acneRed: acne === "red",
    acneWhiteOrNone: acne === "white" || acne === "none",
    anyAcne: problems.includes("acne") || (Boolean(acne) && acne !== "none"),
    under14: age === "under-14",
    over20: Boolean(age) && age !== "under-14" && age !== "14-20",
    shortRoutine: userAnswers.routineTime === "2-3-min",
    longRoutine: userAnswers.routineTime === "10-min"
  };
}

// Chooses the matching routine set from rules.js or falls back to BASIC_ROUTINE.
function getRoutine(userAnswers) {
  let chosenSet = BASIC_ROUTINE;

  if (userAnswers.skinType !== "normal") {
    const flags = getFlags(userAnswers);
    const matchedSet = ROUTINE_SETS.find((set) => {
      const allNeedsMet = set.needs.every((flag) => flags[flag] === true);
      const noForbiddenMet = !set.mustNot.some((flag) => flags[flag] === true);
      return allNeedsMet && noForbiddenMet;
    });
    if (matchedSet) {
      chosenSet = matchedSet;
    }
  }

  const routineProducts = chosenSet.products
    .map((productId) => PRODUCTS.find((product) => product.id === productId))
    .filter((product) => Boolean(product));

  return {
    id: chosenSet.id,
    products: routineProducts,
    missing: chosenSet.missing || []
  };
}

// Builds a single product card using real data from products.js.
function createProductCard(product) {
  const card = createEl("article", "product-card");

  if (product.image) {
    const imgWrap = createEl("div", "product-image-wrap");
    const img = document.createElement("img");
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";
    img.className = "product-image";
    img.addEventListener("error", () => {
      imgWrap.style.display = "none";
    });
    imgWrap.appendChild(img);
    card.appendChild(imgWrap);
  }

  const body = createEl("div", "product-body");
  const metaRow = createEl("div", "product-meta-row");
  const collection = createEl("span", "badge badge-collection", product.collection);
  metaRow.appendChild(collection);

  if (!product.inStock) {
    const stockBadge = createEl("span", "badge badge-out-of-stock", "Не е на залиха");
    metaRow.appendChild(stockBadge);
  }

  const name = createEl("h3", "product-name", product.name);
  body.append(metaRow, name);

  if (product.size) {
    const size = createEl("p", "product-size", product.size);
    body.appendChild(size);
  }

  if (typeof product.price === "number") {
    const price = createEl(
      "p",
      "product-price",
      `Ориентациона цена: ${product.price} ден.`
    );
    body.appendChild(price);
  }

  const link = createEl("a", "btn btn-link", "Види на puraperla.mk");
  link.href = product.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  body.appendChild(link);

  card.appendChild(body);
  return card;
}

// Fetches live weather for a city via Open-Meteo, falling back to SAMPLE_WEATHER.
async function getWeather(city) {
  const cleanCity = city.trim();
  if (!cleanCity) {
    throw new Error("Empty city name");
  }

  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    cleanCity
  )}&count=1&language=mk`;
  const geoResponse = await fetch(geoUrl);
  if (!geoResponse.ok) {
    throw new Error("Geocoding request failed");
  }

  const geoData = await geoResponse.json();
  if (!geoData.results || geoData.results.length === 0) {
    throw new Error("City not found");
  }

  const place = geoData.results[0];
  const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m&daily=uv_index_max&timezone=auto`;
  const forecastResponse = await fetch(forecastUrl);
  if (!forecastResponse.ok) {
    throw new Error("Forecast request failed");
  }

  const forecastData = await forecastResponse.json();
  return {
    city: place.name,
    temperature: Math.round(forecastData.current.temperature_2m),
    humidity: Math.round(forecastData.current.relative_humidity_2m),
    uvIndexMax: Math.round(forecastData.daily.uv_index_max[0]),
    isSample: false
  };
}

// Returns one short, non-medical skin care tip based on weather values.
function getSkinTip(weather) {
  const tips = [];

  if (weather.temperature <= 8) {
    tips.push("Времето е студено — заштитете ја кожата со малку побогата хидратација пред излегување.");
  } else if (weather.temperature >= 28) {
    tips.push("Топло време — избирајте лесен слој на нега и освежувајте го лицето со млака вода.");
  }

  if (weather.humidity <= 40) {
    tips.push("Воздухот е сув — нежно хидрирајте ја кожата наутро и навечер.");
  } else if (weather.humidity >= 75) {
    tips.push("Влажноста е висока — доволна е лесна и едноставна рутина без премногу слоеви.");
  }

  if (weather.uvIndexMax >= 6) {
    tips.push("UV индексот е висок — не заборавајте заштита од сонце кога сте надвор.");
  }

  if (tips.length === 0) {
    tips.push("Времето е пријатно — држете се до вашата редовна, нежна утринска и вечерна рутина.");
  }

  return tips[0];
}

// Creates the optional skin-weather tip section with live Open-Meteo lookup.
function createWeatherSection() {
  const section = createEl("section", "card weather-card");
  const heading = createEl("h2", "section-title", "Совет според времето денес");
  const description = createEl(
    "p",
    "weather-intro",
    "Внесете го вашиот град за краток совет за нега според денешното време."
  );

  const formRow = createEl("div", "weather-form");
  const input = createEl("input", "weather-input");
  input.type = "text";
  input.placeholder = "Пр. Скопје";
  input.setAttribute("aria-label", "Град");

  const button = createEl("button", "btn btn-secondary", "Провери време");
  button.type = "button";

  const output = createEl("div", "weather-output");
  output.setAttribute("aria-live", "polite");

  async function handleWeatherCheck() {
    const cityName = input.value.trim() || "Скопје";
    output.textContent = "";
    output.appendChild(createEl("p", "weather-status", "Се вчитува…"));

    let weatherData;
    let fallbackNote = "";

    try {
      weatherData = await getWeather(cityName);
    } catch (error) {
      weatherData = SAMPLE_WEATHER;
      fallbackNote =
        "Временските податоци моментално не се достапни — прикажан е пример за Скопје.";
    }

    output.textContent = "";
    const summary = createEl(
      "p",
      "weather-summary",
      `${weatherData.city}: ${weatherData.temperature} °C · Влажност ${weatherData.humidity}% · UV ${weatherData.uvIndexMax}`
    );
    const tip = createEl("p", "weather-tip", getSkinTip(weatherData));
    output.append(summary, tip);

    if (fallbackNote) {
      output.appendChild(createEl("p", "weather-fallback", fallbackNote));
    }
  }

  button.addEventListener("click", handleWeatherCheck);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      handleWeatherCheck();
    }
  });

  formRow.append(input, button);

  const credit = createEl("p", "weather-credit", "Weather data by Open-Meteo.com");
  section.append(heading, description, formRow, output, credit);
  return section;
}

// Resets all answers in memory and returns to the welcome screen.
function restartAdvisor() {
  answers = {};
  currentIndex = 0;
  start();
}

// Renders the result screen with product cards, missing note, weather tip and disclaimer.
function showResult(userAnswers) {
  clearApp();
  const routine = getRoutine(userAnswers);

  const wrapper = createEl("div", "result-wrapper");
  const headerCard = createEl("section", "card result-header");
  const isBasic = routine.id === "basic";

  const labelText = isBasic ? "Основна рутина" : `Препорачан сет ${routine.id}`;
  const eyebrow = createEl("p", "eyebrow", labelText);
  const title = createEl("h1", "", "Вашата предложена рутина");

  let summaryText =
    "Според вашите одговори, ја издвоивме следната природна рутина од каталогот на Pura Perla.";
  if (userAnswers.skinType === "normal") {
    summaryText =
      "Вашата кожа е нормална, па ги прескокнавме останатите прашања. Еве ја основната рутина препорачана од Pura Perla.";
  } else if (isBasic) {
    summaryText =
      "За вашите одговори ја препорачуваме основната рутина на Pura Perla за секојдневна нега.";
  }

  const summary = createEl("p", "intro-text", summaryText);
  headerCard.append(eyebrow, title, summary);
  wrapper.appendChild(headerCard);

  const grid = createEl("div", "products-grid");
  routine.products.forEach((product) => {
    grid.appendChild(createProductCard(product));
  });
  wrapper.appendChild(grid);

  if (routine.missing.length > 0) {
    const missingCard = createEl("div", "note-box");
    const missingTitle = createEl("strong", "", "Дополнителна забелешка: ");
    const missingText = document.createTextNode(routine.missing.join(", "));
    missingCard.append(missingTitle, missingText);
    wrapper.appendChild(missingCard);
  }

  const priceNote = createEl(
    "p",
    "price-disclaimer",
    "Прикажаните цени се ориентациони (проверени на 15.12.2026). За точната цена и достапност, проверете ја страницата на производот на puraperla.mk."
  );
  wrapper.appendChild(priceNote);

  wrapper.appendChild(createWeatherSection());

  const disclaimerCard = createEl("aside", "disclaimer-box");
  disclaimerCard.appendChild(createEl("p", "", DISCLAIMER_TEXT));
  wrapper.appendChild(disclaimerCard);

  const actions = createEl("div", "result-actions");
  const restartBtn = createEl("button", "btn btn-primary", "Почни одново");
  restartBtn.type = "button";
  restartBtn.addEventListener("click", restartAdvisor);
  actions.appendChild(restartBtn);
  wrapper.appendChild(actions);

  app.appendChild(wrapper);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

start();
