import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyCyCynnRbw1ItHW2JnY0X1LHKH0NRzftxI",
  authDomain: "proton-calculator-4d13c.firebaseapp.com",
  projectId: "proton-calculator-4d13c",
  storageBucket: "proton-calculator-4d13c.firebasestorage.app",
  messagingSenderId: "316969319787",
  appId: "1:316969319787:web:0423ea298d2700fbafe02e"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const protonData = {
  x50: {
    name: "X50",
    image: "x50.png",
    variants: [
      { name: "Executive", price: 92700 },
      { name: "Premium", price: 105000 },
      { name: "Flagship", price: 117000 }
    ]
  },
  x70: {
    name: "X70",
    image: "x70.png",
    variants: [
      { name: "Executive", price: 110200 },
      { name: "Premium", price: 123500 }
    ]
  },
  x90: {
    name: "X90",
    image: "x90.png",
    variants: [
      { name: "Lite", price: 109700 },
      { name: "Prime", price: 120200 },
      { name: "Prime X", price: 126500 }
    ]
  },
  s70: {
    name: "S70",
    image: "s70.png",
    variants: [
      { name: "Executive", price: 76200 },
      { name: "Premium", price: 82400 },
      { name: "Flagship", price: 92700 },
      { name: "Flagship X", price: 97800 }
    ]
  },
  persona: {
    name: "Persona",
    image: "persona.png",
    variants: [
      { name: "Standard", price: 49500 },
      { name: "Executive", price: 55100 },
      { name: "Premium", price: 60300 }
    ]
  },
  saga: {
    name: "Saga",
    image: "saga.png",
    variants: [
      { name: "Standard", price: 40400 },
      { name: "Executive", price: 46600 },
      { name: "Premium", price: 52000 }
    ]
  }
};

let currentModel = "x50";
let currentYears = 9;
let currentDpPercent = 0;

window.login = async function () {
  const email = document.getElementById("email")?.value.trim();
  const password = document.getElementById("password")?.value;
  const msg = document.getElementById("loginMsg");

  if (msg) msg.textContent = "";

  try {
    await signInWithEmailAndPassword(auth, email, password);
    window.location.href = "dashboard.html";
  } catch (error) {
    if (msg) msg.textContent = error.message;
  }
};

window.logout = async function () {
  await signOut(auth);
  window.location.href = "login.html";
};

onAuthStateChanged(auth, (user) => {
  const currentPage = window.location.pathname;
  if (currentPage.includes("dashboard.html") && !user) {
    window.location.href = "login.html";
  }
});

function formatRM(value) {
  return Number(value).toLocaleString("en-MY", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
}

function getCurrentCar() {
  return protonData[currentModel];
}

function getSelectedVariant() {
  const index = Number(document.getElementById("variantSelect")?.value || 0);
  return getCurrentCar().variants[index];
}

function getNumericValue(id) {
  const raw = document.getElementById(id)?.value || "0";
  return Number(String(raw).replace(/,/g, "")) || 0;
}

function renderModelCards() {
  const modelGrid = document.getElementById("modelGrid");
  if (!modelGrid) return;

  modelGrid.innerHTML = "";
  const order = ["x50", "x70", "x90", "s70", "persona", "saga"];

  order.forEach((key) => {
    const car = protonData[key];
    const card = document.createElement("div");
    card.className = `model-card ${currentModel === key ? "active" : ""}`;
    card.innerHTML = `<span>${car.name}</span>`;

    card.addEventListener("click", () => {
      currentModel = key;
      renderModelCards();
      loadVariants();
    });

    modelGrid.appendChild(card);
  });
}

window.loadVariants = function () {
  const car = getCurrentCar();
  const variantSelect = document.getElementById("variantSelect");
  const heroCarImage = document.getElementById("heroCarImage");
  const carPriceInput = document.getElementById("carPriceInput");
  const loanCarPrice = document.getElementById("loanCarPrice");

  if (!variantSelect || !heroCarImage || !carPriceInput || !loanCarPrice) return;

  variantSelect.innerHTML = "";

  car.variants.forEach((variant, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `${car.name} ${variant.name}`;
    variantSelect.appendChild(option);
  });

  heroCarImage.src = car.image;
  heroCarImage.alt = car.name;

  const price = car.variants[0].price;
  carPriceInput.value = formatRM(price);
  loanCarPrice.value = formatRM(price);

  setDpByPercent(currentDpPercent);
  calculateLoan();
};

function setDpByPercent(percent) {
  currentDpPercent = percent;
  const variant = getSelectedVariant();
  if (!variant) return;

  const dp = Math.round(variant.price * (percent / 100));
  const input = document.getElementById("downPayment");
  if (input) input.value = formatRM(dp);

  document.querySelectorAll(".dp-btn").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.dp) === percent);
  });
}

