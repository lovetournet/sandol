/* SEOKSAN RENOVATION — v2 UI / quote calculator */
"use strict";

const byId = (id) => document.getElementById(id);
const menuButton = byId("menu-toggle");
const primaryNav = byId("primary-nav");

if (menuButton && primaryNav) {
  menuButton.addEventListener("click", () => {
    const open = primaryNav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  });
  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      primaryNav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "메뉴 열기");
    });
  });
}

const product = byId("product");
const unit = byId("unit");
const area = byId("area");
const loss = byId("loss");
const stalls = byId("stalls");
const spec = byId("spec");
const memo = byId("memo");
const siteRegion = byId("site-region");
const siteDistrict = byId("site-district");
const receiverName = byId("receiver-name");
const receiverPhone = byId("receiver-phone");
const companyName = byId("company-name");
const locationGuide = byId("location-guide");
const result = byId("result");
const resultTitle = byId("result-title");
const resultHint = byId("result-hint");
const status = byId("form-status");
const specLabel = byId("spec-label");
const quoteSection = byId("quote");
const fieldWraps = {
  unit: byId("unit-wrap"),
  area: byId("area-wrap"),
  loss: byId("loss-wrap"),
  stalls: byId("stalls-wrap")
};
const productNames = {
  stone: "석제단열패널",
  interior: "실내벽체단열패널",
  floor: "SPC 마루",
  cubicle: "화장실 큐비클"
};
const specLabels = {
  stone: "제품 조건 (석제 종류·단열재·두께 등)",
  interior: "제품 조건 (단열재·두께·표면 마감 등)",
  floor: "제품 조건 (두께·컬러·패턴 등)",
  cubicle: "제품 조건 (규격·재질·부속품 등)"
};

const format = (n, digits=2) => n.toLocaleString("ko-KR", {
  minimumFractionDigits: digits, maximumFractionDigits: digits
});

function getQuote() {
  const isCubicle = product.value === "cubicle";
  const rawArea = Math.max(0, Number(area.value) || 0);
  const sqm = rawArea * (unit.value === "pyeong" ? 3.305785 : 1);
  const lossPercent = Math.max(0, Math.min(100, Number(loss.value) || 0));
  const stallCount = Math.max(0, Math.floor(Number(stalls.value) || 0));
  return {
    isCubicle, sqm, lossPercent, stallCount,
    total: sqm * (1 + lossPercent / 100)
  };
}

function renderQuote() {
  const q = getQuote();
  for (const name of ["unit", "area", "loss"]) fieldWraps[name].hidden = q.isCubicle;
  fieldWraps.stalls.hidden = !q.isCubicle;
  specLabel.textContent = specLabels[product.value] || "제품 조건";
  const insulationProduct = ["stone", "interior"].includes(product.value);
  locationGuide.textContent = insulationProduct
    ? "단열패널은 현장 지역과 건축물 용도·설계 조건에 따라 필요한 단열 사양이 달라질 수 있습니다. 지역 정보만으로 단열재와 견적이 자동 확정되지는 않으며, 담당자가 검토 후 안내합니다."
    : "설치 지역은 납품 운송 조건 및 현장 상담을 위한 정보입니다. 최종 견적은 담당자 확인 후 안내합니다.";
  resultTitle.textContent = q.isCubicle ? "예상 필요 칸 수" : "여유분 포함 예상 필요 면적";
  result.textContent = q.isCubicle ? `${q.stallCount.toLocaleString("ko-KR")}칸` : `${format(q.total)} ㎡`;
  resultHint.textContent = q.isCubicle
    ? "칸 수·규격·부속품·현장 조건을 기준으로 최종 견적을 확인합니다."
    : "실제 자재 수량은 제품 규격, 재단, 시공 조건 등에 따라 달라질 수 있습니다.";
}

function pickProduct(name) {
  product.value = name;
  renderQuote();
  quoteSection.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => product.focus({preventScroll: true}), 350);
}

document.querySelectorAll("[data-product]").forEach((button) => {
  button.addEventListener("click", () => pickProduct(button.dataset.product));
});
document.querySelectorAll("[data-product-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    pickProduct(link.dataset.productLink);
  });
});
[product, unit, area, loss, stalls].forEach((element) => {
  element.addEventListener("change", renderQuote);
  element.addEventListener("input", renderQuote);
});

function makeRequestText() {
  const q = getQuote();
  const rows = [
    "[석산리노베이션 견적 요청 초안]",
    "",
    `제품: ${productNames[product.value] || "제품 확인 필요"}`,
    `설치 현장 지역: ${siteRegion.value} ${siteDistrict.value.trim()}`,
    `견적 받는 분: ${receiverName.value.trim()}`,
    `견적 받는 분 전화번호: ${receiverPhone.value.trim()}`,
    `업체명: ${companyName.value.trim() || "미기재"}`
  ];
  if (q.isCubicle) {
    rows.push(`예상 칸 수: ${q.stallCount.toLocaleString("ko-KR")}칸`);
  } else {
    rows.push(`시공 예정 면적: ${format(q.sqm)}㎡ (${format(q.sqm / 3.305785)}평)`);
    rows.push(`여유분: ${q.lossPercent}%`);
    rows.push(`예상 필요 면적: ${format(q.total)}㎡`);
  }
  rows.push(`제품 조건: ${spec.value.trim() || "미기재"}`);
  rows.push(`추가 요청: ${memo.value.trim() || "미기재"}`);
  rows.push("", "※ 이 내용은 홈페이지에서 자동 전송되지 않았습니다.");
  return rows.join("\n");
}

