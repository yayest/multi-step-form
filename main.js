"use strict";

bootstrap(window.location.hash);

const app = document.getElementById("app");

app.addEventListener("click", (e) => {
  if (
    e.target.closest("nav > a") ||
    e.target.closest(".next > a") ||
    e.target.closest("#change")
  ) {
    const link = e.target.closest("a");

    removeAttributeAriaCurrent("steps");
    removeAttributeAriaCurrent("sections");
    bootstrap(link.hash);
    viewSummary();
  }

  if (e.target.closest(".time-span")) {
    bootstrapOptions("plans");
    bootstrapOptions("adds", true);
    viewSummary();
  }
});

function viewSummary() {
  const { plan, adds, time } = getDataForm();
  const tariffCheckedPlan = document.getElementById("checked-plan");
  const tariffCheckedAddons = document.getElementById("checked-adds");
  const total = document.getElementById("total");
  const data = getData(time)[0];
  const pricePlan = data.plan.filter((item) => item.name === plan);
  const textPlan = pricePlan.map((item) =>
    data.str.replace("@", item.price)
  )[0];

  tariffCheckedPlan.firstElementChild.textContent = `${plan} ${data.strName}`;
  tariffCheckedPlan.lastElementChild.textContent = textPlan;

  let totalPrice = +pricePlan[0].price;

  tariffCheckedAddons.innerHTML = "";

  if (typeof adds !== "undefined") {
    const priceAddons = data.addons.filter((item) => adds.includes(item.name));
    const totalAddons = priceAddons.reduce((acc, current) => {
      return acc + current.price;
    }, 0);

    let p = "";

    priceAddons.forEach((element) => {
      const price = data.strAddons.replace("@", element.price);
      p += `<p><span>${element.text}</span><span>${price}</span></p>`;
    });
    tariffCheckedAddons.innerHTML = p;

    totalPrice = +totalPrice + +totalAddons;
  }

  const strTime = time === "year" ? `year` : `month`;
  total.firstElementChild.textContent = `Total (per ${strTime})`;
  total.lastElementChild.textContent = data.str.replace("@", totalPrice);
}

function getDataForm() {
  const form = document.getElementById("sections");
  const formData = new FormData(form);
  const data = {};

  formData.forEach((value, key) => {
    if (key === "adds[]") {
      data["adds"] = formData.getAll(key);
      return;
    }
    data[key] = value;
  });

  return data;
}

function getData(time = "month") {
  const data = [
    {
      time: "month",
      str: "$@/mo",
      strAddons: "+$@/mo",
      strName: "(Monthly)",
      plan: [
        {
          name: "arcade",
          price: 9,
        },
        {
          name: "advanced",
          price: 12,
        },
        { name: "pro", price: 15 },
      ],
      addons: [
        { name: "online", price: 1, text: "Online service" },
        {
          name: "storage",
          price: 2,
          text: "Larger storage",
        },
        {
          name: "customizable",
          price: 2,
          text: "Customizable Profile",
        },
      ],
    },
    {
      time: "year",
      str: "$@/yr",
      strAddons: "+$@/yr",
      strName: "(Yearly)",
      plan: [
        {
          name: "arcade",
          price: 90,
        },
        {
          name: "advanced",
          price: 120,
        },
        { name: "pro", price: 150 },
      ],
      addons: [
        { name: "online", price: 10, text: "Online service" },
        {
          name: "storage",
          price: 20,
          text: "Larger storage",
        },
        {
          name: "customizable",
          price: 20,
          text: "Customizable Profile",
        },
      ],
    },
  ];

  return data.filter((item) => item.time === time);
}

function bootstrapOptions(id, flag = false) {
  const timeSpan = getTimeSpan();
  const elements = getChildren(id);
  const plus = flag ? "+" : "";

  elements.forEach((element) => {
    const price = element.getElementsByClassName("price")[0];

    if (!timeSpan) {
      let { priceMonthly } = element.dataset;

      price.textContent = `${plus}$${priceMonthly}/mo`;
      element.removeAttribute("data-text-free");

      return;
    }

    let { priceYearly } = element.dataset;

    price.textContent = `${plus}$${priceYearly}/yr`;
    element.setAttribute("data-text-free", "2 months free");
  });
}

function getTimeSpan() {
  return document.getElementById("time").checked;
}

function getChildren(id) {
  return [...document.getElementById(id).children];
}

function bootstrapGoBackNextMenu(hashCurrent) {
  const currentSection = document.querySelector(hashCurrent);
  const previous = currentSection.previousElementSibling;
  const next = currentSection.nextElementSibling;
  const menu = document.getElementById("next");
  menu.innerHTML = "";

  const backStep = document.createElement("a");
  const nextStep = document.createElement("a");
  backStep.textContent = "Go Back";
  nextStep.textContent = "Next Step";

  if (currentSection.id === "confirm" || !next) {
    menu.classList.add("hide");
    return;
  }
  menu.classList.remove("hide");

  if (!previous) {
    menu.classList.remove("go-back");
    backStep.href = "#your-info";
    nextStep.href = "#" + next.id;
  } else {
    menu.classList.add("go-back");
    backStep.href = "#" + previous.id;
  }

  if (next.id === "confirm") {
    nextStep.href = "#confirm";
    nextStep.textContent = "Confirm";
  } else {
    nextStep.href = "#" + next.id;
  }

  menu.append(backStep, nextStep);
}

function bootstrap(hash) {
  hash === "" ? (hash = "#your-info") : hash;

  setAttributeAriaCurrent(hash);
  setAttributeAriaCurrent(`nav > [href="${hash}"]`);
  bootstrapGoBackNextMenu(hash);
  bootstrapOptions("plans");
  bootstrapOptions("adds", true);
  viewSummary();
}

function removeAttributeAriaCurrent(id) {
  const children = document.getElementById(id).children;
  [...children].forEach((child) => {
    child.removeAttribute("aria-current");
  });
}

function setAttributeAriaCurrent(selector) {
  const element = document.querySelector(selector);

  if (!element) {
    return;
  }

  element.setAttribute("aria-current", "step");
  return element;
}