window.setDpPercent = function (percent) {
  setDpByPercent(percent);
  calculateLoan();
};

window.setLoanYears = function (years) {
  currentYears = years;
  const select = document.getElementById("loanYearsSelect");
  if (select) select.value = String(years);

  document.querySelectorAll(".year-btn").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.year) === years);
  });

  calculateLoan();
};

window.resetCalculator = function () {
  currentModel = "x50";
  currentYears = 9;
  currentDpPercent = 0;

  const interest = document.getElementById("interestRate");
  if (interest) interest.value = "2.60";

  renderModelCards();
  loadVariants();
  setLoanYears(9);
  setDpByPercent(10);
  calculateLoan();
};

window.calculateLoan = function () {
  const car = getCurrentCar();
  const variant = getSelectedVariant();
  if (!variant) return;

  const price = variant.price;
  const downPayment = getNumericValue("downPayment");
  const interestRate = Number(document.getElementById("interestRate")?.value || 0);
  const years = currentYears;

  const loanAmount = Math.max(price - downPayment, 0);
  const totalInterest = loanAmount * (interestRate / 100) * years;
  const totalLoan = loanAmount + totalInterest;
  const monthly = totalLoan / (years * 12);

  document.getElementById("carPriceInput").value = formatRM(price);
  document.getElementById("loanCarPrice").value = formatRM(price);

  document.getElementById("monthlyResult").textContent = `RM ${formatRM(monthly)}`;
  document.getElementById("summaryModel").textContent = car.name;
  document.getElementById("summaryVariant").textContent = variant.name;
  document.getElementById("summaryPrice").textContent = `RM ${formatRM(price)}`;
  document.getElementById("summaryDP").textContent = `RM ${formatRM(downPayment)}`;
  document.getElementById("summaryRate").textContent = `${interestRate.toFixed(2)}%`;
  document.getElementById("summaryYears").textContent = `${years} Tahun`;

  const phone = "60199698669";
  const message = `Hi FARRA, saya nak tanya loan Proton.

Model: ${car.name}
Varian: ${variant.name}
Harga Kereta: RM ${formatRM(price)}
Down Payment: RM ${formatRM(downPayment)}
Kadar Faedah: ${interestRate.toFixed(2)}%
Tempoh Loan: ${years} Tahun

Ansuran Bulanan: RM ${formatRM(monthly)}/bulan`;

  const waLink = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  document.querySelectorAll(".wa-link").forEach((btn) => {
    btn.href = waLink;
  });
};

window.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("modelGrid")) return;

  renderModelCards();
  loadVariants();
  setLoanYears(9);
  setDpByPercent(0);

  document.getElementById("variantSelect")?.addEventListener("change", () => {
    const variant = getSelectedVariant();
    if (!variant) return;

    document.getElementById("carPriceInput").value = formatRM(variant.price);
    document.getElementById("loanCarPrice").value = formatRM(variant.price);

    setDpByPercent(currentDpPercent);
    calculateLoan();
  });

  document.getElementById("interestRate")?.addEventListener("input", calculateLoan);
  document.getElementById("downPayment")?.addEventListener("input", calculateLoan);

  document.getElementById("loanYearsSelect")?.addEventListener("change", (e) => {
    setLoanYears(Number(e.target.value));
  });

  document.querySelectorAll(".dp-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setDpPercent(Number(btn.dataset.dp));
    });
  });

  document.querySelectorAll(".year-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLoanYears(Number(btn.dataset.year));
    });
  });
});
window.takeScreenshot = function () {
  const resultArea = document.querySelector(".result-wrap");

  if (!resultArea) {
    alert("Result area tak jumpa");
    return;
  }

  html2canvas(resultArea, {
    scale: 2,
    useCORS: true
  }).then((canvas) => {
    const image = canvas.toDataURL("image/png");

    const link = document.createElement("a");
    link.href = image;
    link.download = "proton-loan-result.png";
    link.click();
  });
};