async function copyQuote(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch (_) { /* fallback */ }
  }
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.cssText = "position:fixed;left:-9999px;top:0;";
  document.body.appendChild(helper);
  helper.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
  helper.remove();
  return ok;
}

byId("quote-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const q = getQuote();
  if ((!q.isCubicle && q.sqm <= 0) || (q.isCubicle && q.stallCount < 1)) {
    status.textContent = q.isCubicle ? "칸 수를 1 이상 입력해 주세요." : "시공 면적을 0보다 크게 입력해 주세요.";
    (q.isCubicle ? stalls : area).focus();
    return;
  }
  const requiredFields = [
    [siteRegion, "설치 지역(시·도)을 선택해 주세요."],
    [siteDistrict, "설치 지역(시·군·구)을 입력해 주세요."],
    [receiverName, "견적 받는 분의 성함을 입력해 주세요."],
    [receiverPhone, "견적 받는 분의 전화번호를 입력해 주세요."]
  ];
  for (const [element, message] of requiredFields) {
    if (!element.value.trim()) {
      status.textContent = message;
      element.focus();
      return;
    }
  }
  const digits = receiverPhone.value.replace(/\D/g, "");
  if (!/^0\d{8,10}$/.test(digits)) {
    status.textContent = "전화번호를 확인해 주세요. 예: 010-1234-5678 또는 02-123-4567";
    receiverPhone.focus();
    return;
  }
  const copied = await copyQuote(makeRequestText());
  status.textContent = copied
    ? "견적 요청 내용이 복사되었습니다. 실제로 전송되지는 않았습니다."
    : "자동 복사가 지원되지 않습니다. 브라우저 보안 설정을 확인해 주세요.";
});
renderQuote();


/* ===== V2.3: 브로슈어 자동 넘김 (3초 / 클릭 시 일시정지·재생) ===== */
(() => {
  const image = document.getElementById("brochure-image");
  if (!image) return;
  const imageToggle = document.getElementById("brochure-image-toggle");
  const playToggle = document.getElementById("brochure-play-toggle");
  const playLabel = document.getElementById("brochure-play-label");
  const playIcon = document.getElementById("brochure-play-icon");
  const counter = document.getElementById("brochure-counter");
  const statusLine = document.getElementById("brochure-status");
  const progress = document.getElementById("brochure-progress-bar");
  const dots = [...document.querySelectorAll("[data-brochure-page]")];
  const slides = [
    {src:"images/brochure-01.webp", alt:"석산리노베이션 브로슈어 1페이지: 회사 소개 표지"},
    {src:"images/brochure-02.webp", alt:"석산리노베이션 브로슈어 2페이지: 대표 인사말"},
    {src:"images/brochure-03.webp", alt:"석산리노베이션 브로슈어 3페이지: 기업 개요"},
    {src:"images/brochure-04.webp", alt:"석산리노베이션 브로슈어 4페이지: 기업 연혁"}
  ];
  const delay = 3000;
  let current = 0;
  // 움직임 최소화 설정을 사용하는 경우, 자동 넘김을 시작하지 않습니다.
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer = null;

  slides.forEach(({src}) => { const preload = new Image(); preload.src = src; });

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    image.src = slides[current].src;
    image.alt = slides[current].alt;
    counter.innerHTML = `${String(current + 1).padStart(2, "0")} <span>/ 04</span>`;
    dots.forEach((dot, i) => {
      dot.classList.toggle("active", i === current);
      if (i === current) dot.setAttribute("aria-current","true");
      else dot.removeAttribute("aria-current");
    });
  }
  function refreshUI() {
    const playing = !paused;
    playLabel.textContent = playing ? "일시정지" : "다시 재생";
    playIcon.textContent = playing ? "Ⅱ" : "▶";
    statusLine.textContent = playing
      ? "자동 재생 중 · 이미지를 클릭하면 일시정지"
      : "일시정지됨 · 이미지를 다시 클릭하면 재생";
    for (const button of [imageToggle, playToggle]) {
      button.setAttribute("aria-label", playing ? "브로슈어 자동 재생 일시정지" : "브로슈어 자동 재생 시작");
      button.setAttribute("aria-pressed", String(paused));
    }
    imageToggle.title = playing ? "이미지를 클릭하면 일시정지" : "이미지를 클릭하면 다시 재생";
  }
  function resetProgress() {
    progress.classList.remove("is-running");
    progress.style.width = "0";
    void progress.offsetWidth; // 새 페이지마다 3초 진행 막대 초기화
    if (!paused && !document.hidden) {
      progress.style.width = "";
      progress.classList.add("is-running");
    }
  }
  function restartTimer() {
    clearInterval(timer);
    timer = null;
    resetProgress();
    if (!paused && !document.hidden) {
      timer = window.setInterval(() => {
        showSlide(current + 1);
        resetProgress();
      }, delay);
    }
  }
  function togglePlayback() {
    paused = !paused;
    refreshUI();
    restartTimer();
  }
  imageToggle.addEventListener("click", togglePlayback);
  playToggle.addEventListener("click", togglePlayback);
  document.getElementById("brochure-prev").addEventListener("click", () => {
    showSlide(current - 1);
    restartTimer();
  });
  document.getElementById("brochure-next").addEventListener("click", () => {
    showSlide(current + 1);
    restartTimer();
  });
  dots.forEach((dot) => dot.addEventListener("click", () => {
    showSlide(Number(dot.dataset.brochurePage));
    restartTimer();
  }));
  document.addEventListener("visibilitychange", restartTimer);
  showSlide(0);
  refreshUI();
  restartTimer();
})();
