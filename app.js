const $ = (s) => document.querySelector(s),
  escape = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const paths = {
  edit: "M15 5l4 4 M4 20l5-1L21 7a2.83 2.83 0 0 0-4-4L5 15z",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7",
  restore: "M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2",
  stock: "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7 4.7l9 5",
  menu: "M3 6h18M3 12h18M3 18h18",
  scissors:
    "M6 8l14 12M6 16L20 4M8 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM8 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  dashboard: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  orders: "M7 4h10l3 4v13H4V8zM7 4v5h10V4M9 13h6M9 17h4",
  customers:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M17 4a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-4",
  products: "M8 3 2 7l3 5 3-2v11h8V10l3 2 3-5-6-4c0 4-8 4-8 0Z",
  clock: "M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  arrow: "M5 12h14m-5-5 5 5-5 5",
  plus: "M12 5v14M5 12h14",
  search: "M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  check: "m5 12 4 4 10-10",
  calendar: "M4 5h16v16H4zM8 2v6M16 2v6M4 10h16",
  logout: "M9 4H4v16h5M10 12h11m-4-4 4 4-4 4",
  wallet: "M3 5h17v15H3zM15 10h6v5h-6z",
  close: "m6 6 12 12M18 6 6 18",
};
const icon = (n) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[n] || paths.orders}"/></svg>`;
let state = {
    customers: [],
    orders: [],
    products: [],
    stock: [],
    payments: [],
    movements: [],
  },
  user = null,
  page = "Dashboard",
  filter = "All",
  query = "",
  lang = localStorage.getItem("thread-language") || "mr";
const t = (en, mr) => (lang === "mr" ? mr : en);
const brandName = () => t("Linen House", "लिनन हाऊस");
const shopAddress = () =>
  t(
    "Chhaya Talkies Building, Chitale Road, Ahilyanagar",
    "छाया टॉकीज बिल्डिंग, चितळे रोड, अहिल्यानगर",
  ) + " · 9359315762";
const services = () =>
  t(
    "Fabrics · Tailoring · Suiting · Shirting",
    "फॅब्रिक्स । टेलरिंग । सुटिंग । शर्टिंग",
  );
const logo = () =>
  `<div class="brand"><img src="/shop-mask.svg?v=lh" alt="LH"><div><em>${t("Linen", "लिनन")}</em> ${t("House", "हाऊस")}</div></div>`;
const masthead = () =>
  `<div class="mast">${logo()}<strong>${services()}</strong><br>${shopAddress()}</div>`;

function updatePageLanguage() {
  document.documentElement.lang = lang;
  document.title =
    brandName() + " — " + t("Tailor workspace", "शिवणकामाचे व्यवस्थापन");
}
const words = {
  "Deleted items": "हटवलेल्या नोंदी",
  Dashboard: "मुख्यपृष्ठ",
  Orders: "ऑर्डर",
  Customers: "ग्राहक",
  Products: "कपडे",
  Inventory: "साठा",
  Payments: "पेमेंट",
  "Pending orders": "प्रलंबित ऑर्डर",
  Pending: "प्रलंबित",
  "In progress": "काम सुरू",
  Ready: "तयार",
  Delivered: "वितरित",
  Cash: "रोख",
  UPI: "यूपीआय",
  Card: "कार्ड",
  Admin: "मालक",
  Staff: "कर्मचारी",
  Chest: "छाती",
  Waist: "कंबर",
  Shoulder: "खांदा",
  Sleeve: "बाही",
  Length: "लांबी",
  Hip: "नितंब",
  Inseam: "आतील पायाची लांबी",
  Neck: "गळा",
  "Bespoke suit": "सूट",
  "Classic shirt": "शर्ट",
  "Tailored trousers": "पँट",
  "Kurta set": "कुर्ता सेट",
  Blouse: "ब्लाउज",
  Alterations: "दुरुस्ती",
};
const tr = (s) => (lang === "mr" ? words[s] || s : s),
  measurementKeys = [
    "Chest",
    "Waist",
    "Shoulder",
    "Sleeve",
    "Length",
    "Hip",
    "Inseam",
    "Neck",
  ];
const today = () => new Date().toLocaleDateString("en-CA"),
  money = (n) =>
    "₹" +
    Number(n).toLocaleString(lang === "mr" ? "mr-IN" : "en-IN", {
      maximumFractionDigits: 2,
    }),
  initials = (n) =>
    n
      .split(" ")
      .map((x) => x[0])
      .slice(0, 2)
      .join(""),
  dateLabel = (d) =>
    d
      ? new Date(d + "T00:00:00").toLocaleDateString(
          lang === "mr" ? "mr-IN" : "en-IN",
          { day: "numeric", month: "short", year: "numeric" },
        )
      : "—",
  unitLabel = (u) =>
    u === "cm"
      ? t("cm", "सेमी")
      : u === "in"
        ? t("inches", "इंच")
        : u === "pcs"
          ? t("pieces", "नग")
          : u === "m"
            ? t("m", "मी")
            : escape(u),
  statusClass = (s) => s.toLowerCase().replace(" ", ""),
  orderNo = (id) => "LH-" + String(id).padStart(3, "0"),
  customerNo = (id) => "C-" + String(id).padStart(3, "0");
const badge = (s) => `<span class="badge ${statusClass(s)}">${tr(s)}</span>`;
function languageSelect() {
  return `<label class="language"><span class="sr-only">${t("Language", "भाषा")}</span><select onchange="setLanguage(this.value)" aria-label="Language / भाषा"><option value="en" ${lang === "en" ? "selected" : ""}>English</option><option value="mr" ${lang === "mr" ? "selected" : ""}>मराठी</option></select></label>`;
}
function setLanguage(value) {
  lang = value;
  localStorage.setItem("thread-language", lang);
  updatePageLanguage();
  user ? render() : login();
}
async function api(path, data) {
  const r = await fetch("/api/" + path, {
    method: data ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    ...(data ? { body: JSON.stringify(data) } : {}),
  });
  const v = await r.json();
  if (!r.ok) throw Error(v.error || "Unable to save.");
  return v;
}
function errorText(e) {
  const m = {
    "Linked to an order.": "संबंधित ऑर्डर आधी तपासा.",
    "Invalid photos.": "फोटो तपासून पुन्हा प्रयत्न करा.",
    "Restore the order first.": "आधी ऑर्डर पुन्हा आणा.",
    "Item changed.": "नोंद बदलली आहे. पान रिफ्रेश करा.",
    "Stock changed. Refresh and reopen Edit.":
      "साठा बदलला आहे. पान रिफ्रेश करून पुन्हा संपादित करा.",
    "Piece quantities must be whole numbers.": "नग पूर्ण संख्येत भरा.",
    "Enter item and SKU.": "वस्तूचे नाव आणि क्रमांक भरा.",
    "Choose fabric in m or cm.": "मीटर किंवा सेंटीमीटरमधील कापड निवडा.",
    "Enter item and unit.": "वस्तू आणि एकक भरा.",
    "Enter field name and value.": "रकान्याचे नाव व तपशील भरा.",
    "Check order total.": "ऑर्डरची रक्कम तपासा.",
    "Email or password is incorrect.": "ईमेल किंवा पासवर्ड चुकीचा आहे.",
    "Enter a valid phone number.": "योग्य फोन नंबर लिहा.",
    "Payment exceeds the balance due.": "पेमेंट बाकी रकमेपेक्षा जास्त आहे.",
    "Payment exceeds the balance due or is zero.":
      "शून्यापेक्षा जास्त आणि बाकी रकमेइतकी किंवा कमी रक्कम भरा.",
    "Not enough fabric in stock.": "साठ्यात पुरेसे कापड उपलब्ध नाही.",
    "This SKU already exists.": "हा साठा क्रमांक आधीच वापरला आहे.",
    "Admin access required": "फक्त मालकाला परवानगी आहे.",
    "Invalid stock adjustment.": "साठ्यातील बदल योग्य नाही.",
    "Enter a valid amount with at most two decimal places.":
      "योग्य रक्कम भरा. जास्तीत जास्त दोन दशांश वापरा.",
    "Select a customer.": "ग्राहक निवडा.",
  };
  return lang === "mr"
    ? m[e.message] ||
        "माहिती जतन झाली नाही. भरलेली माहिती तपासा आणि पुन्हा प्रयत्न करा."
    : e.message;
}
let toastTimer;
function toast(text, undo = null) {
  const bar = $("#toast");
  clearTimeout(toastTimer);
  bar.textContent = text;
  bar.style.display = "flex";
  if (undo) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = t("Undo", "पूर्ववत");
    b.onclick = () => undo(b);
    bar.append(b);
  }
  toastTimer = setTimeout(
    () => (bar.style.display = "none"),
    undo ? 8000 : 3500,
  );
}

async function refresh() {
  state = await api("data");
  user = state.user;
  render();
}
function login() {
  updatePageLanguage();
  $("#app").innerHTML =
    `<div class="login"><section class="login-art">${logo()}<div><div class="tiny">${services()}</div><h1>${t("Made to fit.<br>Built for your day.", "माप अचूक.<br>काम सुरळीत.")}</h1><p>${t("Customers, measurements, orders and payments. Everything your shop needs, in one place.", "ग्राहक, मापे, ऑर्डर आणि पेमेंट. तुमच्या दुकानासाठी लागणारी माहिती एकाच ठिकाणी.")}</p></div><div class="patternArt" aria-hidden="true"><svg viewBox="0 0 380 320"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M118 40L164 18H216L262 40L286 143L257 150L238 87L247 276L209 286L190 260L171 286L133 276L142 87L123 150L94 143Z M164 18L190 165L216 18M157 22L137 68L162 76L145 88L190 165V260M223 22L243 68L218 76L235 88L190 165M153 193L178 191V199L153 201ZM227 193L202 191V199L227 201ZM207 120L232 116M166 32L190 53L214 32M180 45L190 68L200 45M190 68L179 102M190 68L201 102"/><circle cx="196" cy="180" r="3"/><circle cx="196" cy="220" r="3"/><path stroke-dasharray="4 5" d="M20 40H360M20 275H360M118 5V312M262 5V312M190 0V320M20 165H360"/></g></svg></div><small>${shopAddress()}</small></section><section class="login-main"><div class="loginbox"><div class="compactLogo">${logo()}</div>${languageSelect()}<h1 style="margin-top:25px">${t("Welcome back.", "पुन्हा स्वागत!")}</h1><p class="sub">${t("Sign in to your shop workspace.", "तुमच्या दुकानाच्या खात्यात प्रवेश करा.")}</p><form id="loginform"><label>${t("Email address", "ईमेल")}<input name="email" type="email" required autocomplete="username"></label><label>${t("Password", "पासवर्ड")}<input name="password" type="password" required autocomplete="current-password"></label><p class="error" id="loginerror"></p><button class="primary">${t("Sign in", "प्रवेश करा")} ${icon("arrow")}</button></form><p class="sub" style="margin-top:18px">${t("Staff accounts are provided by the shop owner.", "कर्मचाऱ्यांचे खाते दुकान मालकाकडून दिले जाते.")}</p></div></section></div>`;
  $("#loginform").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api("login", Object.fromEntries(new FormData(e.target)));
      await refresh();
    } catch (err) {
      $("#loginerror").textContent = errorText(err);
    }
  };
}
async function logout() {
  clearTimeout(toastTimer);
  $("#toast").replaceChildren();
  $("#toast").style.display = "none";
  await api("logout", {});
  user = null;
  page = "Dashboard";
  login();
}
const phoneLayout = matchMedia(
  "(max-width: 760px), (max-width: 1000px) and (max-height: 500px)",
);
function closeMenu() {
  const drawer = $("#drawer");
  if (!drawer?.open) return;
  drawer.close();
  drawer.after(drawer.querySelector(".sidebar"));
  $(".mobileMenu").setAttribute("aria-expanded", "false");
}
function openMenu() {
  const drawer = $("#drawer");
  if (!phoneLayout.matches || drawer.open) return;
  drawer.append($(".sidebar"));
  drawer.oncancel = (event) => {
    event.preventDefault();
    closeMenu();
  };
  drawer.onclick = (event) => {
    if (event.target === drawer) closeMenu();
  };
  $(".mobileMenu").setAttribute("aria-expanded", "true");
  drawer.showModal();
}
phoneLayout.addEventListener("change", closeMenu);
function navigate(p) {
  closeMenu();
  page = p;
  window.scrollTo(0, 0);
  filter = "All";
  query = "";
  render();
}
function render() {
  updatePageLanguage();
  $("#app").innerHTML =
    `<div class="shell" data-page="${page}"><dialog id="drawer" aria-label="${t("Menu", "मेनू")}"></dialog><aside class="sidebar"><div class="sidebarTitle">${logo()}<button class="drawerClose" aria-label="${t("Close menu", "मेनू बंद करा")}" onclick="closeMenu()">${icon("close")}</button></div><div class="shop">${services()}</div><div class="tiny">${t("WORKSPACE", "व्यवस्थापन")}</div><nav class="nav">${[
      ["Dashboard", "dashboard"],
      ["Orders", "orders"],
      ["Customers", "customers"],
      ["Products", "products"],
      ["Pending orders", "clock"],
      ["Inventory", "stock"],
      ["Payments", "wallet"],
      ...(user.role === "Admin" ? [["Deleted items", "trash"]] : []),
    ]
      .map(
        ([n, i]) =>
          `<button ${page === n ? 'aria-current="page"' : ""} class="${page === n ? "active" : ""}" onclick="navigate('${n}')">${icon(i)}${tr(n)}${n === "Pending orders" ? `<span class="count">${state.orders.filter((o) => o.status === "Pending").length}</span>` : ""}</button>`,
      )
      .join(
        "",
      )}</nav><div class="sidebar-bottom"><div class="drawerDate">${icon("calendar")}${dateLabel(today())}</div><div class="profile"><span class="avatar">${escape(initials(user.name))}</span><div><b>${escape(user.name)}</b>${user.name === tr(user.role) ? "" : `<small>${tr(user.role)}</small>`}</div><button aria-label="${t("Sign out", "बाहेर पडा")}" onclick="logout()" style="margin-left:auto">${icon("logout")}</button></div></div></aside><main class="main"><header class="topbar"><button class="mobileMenu" aria-controls="drawer" aria-haspopup="dialog" aria-expanded="false" aria-label="${t("Menu", "मेनू")}" onclick="openMenu()">${icon("menu")}</button><div class="phoneLogo">${logo()}</div><div class="breadcrumb">${t("Workspace", "व्यवस्थापन")} <span>/ ${tr(page)}</span></div><div class="topright"><span class="topDate">${icon("calendar")}${dateLabel(today())}</span>${languageSelect()}</div></header><div class="content">${content()}</div></main></div>`;
  labelCells();
  if (page === "Products") loadCovers();
  const search = $("#search");
  if (search)
    search.oninput = (e) => {
      query = e.target.value;
      if (page === "Customers")
        $("#customerCount").textContent = customerCount();
      $("#rows").innerHTML =
        page === "Customers"
          ? customerRows()
          : page === "Inventory"
            ? stockRows()
            : page === "Payments"
              ? paymentRows()
              : orderRows();
      labelCells();
    };
}
function heading(title, sub, buttons = "") {
  return `<div class="heading"><div><h1>${title}</h1><p class="sub">${sub}</p></div><div class="actions">${buttons}</div></div>`;
}
function addButton(label, action) {
  return `<button class="primary" onclick="${action}">${icon("plus")}${label}</button>`;
}
function searchbar(placeholder) {
  return `<div class="search wide-search">${icon("search")}<input id="search" aria-label="${placeholder}" placeholder="${placeholder}" value="${escape(query)}"></div>`;
}
function table(headers, body) {
  return `<div class="table-scroll"><table><thead><tr>${headers.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody id="rows">${body}</tbody></table></div>`;
}
function empty(n, text) {
  return `<tr><td colspan="${n}" class="empty">${text}</td></tr>`;
}
function content() {
  switch (page) {
    case "Deleted items":
      return user.role === "Admin" ? trashPage() : dashboard();
    case "Dashboard":
      return dashboard();
    case "Customers":
      return customers();
    case "Products":
      return products();
    case "Inventory":
      return inventory();
    case "Payments":
      return payments();
    default:
      return (
        heading(
          tr(page),
          t(
            "View measurements, update progress and record payments.",
            "मापे पहा, स्थिती बदला आणि पेमेंट नोंदवा.",
          ),
          addButton(t("New order", "नवीन ऑर्डर"), "orderForm()"),
        ) + orderPanel()
      );
  }
}
function dashboard() {
  const balance =
    state.orders.reduce(
      (a, o) => a + Math.round(o.amount * 100) - o.paid_paise,
      0,
    ) / 100;
  return (
    heading(
      t("Dashboard", "मुख्यपृष्ठ"),
      t(
        "Orders, deliveries and stock at a glance.",
        "ऑर्डर, डिलिव्हरी आणि साठ्याचा आढावा.",
      ),
      `<button class="secondary" onclick="customerForm()">${icon("plus")}${t("Add customer", "ग्राहक जोडा")}</button>` +
        addButton(t("New order", "नवीन ऑर्डर"), "orderForm()"),
    ) +
    `<div class="overview simple-dashboard">${[
      [t("All orders", "सर्व ऑर्डर"), state.orders.length, "orders", "Orders"],
      [
        t("Pending orders", "प्रलंबित ऑर्डर"),
        state.orders.filter((o) => o.status === "Pending").length,
        "clock",
        "Pending orders",
      ],
      [
        t("Customers", "ग्राहक"),
        state.customers.length,
        "customers",
        "Customers",
      ],
      [t("Balance due", "येणे बाकी"), money(balance), "wallet", "Payments"],
    ]
      .map(
        ([label, value, i, target]) =>
          `<button class="metric dashboard-link" onclick="navigate('${target}')"><span class="metric-top">${label}${icon(i)}</span><strong>${value}</strong></button>`,
      )
      .join("")}</div>${schedule()}`
  );
}
function schedule() {
  const open = state.orders.filter((o) => o.status !== "Delivered");
  const overdue = open.filter((o) => o.due < today());
  const upcoming = open.filter((o) => o.due > today());
  const due = open.filter((o) => o.due === today());
  const low = state.stock.filter((s) => s.quantity <= s.low);
  const groups = [
    [t("Today", "आज"), due],
    [t("Overdue", "मुदत उलटली"), overdue],
    [t("Upcoming", "पुढील"), upcoming],
  ];
  const active = groups.findIndex(([, orders]) => orders.length);
  return `<div class="desk"><section class="panel timeline"><div class="panelhead"><h2>${t("Delivery schedule", "डिलिव्हरी वेळापत्रक")}</h2><button class="textbtn" onclick="navigate('Orders')">${t("All orders", "सर्व ऑर्डर")}${icon("arrow")}</button></div>
 <div class="scheduleTabs">${groups.map(([title, rows], i) => `<button onclick="switchSchedule(${i})" aria-pressed="${i === Math.max(active, 0)}">${title}<span>${rows.length}</span></button>`).join("")}</div>
 ${groups.map(([label, rows], i) => `<div class="dayList" ${i === Math.max(active, 0) ? "" : "hidden"}>${rows.map((o) => `<button class="today-order" onclick="orderDetail(${o.id})"><span class="avatar">${escape(initials(o.name))}</span><span class="today-person"><b>${escape(o.name)}</b><small>${orderNo(o.id)} · ${orderSummary(o)}</small></span><span class="dueCell">${badge(o.status)}<small>${dateLabel(o.due)}</small></span>${icon("arrow")}</button>`).join("") || `<div class="clearState">${icon("calendar")}<p>${t("No deliveries in this group.", "या गटात डिलिव्हरी नाहीत.")}</p></div>`}</div>`).join("")}</section>
 <section class="panel shelf"><div class="panelhead"><h2>${t("Stock watch", "साठ्याची स्थिती")}</h2>${icon("stock")}</div>
 <div class="shelfCount"><strong>${low.length}</strong>${t("low on stock", "वस्तूंचा साठा कमी")}</div>
 ${
   (low.length ? low : state.stock)
     .slice(0, 4)
     .map(
       (s) =>
         `<button class="shelfItem" onclick="openLot(${s.id})"><span>${escape(s.name)}<small>${escape(s.sku)}</small></span><b>${displayQuantity(s.quantity, s.unit)}</b></button>`,
     )
     .join("") ||
   `<p class="empty">${t("No stock yet.", "अद्याप साठा नाही.")}</p>`
 }
 <button class="shelfLink textbtn" onclick="navigate('Inventory')">${t("Open inventory", "साठा पहा")}${icon("arrow")}</button></section></div>`;
}
function switchSchedule(i) {
  document
    .querySelectorAll(".scheduleTabs button")
    .forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  document
    .querySelectorAll(".dayList")
    .forEach((el, j) => (el.hidden = i !== j));
}
function openLot(id) {
  stockDetail(id);
}

function labelCells(table = $(".content #rows")?.closest("table")) {
  if (!table) return;
  const headers = [...table.querySelectorAll("th")].map((th) => th.textContent);
  table
    .querySelectorAll("tbody tr")
    .forEach((row) =>
      [...row.cells].forEach(
        (cell, i) => (cell.dataset.label = headers[i] || ""),
      ),
    );
}
function orderPanel() {
  const statuses = ["All", "Pending", "In progress", "Ready", "Delivered"].map(
    (s) => [s, s === "All" ? t("All", "सर्व") : tr(s)],
  );
  const filters =
    page === "Pending orders"
      ? ""
      : `<div class="tabs">${statuses.map(([s, label]) => `<button aria-pressed="${filter === s}" class="${filter === s ? "selected" : ""}" onclick="filter='${s}';render()">${label}</button>`).join("")}</div>
 <div class="mobileFilter">${select(t("Status", "स्थिती"), "statusFilter", statuses, filter, 'onchange="filter=this.value;render()"')}</div>`;
  return `<section class="panel orderBook"><div class="filters">${filters}${searchbar(t("Name, phone or order ID…", "नाव, फोन किंवा ऑर्डर क्रमांक…"))}</div>${table([t("Customer", "ग्राहक"), t("Garment", "कपडे"), t("Due date", "डिलिव्हरी"), t("Status", "स्थिती"), t("Balance", "बाकी"), t("Actions", "कृती")], orderRows())}</section>`;
}
function orderRows() {
  let list = state.orders.filter(
    (o) =>
      (page !== "Pending orders" || o.status === "Pending") &&
      (filter === "All" || o.status === filter) &&
      matches(
        [o.name, o.phone, o.product, tr(o.product), orderNo(o.id)],
        query,
      ),
  );
  if (page === "Dashboard") list = list.slice(0, 6);
  return (
    list
      .map(
        (o) =>
          `<tr ${row("orders", o.id)}><td><div class="person"><span class="avatar">${escape(initials(o.name))}</span><div>${escape(o.name)}<small>${orderNo(o.id)}</small></div></div></td><td>${orderLines(
            o,
          )
            .map(lineSummary)
            .join(
              ", ",
            )}</td><td>${o.due === today() ? t("Today", "आज") : dateLabel(o.due)}${o.due < today() && o.status !== "Delivered" ? `<small class="overdue">${t("Overdue", "मुदत उलटली")}</small>` : ""}</td><td>${badge(o.status)}</td><td>${money((Math.round(o.amount * 100) - o.paid_paise) / 100)}</td><td>${actions("orders", o.id)}</td></tr>`,
      )
      .join("") ||
    empty(6, t("No matching orders.", "जुळणारी ऑर्डर सापडली नाही."))
  );
}
function matches(values, q) {
  const normal = (s) =>
    String(s ?? "")
      .normalize("NFKC")
      .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 2406))
      .replace(/[\u200b-\u200d]/g, "")
      .toLocaleLowerCase()
      .replace(/[\s()+-]/g, "");
  const term = normal(q);
  const local = /^91[0-9]{10}$/.test(term) ? term.slice(2) : term;
  return values.some(
    (v) => normal(v).includes(term) || normal(v).includes(local),
  );
}
function customers() {
  return (
    heading(
      t("Your customers", "तुमचे ग्राहक"),
      t(
        "Select a row for contact details and order history.",
        "संपर्क आणि ऑर्डरचा इतिहास पाहण्यासाठी ग्राहक निवडा.",
      ),
      addButton(t("Add customer", "ग्राहक जोडा"), "customerForm()"),
    ) +
    `<div class="panel customerList"><div class="panelhead">${searchbar(t("Search name, phone or ID…", "नाव, फोन किंवा क्रमांक शोधा…"))}<span class="sub"><span id="customerCount">${customerCount()}</span></span></div>${table([t("Customer", "ग्राहक"), t("Phone", "फोन"), t("Orders", "ऑर्डर"), t("Balance", "बाकी"), t("Actions", "कृती")], customerRows())}</div>`
  );
}
function customerRows() {
  return (
    state.customers
      .filter((c) => customerMatches(c, query))
      .map((c) => {
        const orders = state.orders.filter((o) => o.customer_id === c.id);
        return `<tr ${row("customers", c.id)}><td><div class="person"><span class="avatar">${escape(initials(c.name))}</span><div><b>${escape(c.name)}</b><small>${customerNo(c.id)}</small></div></div></td><td>${escape(c.phone)}</td><td>${orders.length}</td><td>${money(orderBalance(orders))}</td><td>${actions("customers", c.id)}</td></tr>`;
      })
      .join("") ||
    empty(
      5,
      t(
        "No customers found. Try a name or phone number.",
        "ग्राहक सापडला नाही. नाव किंवा फोन नंबरने शोधा.",
      ),
    )
  );
}
function products() {
  return (
    heading(
      t("Made in your shop", "तुमच्या दुकानातील कपडे"),
      t(
        "Choose what to measure. Enter the actual sizes when taking an order.",
        "प्रत्येक कपड्यासाठी कोणती मापे लागतील ते निवडा. प्रत्यक्ष मापे ऑर्डर घेताना भरा.",
      ),
      user.role === "Admin"
        ? addButton(t("Add product", "कपड्याचा प्रकार जोडा"), "productForm()")
        : "",
    ) +
    `<div class="cards">${state.products
      .map(
        (p) =>
          `<div class="panel product" data-record="products" data-id="${p.id}" tabindex="0">${p.photo_count ? `<div class="productCover" data-gallery="${p.id}" aria-label="${escape(tr(p.name))}">${icon("products")}</div>` : `<div class="drawing">${icon("products")}</div>`}<h3>${escape(tr(p.name))}</h3><p>${t("Stitching per piece", "प्रति नग शिवणकाम")}</p><strong>${money(p.price)}</strong><p>${t("Fabric per piece", "प्रति नग कापड")}: ${displayQuantity(p.fabric_cm, "cm")} · ${productFields(p).length} ${t("required measurements", "आवश्यक मापे")}</p><div class="field-tags">${productFields(
            p,
          )
            .map((k) => `<span>${escape(tr(k))}</span>`)
            .join("")}</div>${actions("products", p.id)}</div>`,
      )
      .join("")}</div>`
  );
}
function inventory() {
  return (
    heading(
      t("Stock inventory", "दुकानातील साठा"),
      t(
        "Receive fabric and supplies by invoice. Select a row for purchase details.",
        "बिलानुसार कापड व साहित्य जमा करा. तपशिलासाठी ओळ निवडा.",
      ),
      user.role === "Admin"
        ? addButton(t("Add stock item", "साठ्यात वस्तू जोडा"), "stockForm()")
        : "",
    ) +
    `<div class="inventory-note">${t("Shop fabric is deducted when an order is saved. Customer-supplied fabric does not change stock.", "दुकानाचे कापड वापरल्यास ऑर्डर जतन करताना साठा कमी होतो. ग्राहकाच्या कापडामुळे साठ्यात बदल होत नाही.")}</div><div class="panel"><div class="panelhead">${searchbar(t("Item, SKU, HSN, supplier…", "वस्तू, क्रमांक, HSN, पुरवठादार…"))}</div>${table([t("Item / SKU", "वस्तू / क्रमांक"), t("Available", "उपलब्ध"), t("Low-stock level", "किमान साठा"), t("Status", "स्थिती"), t("Actions", "कृती")], stockRows())}</div><div class="panel" style="margin-top:22px"><div class="panelhead"><h2>${t("Recent stock movements", "साठ्यातील अलीकडील बदल")}</h2></div><div class="movement-list">${
      state.movements
        .slice(-8)
        .reverse()
        .map(
          (m) =>
            `<div ${row("movements", m.id)}><b>${escape([...state.stock, ...state.archivedStock].find((s) => s.id === m.stock_id)?.name || "")}</b><span>${m.change > 0 ? "+" : ""}${displayQuantity(m.change, [...state.stock, ...state.archivedStock].find((s) => s.id === m.stock_id)?.unit)}</span><small>${escape(m.reason === "Stock edit" ? t("Stock edit", "साठा संपादित केला") : m.reason === "Opening stock" ? t("Opening stock", "सुरुवातीचा साठा") : m.reason.startsWith("Order ") ? m.reason.replace("Order", t("Order", "ऑर्डर")) : m.reason)} · ${dateLabel(m.created)}</small>${deleteButton("movements", m.id)}</div>`,
        )
        .join("") ||
      `<p class="empty">${t("No stock movements yet.", "अद्याप साठ्यात बदल झालेला नाही.")}</p>`
    }</div></div>`
  );
}
function stockRows() {
  return (
    state.stock
      .filter((s) =>
        matches(
          [
            s.name,
            s.sku,
            s.hsn,
            s.supplier,
            s.invoice,
            s.details,
            ...JSON.parse(s.details).flat(),
          ],
          query,
        ),
      )
      .map(
        (s) =>
          `<tr ${row("stock", s.id)}><td><b>${escape(s.name)}</b><small>${escape(s.sku)}</small></td><td>${displayQuantity(s.quantity, s.unit)}</td><td>${displayQuantity(s.low, s.unit)}</td><td><span class="badge ${s.quantity <= s.low ? "pending" : "ready"}">${s.quantity <= s.low ? t("Low stock", "साठा कमी") : t("In stock", "उपलब्ध")}</span></td><td>${actions("stock", s.id)}</td></tr>`,
      )
      .join("") ||
    empty(
      5,
      t(
        "No stock items. Add the fabric and supplies you have in your shop.",
        "साठ्यात वस्तू नाहीत. दुकानातील कापड व साहित्य जोडा.",
      ),
    )
  );
}
function payments() {
  const total = state.orders.reduce(
      (s, o) => s + Math.round(o.amount * 100),
      0,
    ),
    paid = state.payments.reduce((s, p) => s + p.paise, 0);
  return (
    heading(
      t("Payments & receipts", "पेमेंट आणि पावत्या"),
      t(
        "Record money received at the counter. Print a receipt for every payment.",
        "दुकानात मिळालेल्या रकमेची नोंद करा. प्रत्येक पेमेंटची पावती छापा.",
      ),
    ) +
    `<div class="overview payment-summary">${[
      [t("Order value", "ऑर्डरची रक्कम"), total],
      [t("Received", "मिळालेली रक्कम"), paid],
      [t("Balance due", "येणे बाकी"), total - paid],
    ]
      .map(
        ([k, v]) =>
          `<div class="metric"><div class="metric-top">${k}</div><strong>${money(v / 100)}</strong></div>`,
      )
      .join(
        "",
      )}</div><div class="panel"><div class="panelhead">${searchbar(t("Search customer, phone or order…", "ग्राहक, फोन किंवा ऑर्डर शोधा…"))}</div>${table([t("Order / customer", "ऑर्डर / ग्राहक"), t("Total", "एकूण"), t("Received", "मिळाले"), t("Balance", "बाकी"), t("Actions", "कृती")], paymentRows())}</div>`
  );
}
function paymentRows() {
  return (
    state.orders
      .filter((o) => matches([o.name, o.phone, orderNo(o.id)], query))
      .map(
        (o) =>
          `<tr ${row("orders", o.id)}><td><b>${escape(o.name)}</b><small>${orderNo(o.id)} · ${orderSummary(o)}</small></td><td>${money(o.amount)}</td><td>${money(o.paid_paise / 100)}</td><td>${money((Math.round(o.amount * 100) - o.paid_paise) / 100)}</td><td><div class="row-actions">${Math.round(o.amount * 100) > o.paid_paise ? `<button class="textbtn" onclick="paymentForm(${o.id})">${t("Record payment", "पेमेंट नोंदवा")}</button>` : `<span class="badge ready">${t("Paid", "पूर्ण पैसे मिळाले")}</span>`}</div></td></tr>`,
      )
      .join("") || empty(5, t("No matching orders.", "जुळणाऱ्या ऑर्डर नाहीत."))
  );
}
function modal(title, sub, body, wide = false) {
  const d = $("#modal");
  if (d.open) d.close();
  d.className = wide ? "wide-dialog" : "";
  d.innerHTML = `<div class="modalhead"><div><h2>${title}</h2><p>${sub}</p></div><button onclick="$('#modal').close()" aria-label="${t("Close dialog", "बंद करा")}">${icon("close")}</button></div>${body}`;
  labelCells(d.querySelector(".purchasePaper table"));
  d.showModal();
  d.scrollTop = 0;
}
function input(
  label,
  name,
  value = "",
  type = "text",
  required = false,
  attrs = "",
) {
  return `<label>${label}<input name="${name}" type="${type}" value="${escape(value)}" ${required ? "required" : ""} ${type === "number" ? 'min="0" step="0.01"' : ""} ${attrs}></label>`;
}
function select(label, name, options, value, attrs = "") {
  return `<label>${label}<select name="${name}" ${attrs}>${options.map(([v, n]) => `<option value="${escape(v)}" ${String(v) === String(value) ? "selected" : ""}>${escape(n)}</option>`).join("")}</select></label>`;
}
function foot(label = t("Save", "जतन करा"), extra = "") {
  return `<p class="error" id="formerror" role="alert"></p><div class="formfoot"><button type="button" class="secondary" onclick="$('#modal').close()">${t("Cancel", "रद्द करा")}</button>${extra}<button class="primary" type="submit">${label} ${icon("check")}</button></div>`;
}
function bind(endpoint, transform = (x) => x, after = null) {
  $("#editform").onsubmit = async (e) => {
    e.preventDefault();
    const buttons = [...e.target.querySelectorAll("[type=submit]")];
    buttons.forEach((b) => (b.disabled = true));
    try {
      const data = transform(Object.fromEntries(new FormData(e.target)));
      const result = await api(endpoint, data);
      $("#modal").close();
      await refresh();
      toast(t("Saved", "जतन केले"));

      if (after) after(result, e.submitter?.value);
    } catch (err) {
      $("#formerror").textContent = errorText(err);
    } finally {
      buttons.forEach((b) => (b.disabled = false));
    }
  };
}
function measurementFields(
  m = {},
  unit = "cm",
  hint = "",
  keys = measurementKeys,
) {
  return `<div class="measuretitle">${t("Measurements", "मापे")}<span>${hint}</span></div><div class="fields measurements">${select(
    t("Measurement unit", "मापांचे एकक"),
    "unit",
    [
      ["cm", t("Centimetres (cm)", "सेंटीमीटर (सेमी)")],
      ["in", t("Inches (in)", "इंच")],
    ],
    unit,
  )}<div class="unit-help">${t("Changing the unit converts entered values.", "एकक बदलल्यावर भरलेली मापे आपोआप रूपांतरित होतात.")}</div>${keys.map((k, i) => input(escape(tr(k)) + ' <span class="dimension">(' + unitLabel(unit) + ")</span>", "m_" + i, m[k] ?? "", "number", true, `data-measure data-key="${escape(k)}"`)).join("")}${keys.length ? "" : `<p class="full sub">${t("No measurements required for this product.", "या कपड्यासाठी मापे आवश्यक नाहीत.")}</p>`}</div>`;
}

function customerForm(id) {
  const c = state.customers.find((x) => x.id === id) || {};
  modal(
    id
      ? t("Customer details", "ग्राहकाची माहिती")
      : t("Add a customer", "नवीन ग्राहक"),
    id
      ? `${customerNo(id)} · ${t("Registered", "नोंदणी")} ${dateLabel(c.created)}`
      : t(
          "Keep the essentials ready for their next visit.",
          "पुढील भेटीसाठी आवश्यक माहिती जतन करा.",
        ),
    `<form id="editform"><div class="contactForm">${input(t("Name", "नांव"), "name", c.name, "text", true)}${input(t("Address", "पत्ता"), "address", c.address)}${input(t("Contact no.", "संपर्क क्र."), "phone", c.phone, "tel", true)}</div><div class="fields">${input(t("WhatsApp number (if different)", "व्हॉट्सॲप नंबर (वेगळा असल्यास)"), "whatsapp", c.whatsapp, "tel")}${input(t("Email (optional)", "ईमेल (ऐच्छिक)"), "email", c.email, "email")}<label class="full">${t("Fit preferences / notes", "फिटिंगची आवड / नोंदी")}<textarea name="notes" placeholder="${t("Regular fit, preferred style, special requests…", "सैल / फिट, आवडती शैली, विशेष सूचना…")}">${escape(c.notes || "")}</textarea></label></div>${foot(t("Save customer", "ग्राहक जतन करा"), `<button class="secondary" type="submit" value="order">${t("Save & create order", "जतन करून ऑर्डर करा")}</button>`)}</form>`,
    true,
  );
  bind(
    "customer",
    (d) => ({ ...d, id }),
    (r, action) => {
      if (action === "order") orderForm(null, r.id);
    },
  );
}
function productFields(p) {
  return JSON.parse(p.measurement_fields || "[]");
}
function productForm(id) {
  const p = state.products.find((x) => x.id === id) || {},
    selected = p.id ? productFields(p) : [];
  const all = [...new Set([...measurementKeys, ...selected])];
  modal(
    id
      ? t("Edit garment", "कपड्याची माहिती बदला")
      : t("Add a garment", "कपड्याचा प्रकार जोडा"),
    t(
      "Select measurement names only. Sizes are entered on each order.",
      "फक्त मापांची नावे निवडा. प्रत्यक्ष मापे प्रत्येक ऑर्डरमध्ये भरली जातात.",
    ),
    `<form id="editform">${photoEditor()}<div class="fields">${input(t("Garment name", "कपड्याचे नाव"), "name", p.name, "text", true)}${input(t("Stitching price per piece (₹)", "प्रति नग शिवणकाम (₹)"), "price", p.price, "number", true)}${input(t("Fabric needed per piece (cm)", "प्रति नग लागणारे कापड (सेमी)"), "fabric_cm", p.fabric_cm || 0, "number", true)}<div class="unit-help">${t("Fabric length only. 100 cm = 1 metre.", "फक्त कापडाची लांबी. १०० सेमी = १ मीटर.")}</div></div><div class="measuretitle">${t("Required measurement names", "आवश्यक मापांची नावे")}</div><p class="sub" style="margin-top:10px">${t("Select names to add them. Use × to remove a measurement, then save the product.", "नाव निवडून माप जोडा. माप काढण्यासाठी × दाबा आणि कपड्याची माहिती जतन करा.")}</p><div id="measurementChoices" class="measurement-choices">${all.map((k) => measurementChoice(k, selected.includes(k))).join("")}</div><div class="custom-measure"><label>${t("Another measurement name", "आणखी एका मापाचे नाव")}<input id="customMeasurement" maxlength="60" placeholder="${t("e.g. Cuff", "उदा. मनगट")}"></label><button type="button" class="secondary" onclick="addMeasurementChoice()">${t("Add name", "नाव जोडा")}</button></div>${foot(t("Save", "जतन करा"))}</form>`,
    true,
  );
  const photoChanges = wirePhotos(p);
  bind("product", (d) => ({
    ...photoChanges(),
    ...d,
    id,
    measurement_fields: [
      ...document.querySelectorAll("#measurementChoices input:checked"),
    ].map((i) => i.value),
  }));
}
function measurementChoice(name, checked) {
  return `<div class="measurement-choice"><label><input type="checkbox" value="${escape(name)}" ${checked ? "checked" : ""}>${escape(tr(name))}</label><button type="button" class="remove-measure" onclick="this.closest('.measurement-choice').remove()" aria-label="${escape(t("Remove measurement: ", "माप काढा: ") + tr(name))}" title="${t("Remove measurement", "माप काढा")}">×</button></div>`;
}
function photoEditor() {
  return `<section class="photo-editor"><div class="photo-head"><div><b>${t("Product photos", "कपड्याचे फोटो")}</b><p class="sub">${t("Up to 4 photos · First photo is the cover", "४ फोटोपर्यंत · पहिला फोटो मुख्य असेल")}</p></div>
 <button class="secondary" type="button" id="pickPhotos">${icon("plus")}${t("Add photos", "फोटो जोडा")}</button>
 <input hidden type="file" accept="image/jpeg,image/png,image/webp" multiple id="photoFiles"></div>
 <div id="photoList"></div><span role="status" id="photoInfo"></span></section>`;
}
async function compressPhoto(file) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 15 * 1024 * 1024
  )
    throw Error();
  const img = new Image(),
    url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    const scale = Math.min(
      1,
      960 / Math.max(img.naturalWidth, img.naturalHeight),
    );
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const q of [0.84, 0.72, 0.55, 0.38]) {
      const src = canvas.toDataURL("image/jpeg", q);
      if (src.length < 640000) return src;
    }
    throw Error();
  } finally {
    URL.revokeObjectURL(url);
  }
}
function wirePhotos(p) {
  const list = $("#photoList"),
    info = $("#photoInfo"),
    pick = $("#pickPhotos"),
    files = $("#photoFiles"),
    submit = $("#editform [type=submit]");
  let photos = [],
    changed = false,
    busy = false;
  function working(flag) {
    busy = flag;
    pick.disabled = flag || photos.length >= 4;
    submit.disabled = flag;
    list.inert = flag;
    info.textContent = flag
      ? t("Preparing photos…", "फोटो तयार होत आहेत…")
      : "";
  }
  function draw() {
    list.innerHTML = photos
      .map(
        (
          src,
          i,
        ) => `<div class="photoTile"><img alt="${t("Product photo", "कपड्याचा फोटो")} ${i + 1}" src="${escape(src)}">
 <button type="button" data-remove="${i}" aria-label="${t("Remove photo", "फोटो काढा")} ${i + 1}">${icon("close")}</button>
 ${i ? `<button type="button" data-cover="${i}">${t("Make cover", "मुख्य करा")}</button>` : `<span>${t("Cover", "मुख्य फोटो")}</span>`}</div>`,
      )
      .join("");
    working(false);
  }
  list.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || busy) return;
    if (b.dataset.remove !== undefined) photos.splice(+b.dataset.remove, 1);
    else photos.unshift(...photos.splice(+b.dataset.cover, 1));
    changed = true;
    draw();
  };
  pick.onclick = () => files.click();
  files.onchange = async () => {
    const selected = [...files.files];
    files.value = "";
    if (photos.length + selected.length > 4) {
      info.textContent = t(
        "Select up to four photos in total.",
        "एकूण चार फोटो निवडा.",
      );
      return;
    }
    working(true);
    try {
      const added = [];
      for (const file of selected) added.push(await compressPhoto(file));
      photos.push(...added);
      changed = true;
      draw();
    } catch {
      working(false);
      info.textContent = t(
        "Choose JPG, PNG or WebP photos under 15 MB each.",
        "प्रत्येक फोटो JPG, PNG किंवा WebP आणि १५ MB पेक्षा लहान असावा.",
      );
    }
  };
  if (p.photo_count) {
    working(true);
    api("photos/" + p.id)
      .then((data) => {
        photos = data;
        draw();
      })
      .catch(() => {
        info.textContent = t(
          "Photos could not load. Close and try again.",
          "फोटो लोड झाले नाहीत. बंद करून पुन्हा प्रयत्न करा.",
        );
      });
  }
  return () => {
    if (busy) throw Error("Please wait.");
    return changed ? { photos } : {};
  };
}
function loadCovers() {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const b = entry.target;
        observer.unobserve(b);
        const p = state.products.find((p) => p.id === +b.dataset.gallery);
        if (!p) continue;
        api("photos/" + p.id)
          .then((images) => {
            if (!images.length || !b.isConnected) return;
            b.innerHTML = `<img src="${escape(images[0])}" alt="${escape(tr(p.name))}"><span>${images.length} ${t(images.length === 1 ? "photo" : "photos", "फोटो")}</span>`;
          })
          .catch(
            () => (b.textContent = t("Photo unavailable", "फोटो उपलब्ध नाही")),
          );
      }
    },
    { rootMargin: "250px" },
  );
  document
    .querySelectorAll("[data-gallery]")
    .forEach((b) => observer.observe(b));
}
function gallery(p, images, index) {
  modal(
    escape(tr(p.name)),
    index + 1 + " / " + images.length,
    `<div class="gallery"><img src="${escape(images[index])}" alt="${escape(tr(p.name))}"><div>${images.map((src, i) => `<button aria-label="${i + 1}" aria-pressed="${i === index}"><img src="${escape(src)}" alt=""></button>`).join("")}</div></div>`,
  );
  document
    .querySelectorAll(".gallery button")
    .forEach((b, i) => (b.onclick = () => gallery(p, images, i)));
}
function trashType(k) {
  return {
    orders: t("Order", "ऑर्डर"),
    customers: t("Customer", "ग्राहक"),
    stock: t("Stock item", "साठा"),
    invoice: t("Purchase invoice", "खरेदी बिल"),
    movements: t("Stock movement", "साठ्यातील बदल"),
    payments: t("Payment", "पेमेंट"),
    products: t("Product", "कपडा"),
  }[k];
}
function recordTitle(k, r) {
  if (k === "orders") return orderNo(r.id) + " · " + (r.name || r.label);
  if (k === "payments")
    return (
      "RC-" +
      String(r.id).padStart(4, "0") +
      " · " +
      orderNo(r.order_id) +
      " · " +
      money(r.paise / 100)
    );
  if (k === "invoice") return r.invoice || "#" + r.id;
  return (r.name || r.reason || r.label || "") + " · " + (r.sku || "#" + r.id);
}
function deleteButton(kind, id, label = t("Delete", "हटवा")) {
  if (user.role !== "Admin") return "";
  return `<button type="button" class="directDelete" onclick="changeRecord(this,'${kind}',${id})" title="${label}">${icon("trash")}<span>${label}</span></button>`;
}
function editButton(kind, id) {
  if (kind !== "customers" && kind !== "orders" && user.role !== "Admin")
    return "";
  const editor = {
    customers: "customerForm",
    orders: "editStatus",
    products: "productForm",
    stock: "editStock",
  }[kind];
  return `<button type="button" class="editAction" onclick="${editor}(${id})">${icon("edit")}${t("Edit", "बदला")}</button>`;
}
function actions(kind, id) {
  return `<div class="recordActions">${editButton(kind, id)}${deleteButton(kind, id)}</div>`;
}
function confirmDeletion(kind, record, permanent = false) {
  const dialog = document.createElement("dialog");
  dialog.className = "deletePrompt";
  dialog.setAttribute("aria-labelledby", "deleteTitle");
  dialog.setAttribute("aria-describedby", "deleteTarget deleteNote");
  const title = permanent
    ? t("Delete permanently?", "कायमचे हटवायचे?")
    : t("Delete this record?", "ही नोंद हटवायची?");
  const action = permanent
    ? t("Delete permanently", "कायमचे हटवा")
    : t("Delete", "हटवा");
  const note = permanent
    ? purgeNote(record) +
      " " +
      t("This cannot be undone.", "ही कृती पूर्ववत करता येणार नाही.")
    : kind === "invoice"
      ? t(
          "All active stock lots on this invoice will move to Deleted items.",
          "या बिलातील साठ्याचे सर्व सक्रिय लॉट हटवलेल्या नोंदींमध्ये जातील.",
        )
      : t(
          "You can restore this record from Deleted items.",
          "ही नोंद हटवलेल्या नोंदींमधून पुन्हा आणता येईल.",
        );
  dialog.innerHTML = `<form method="dialog">
    <h2 id="deleteTitle">${title}</h2>
    <strong id="deleteTarget">${trashType(kind)} · ${escape(recordTitle(kind, record))}</strong>
    <p id="deleteNote">${escape(note)}</p>
    <div><button autofocus class="secondary" value="cancel">${t("Cancel", "रद्द करा")}</button>
    <button class="primary" value="delete">${icon("trash")}${action}</button></div>
  </form>`;
  document.body.append(dialog);
  return new Promise((resolve) => {
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue === "delete");
    };
    dialog.showModal();
  });
}
let savingRecord = false;
async function changeRecord(button, kind, id, restore = false, ids = null) {
  if (savingRecord || user.role !== "Admin") return;
  savingRecord = true;
  button.disabled = true;
  const origin = button.closest("dialog");
  try {
    if (!restore) {
      const record = state[kind === "invoice" ? "stock" : kind].find(
        (item) => item.id === id,
      );
      if (!record || !(await confirmDeletion(kind, record))) return;
    }
    const result = await api("visibility", { kind, id, restore, ids });
    if (origin?.open && origin.contains(button)) origin.close();
    await refresh();
    if (restore) toast(t("Restored", "नोंद पुन्हा आणली"));
    else
      toast(
        t("Moved to Deleted items", "हटवलेल्या नोंदींमध्ये हलवले"),
        (undo) => changeRecord(undo, kind, id, true, result.ids),
      );
  } catch (e) {
    notifyError(e, button);
  } finally {
    savingRecord = false;
    button.disabled = false;
  }
}
function notifyError(error, button) {
  const dialog = button.closest("dialog[open]");
  if (!dialog) {
    toast(errorText(error));
    return;
  }
  const message =
    dialog.querySelector(".actionError") || document.createElement("p");
  message.className = "error actionError";
  message.setAttribute("role", "alert");
  message.textContent = errorText(error);
  dialog.querySelector(".modalhead").after(message);
  message.scrollIntoView({ block: "nearest" });
}
function row(kind, id) {
  return `class="recordRow" tabindex="0" data-record="${kind}" data-id="${id}"`;
}
function openRecord(event) {
  const target = event.target.closest("[data-record]");
  if (
    !target ||
    event.target.closest("button,a,input,textarea,select,summary,label")
  )
    return;
  if (event.type === "keydown") {
    if (!["Enter", " "].includes(event.key) || event.repeat) return;
    event.preventDefault();
  } else if (window.getSelection()?.toString()) return;
  const { record, id } = target.dataset;
  const open = {
    customers: customerDetail,
    orders: orderDetail,
    stock: stockDetail,
    products: productDetail,
    payments: receipt,
    movements: movementDetail,
  };
  open[record]?.(+id);
}
// Dialogs can transfer focus to another control after a tap.
document.addEventListener(
  "pointerdown",
  () => {
    document.documentElement.classList.add("pointerFocus");
  },
  true,
);
document.addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Tab" || event.key.startsWith("Arrow"))
      document.documentElement.classList.remove("pointerFocus");
  },
  true,
);
document.addEventListener("click", openRecord);
document.addEventListener("keydown", openRecord);
function infoGrid(items) {
  return `<dl class="infoGrid">${items.map(([k, v]) => `<div><dt>${k}</dt><dd>${escape(v === "" ? "—" : (v ?? "—"))}</dd></div>`).join("")}</dl>`;
}
function orderBalance(orders) {
  return (
    orders.reduce(
      (sum, o) => sum + Math.round(o.amount * 100) - o.paid_paise,
      0,
    ) / 100
  );
}
function customerDetail(id) {
  const c = state.customers.find((x) => x.id === id);
  const orders = state.orders
    .filter((o) => o.customer_id === id)
    .sort((a, b) => b.id - a.id);
  modal(
    escape(c.name),
    customerNo(id) +
      " · " +
      t("Customer since", "नोंदणी दिनांक") +
      " " +
      dateLabel(c.created),
    `
 <section class="recordSheet">
 <div class="detailTools">${addButton(t("New order", "नवीन ऑर्डर"), "orderForm(null," + id + ")")}${waButton(c)}${editButton("customers", id)}</div>
 ${infoGrid([
   [t("Contact", "संपर्क क्र."), c.phone],
   [t("WhatsApp", "व्हॉट्सॲप"), c.whatsapp || c.phone],
   [t("Address", "पत्ता"), c.address],
   [t("Email", "ईमेल"), c.email],
   [t("Fit preferences / notes", "फिटिंग व नोंदी"), c.notes],
   [t("Outstanding balance", "बाकी रक्कम"), money(orderBalance(orders))],
 ])}
 <h3>${t("Order history", "ऑर्डरचा इतिहास")} · ${orders.length}</h3>
 ${orders.map((o) => `<div ${row("orders", o.id)}><div><b>${orderNo(o.id)}</b><small>${dateLabel(o.created)} · ${orderSummary(o)}</small></div>${badge(o.status)}<strong>${money(o.amount)}</strong></div>`).join("") || `<p class="sub">${t("No orders yet.", "अजून ऑर्डर नाहीत.")}</p>`}
 </section>`,
    true,
  );
}
function productDetail(id) {
  const p = state.products.find((x) => x.id === id);
  modal(
    escape(tr(p.name)),
    t("Product details", "कपड्याची माहिती"),
    `<section class="recordSheet"><div class="detailTools">${addButton(t("New order", "नवीन ऑर्डर"), "orderForm(" + id + ")")}${editButton("products", id)}</div>
 <div id="detailPhotos"></div>${infoGrid([
   [t("Price per piece", "प्रति नग दर"), money(p.price)],
   [t("Fabric per piece", "प्रति नग कापड"), displayQuantity(p.fabric_cm, "cm")],
 ])}
 <h3>${t("Required measurements", "आवश्यक मापे")}</h3><div class="field-tags">${
   productFields(p)
     .map((k) => `<span>${escape(tr(k))}</span>`)
     .join("") || "—"
 }</div></section>`,
  );
  if (!p.photo_count) return;
  const host = $("#detailPhotos");
  api("photos/" + id)
    .then((images) => {
      host.innerHTML = images
        .map(
          (src, i) =>
            `<button><img alt="${i + 1}" src="${escape(src)}"></button>`,
        )
        .join("");
      host
        .querySelectorAll("button")
        .forEach((b, i) => (b.onclick = () => gallery(p, images, i)));
    })
    .catch(
      () => (host.textContent = t("Photo unavailable", "फोटो उपलब्ध नाही")),
    );
}
function movementDetail(id) {
  const m = state.movements.find((x) => x.id === id);
  const s = [...state.stock, ...state.archivedStock].find(
    (x) => x.id === m.stock_id,
  );
  modal(
    escape(s.name),
    trashType("movements"),
    `<section class="recordSheet">${infoGrid([
      ["SKU", s.sku],
      [t("Date", "दिनांक"), dateLabel(m.created)],
      [t("Change", "बदल"), displayQuantity(m.change, s.unit)],
      [t("Reason", "कारण"), m.reason],
    ])}</section>`,
  );
}
function stockDetail(id) {
  const s = state.stock.find((x) => x.id === id);
  const info = `<section class="recordSheet lotSheet"><div class="detailTools"><h3>${escape(s.name)}</h3>${editButton("stock", id)}</div>
 ${infoGrid([["SKU", s.sku], [t("Available", "उपलब्ध"), displayQuantity(s.quantity, s.unit)], [t("Low-stock alert", "किमान साठा"), displayQuantity(s.low, s.unit)], ["HSN", s.hsn], [t("Taka", "ताका"), String(s.taka || 0)], [t("Rate", "दर"), money(s.rate / 100) + " / " + unitLabel(s.unit)], ...JSON.parse(s.details).map(([k, v]) => [escape(k), v])])}</section>`;
  if (s.batch) showPurchase(id, info);
  else modal(t("Stock item", "वस्तूची माहिती"), escape(s.sku), info);
}
function editStatus(id) {
  const o = state.orders.find((o) => o.id === id);
  modal(
    t("Edit order status", "ऑर्डरची स्थिती बदला"),
    orderNo(id) + " · " + escape(o.name),
    `<form id="editform">${select(
      t("Order status", "ऑर्डरची स्थिती"),
      "status",
      ["Pending", "In progress", "Ready", "Delivered"].map((s) => [s, tr(s)]),
      o.status,
    )}${foot(t("Save changes", "बदल जतन करा"))}</form>`,
  );
  bind("status", (d) => ({ ...d, id }));
}

function purgeNote(r) {
  if (r.blocked)
    return t(
      "Linked to an order. Keep this record until its orders are permanently deleted.",
      "ऑर्डरशी जोडलेली नोंद आहे. संबंधित ऑर्डर कायमच्या हटवेपर्यंत ही नोंद ठेवावी लागेल.",
    );
  if (r.kind === "orders" && !r.linked)
    return t(
      "This also deletes the measurements for this order. Stock stays unchanged.",
      "या ऑर्डरची मापेही हटतील. साठा बदलणार नाही.",
    );
  if (r.kind === "orders")
    return t(
      `Also deletes ${r.linked} linked payment receipts and all measurements for this order. Stock will not change.`,
      `या ऑर्डरच्या ${r.linked} पावत्या आणि सर्व मापेही हटतील. साठा बदलणार नाही.`,
    );
  if (r.kind === "stock" && !r.linked)
    return t(
      "This also removes purchase details for this lot.",
      "या लॉटच्या खरेदीचे तपशीलही हटतील.",
    );
  if (r.kind === "stock")
    return t(
      `Also deletes ${r.linked} stock movements and this lot’s purchase details.`,
      `या लॉटच्या ${r.linked} साठा नोंदी आणि खरेदीचे तपशीलही हटतील.`,
    );
  if (r.kind === "products")
    return t(
      "All photos of this product will be removed. Existing orders stay unchanged.",
      "या कपड्याचे सर्व फोटो हटतील. जुन्या ऑर्डर तशाच राहतील.",
    );
  if (r.kind === "payments")
    return t(
      "This removes the receipt permanently. It does not issue a refund.",
      "ही पावती कायमची हटेल. पैसे परत केले जाणार नाहीत.",
    );
  return t(
    "This record will be removed from the shop database.",
    "ही नोंद दुकानाच्या डेटाबेसमधून कायमची हटेल.",
  );
}
async function purge(button, kind, id) {
  const r = state.trash.find((x) => x.kind === kind && x.id === id);
  if (!r || r.blocked) return;
  if (savingRecord) return;
  savingRecord = true;
  button.disabled = true;
  try {
    if (!(await confirmDeletion(kind, r, true))) return;
    await api("purge", { kind, id, linked: r.linked, permanent: true });
    await refresh();
    toast(t("Permanently deleted", "कायमचे हटवले"));
  } catch (e) {
    notifyError(e, button);
  } finally {
    savingRecord = false;
    button.disabled = false;
  }
}
function trashPage() {
  return (
    heading(
      t("Deleted items", "हटवलेल्या नोंदी"),
      t(
        "Permanent deletion cannot be undone.",
        "कायमच्या हटवलेल्या नोंदी पुन्हा मिळणार नाहीत.",
      ),
    ) +
    `<section class="panel trashPanel">${
      state.trash.length
        ? state.trash
            .map(
              (
                r,
              ) => `<div class="trashLine"><div class="trashInfo"><span>${trashType(r.kind)}</span><b>${escape(recordTitle(r.kind, r))}</b><small>${purgeNote(r)}</small></div>
 <div class="trashActions"><button class="secondary" onclick="changeRecord(this,'${r.kind}',${r.id},true)">${icon("restore")}${t("Restore", "पुन्हा आणा")}</button>
 <button class="purgeButton" ${r.blocked ? "disabled" : ""} onclick="purge(this,'${r.kind}',${r.id})">${icon("trash")}${t("Delete permanently", "कायमचे हटवा")}</button></div></div>`,
            )
            .join("")
        : `<div class="clearState">${icon("trash")}<h2>${t("No deleted items", "हटवलेल्या नोंदी नाहीत")}</h2><p>${t("Records you delete will appear here.", "तुम्ही हटवलेल्या नोंदी येथे दिसतील.")}</p></div>`
    }</section>`
  );
}
function addMeasurementChoice() {
  const input = $("#customMeasurement"),
    name = input.value.trim();
  if (!name) return;
  const existing = [
    ...document.querySelectorAll("#measurementChoices input"),
  ].find((i) => i.value.toLocaleLowerCase() === name.toLocaleLowerCase());
  if (existing) existing.checked = true;
  else
    $("#measurementChoices").insertAdjacentHTML(
      "beforeend",
      measurementChoice(name, true),
    );
  input.value = "";
}
function orderForm(productId, customerId) {
  const p = state.products.find((p) => p.id === productId) || state.products[0];
  if (!p) {
    toast(t("Add a garment first.", "आधी कपड्याचा प्रकार जोडा."));
    return;
  }
  modal(
    t("New order", "नवीन ऑर्डर"),
    t(
      "Customer → garment & measurements → payment.",
      "ग्राहक → कपडे व मापे → पेमेंट.",
    ),
    `<form id="editform"><div class="order-grid"><div><div class="section-label">01 · ${t("Customer", "ग्राहक")}</div><label>${t("Find by name or phone", "नाव किंवा फोनने शोधा")}<input id="customerLookup" type="search" autocomplete="off" placeholder="${t("Start typing a name or number…", "नाव किंवा नंबर लिहा…")}"></label><div id="lookupMatches" aria-live="polite"></div><div class="fields">${select(t("Select customer", "ग्राहक निवडा"), "customer_id", [["", t("Select a customer", "ग्राहक निवडा")], ...state.customers.map((c) => [c.id, `${c.name} · ${c.phone}`])], customerId || "", 'id="ordercustomer" required')}<button type="button" class="secondary" style="align-self:end" onclick="newCustomerFromOrder()">${icon("plus")}${t("New customer", "नवीन ग्राहक")}</button></div><div id="customerHint" class="sub"></div><div class="section-label">02 · ${t("Garment & delivery", "कपडे व डिलिव्हरी")}</div><div class="fields"><label>${t("Order date", "दिनांक")}<input readonly value="${dateLabel(today())}"></label>${input(t("Delivery date", "डिलिव्हरी दि."), "due", today(), "date", true)}</div><div id="garments"></div><button type="button" class="secondary" onclick="addGarment(state.products[0])">+ ${t("Add garment", "आणखी कपडा जोडा")}</button><label>${t("Order notes", "ऑर्डरच्या सूचना")}<textarea name="notes" placeholder="${t("Fabric colour, fit, special requests…", "कापडाचा रंग, फिटिंग, विशेष सूचना…")}"></textarea></label></div><aside class="order-payment"><div class="section-label">03 · ${t("Payment", "पेमेंट")}</div><p class="sub">${t("Record payments already received.", "मिळालेल्या रकमेची नोंद करा.")}</p><div class="fields one-column">${input(t("Order total (₹)", "ऑर्डरची एकूण रक्कम (₹)"), "amount", p.price, "number", true, 'id="total" readonly')}${input(t("Advance received (₹)", "मिळालेली आगाऊ रक्कम (₹)"), "advance", 0, "number", true, 'id="advance"')}${select(
      t("Payment method", "पेमेंट पद्धत"),
      "method",
      ["Cash", "UPI", "Card"].map((x) => [x, tr(x)]),
      "Cash",
    )}${input(t("Transaction reference (optional)", "व्यवहार क्रमांक (ऐच्छिक)"), "reference")}</div><div class="balance-line"><span>${t("Balance due", "बाकी रक्कम")}</span><strong id="balance"></strong></div><p class="sub" style="line-height:1.9;margin-top:16px">${t("An advance payment creates a receipt. Shop fabric is deducted from stock when saved.", "आगाऊ रकमेची पावती तयार होते. जतन केल्यावर वापरलेले दुकानाचे कापड साठ्यातून वजा होते.")}</p></aside></div>${foot(t("Save & view order", "जतन करून ऑर्डर पहा"))}</form>`,
    true,
  );
  addGarment(p);
  $("#customerLookup").oninput = lookupCustomers;
  $("#customerLookup").onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if ($("#ordercustomer").value) chooseCustomer(+$("#ordercustomer").value);
      else $("#lookupMatches button")?.focus();
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      $("#lookupMatches button")?.focus();
    }
  };
  $("#ordercustomer").onchange = (e) => chooseCustomer(+e.target.value);
  $("#advance").oninput = updateTotal;
  loadOrderMeasurements();
  bind(
    "order",
    (d) => ({ ...d, lines: garmentRows() }),
    (r) => orderDetail(r.id),
  );
}
function newCustomerFromOrder() {
  customerForm();
}
function loadOrderMeasurements() {
  const c = state.customers.find((c) => c.id === +$("#ordercustomer").value);
  $("#customerHint").innerHTML = c
    ? `<div class="contactForm">${t("Name", "नांव")} · ${escape(c.name)}<br>${t("Address", "पत्ता")} · ${escape(c.address || "—")}<br>${t("Contact", "संपर्क क्र.")} · ${escape(c.phone)}</div>`
    : "";
}
function addGarment(product) {
  const el = document.createElement("section");
  el.className = "garment";
  el.innerHTML = `<div class="fields">
${select(
  t("Garment", "कपड्याचा प्रकार"),
  "product_id",
  state.products.map((p) => [p.id, tr(p.name)]),
  product.id,
)}
${input(t("Quantity (pieces)", "प्रमाण (नग)"), "quantity", 1, "number", true)}
${input(t("Rate (₹ / piece)", "दर (₹ / नग)"), "rate", product.price, "number", true)}
${select(t("Fabric source", "कापड कुठून?"), "stock_id", [["", t("Customer fabric", "ग्राहकाचे कापड")], ...state.stock.filter((s) => ["m", "cm"].includes(s.unit)).map((s) => [s.id, `${s.name} · ${s.sku} · ${displayQuantity(s.quantity, s.unit)}`])], "")}
${input(t("Total fabric", "एकूण कापड") + ' <span class="fabricLabel">(' + unitLabel("cm") + ")</span>", "fabric_cm", product.fabric_cm, "number", true)}
${select(
  t("Fabric unit", "कापडाचे एकक"),
  "fabricUnit",
  [
    ["cm", t("Centimetres (cm)", "सेंटीमीटर (cm)")],
    ["m", t("Metres (m)", "मीटर (m)")],
  ],
  "cm",
)}
<div class="unit-help fabricHint"></div>
<button type="button" class="textbtn" onclick="this.closest('section').remove();updateTotal()">${t("Remove item", "कपडा काढा")}</button></div><div class="sizes"></div>`;
  $("#garments").append(el);
  const qty = el.querySelector("[name=quantity]"),
    prod = el.querySelector("select");
  const fabric = el.querySelector("[name=fabric_cm]");
  const fabricUnit = el.querySelector("[name=fabricUnit]");
  function preview() {
    el.querySelector(".fabricHint").textContent =
      pieces(+qty.value) +
      " · " +
      displayQuantity(fabric.value, fabricUnit.value);
  }
  fabricUnit.onchange = () => {
    const metres = fabricUnit.value === "m";
    fabric.step = metres ? "0.0001" : "0.01";
    if (fabric.value !== "")
      fabric.value = +(fabric.value * (metres ? 0.01 : 100)).toFixed(
        metres ? 4 : 2,
      );
    el.querySelector(".fabricLabel").textContent =
      "(" + unitLabel(fabricUnit.value) + ")";
    preview();
  };
  fabric.oninput = preview;
  preview();
  qty.min = 1;
  qty.step = 1;
  function sizes() {
    el.querySelector(".sizes").innerHTML = measurementFields(
      {},
      "cm",
      "",
      productFields(product),
    );
    const unit = el.querySelector("[name=unit]");
    unit.onchange = () =>
      el.querySelectorAll("[data-measure]").forEach((i) => {
        i.closest("label").querySelector(".dimension").textContent =
          "(" + unitLabel(unit.value) + ")";
        if (i.value)
          i.value = +(
            i.value * (unit.value === "cm" ? 2.54 : 1 / 2.54)
          ).toFixed(2);
      });
  }
  qty.oninput = () => {
    el.querySelector("[name=fabric_cm]").value = +(
      (product.fabric_cm * qty.value) /
      (fabricUnit.value === "m" ? 100 : 1)
    ).toFixed(4);
    preview();
    updateTotal();
  };
  prod.onchange = () => {
    product = state.products.find((p) => p.id === +prod.value);
    el.querySelector("[name=rate]").value = product.price;
    qty.oninput();
    sizes();
  };
  el.querySelector("[name=rate]").oninput = updateTotal;
  sizes();
  updateTotal();
}
function garmentRows() {
  return [...document.querySelectorAll(".garment")].map((el) => ({
    ...Object.fromEntries(
      [...el.querySelectorAll("[name]:not([data-measure])")].map((i) => [
        i.name,
        i.value,
      ]),
    ),
    fabric_cm: +(
      el.querySelector("[name=fabric_cm]").value *
      (el.querySelector("[name=fabricUnit]").value === "m" ? 100 : 1)
    ).toFixed(2),
    measurements: Object.fromEntries(
      [...el.querySelectorAll("[data-measure]")].map((i) => [
        i.dataset.key,
        i.value,
      ]),
    ),
  }));
}
function updateTotal() {
  const total =
    garmentRows().reduce(
      (s, r) => s + Math.round(r.rate * 100) * r.quantity,
      0,
    ) / 100;
  $("#total").value = total.toFixed(2);
  $("#advance").max = total;
  $("#balance").textContent = money(total - Number($("#advance").value));
}
function orderLines(o) {
  const rows = JSON.parse(o.lines);
  return rows.length
    ? rows
    : [
        {
          ...o,
          total: Math.round(o.amount * 100),
          measurements: JSON.parse(o.measurements),
        },
      ];
}
function customerSlip(c, o) {
  return `<div class="contact"><div>${t("Name", "नांव")} <b>${escape(c.name)}</b><br>${t("Address", "पत्ता")} <b>${escape(c.address || "—")}</b><br>${t("Contact", "संपर्क क्र.")} <b>${escape(c.phone)}</b></div>
<div>${t("No.", "नं.")} <strong>${orderNo(o.id)}</strong><br>${t("Date", "दिनांक")} ${dateLabel(o.created)}<br>${t("Delivery", "डिलिव्हरी दि.")} ${dateLabel(o.due)}</div></div>`;
}
function orderSlip(o, c) {
  return `<div class="receipt-paper slip">${masthead()}${customerSlip(c, o)}
<table><thead><tr><th>${t("Description", "तपशील")}</th><th>${t("Pcs", "नग")}</th><th>${t("Rupees", "रुपये")}</th><th>${t("Paise", "पैसे")}</th></tr></thead>
<tbody>${orderLines(o)
    .map(
      (r) =>
        `<tr><td>${escape(tr(r.product))}${r.fabric_cm ? `<small>${displayQuantity(r.fabric_cm, "cm")}</small>` : ""}</td><td>${r.quantity}</td><td>${Math.floor(r.total / 100)}</td><td>${String(r.total % 100).padStart(2, "0")}</td></tr>`,
    )
    .join("")}</tbody></table>
<div class="billfoot">${t("Advance", "अ‍ॅडव्हान्स")} ${money(o.advance / 100)} · ${t("Total", "एकूण")} ${money(o.amount)} · ${t("Paid", "जमा")} ${money(o.paid_paise / 100)} <strong>${t("Balance", "बाकी")} ${money(o.amount - o.paid_paise / 100)}</strong></div>
<small>${t("Closed Wednesdays · Please bring this slip for collection.", "बुधवार बंद · कपडे घेताना पावती सोबत आणा.")}</small></div>`;
}
function waStatus(s) {
  if (s === "accepted")
    return t(
      "Confirmation accepted by WhatsApp.",
      "व्हॉट्सॲपने संदेश स्वीकारला आहे.",
    );
  if (s === "failed")
    return t(
      "Automatic send failed. Send manually above.",
      "संदेश पाठवता आला नाही. वरून स्वतः पाठवा.",
    );
  if (s === "unknown" || s === "pending")
    return t(
      "Check WhatsApp before sending again.",
      "पुन्हा पाठवण्यापूर्वी व्हॉट्सॲप तपासा.",
    );
  return t(
    "Automatic sending is not configured. Open WhatsApp above and tap Send.",
    "स्वयंचलित सेवा जोडलेली नाही. वरील व्हॉट्सॲप उघडून संदेश पाठवा.",
  );
}
function waButton(c, o) {
  let n = (c.whatsapp || c.phone || "").replace(/\D/g, "");
  if (n.length === 10) n = "91" + n;
  if (n.length < 10 || n.length > 15) return "";
  const msg = o
    ? [
        t(
          `Thank you, ${c.name}! Your order has been placed at Linen House.`,
          `धन्यवाद, ${c.name}! लिनन हाऊसमध्ये तुमची ऑर्डर नोंदवली आहे.`,
        ),
        t("Address", "पत्ता") + " – " + (c.address || "—"),
        t("Contact", "संपर्क क्र.") + " – " + c.phone,
        orderNo(o.id) + " · " + dateLabel(o.created) + " · " + tr(o.status),
        ...orderLines(o).map(
          (r) =>
            tr(r.product) +
            " × " +
            pieces(r.quantity) +
            (r.fabric_cm ? " · " + displayQuantity(r.fabric_cm, "cm") : "") +
            " · " +
            money(r.total / 100),
        ),
        t("Delivery", "डिलिव्हरी दि.") + " – " + dateLabel(o.due),
        t("Total", "एकूण") +
          " " +
          money(o.amount) +
          " · " +
          t("Paid", "जमा") +
          " " +
          money(o.paid_paise / 100) +
          " · " +
          t("Balance", "बाकी") +
          " " +
          money(o.amount - o.paid_paise / 100),
        shopAddress(),
      ].join("\n")
    : t(
        `Hello ${c.name}, greetings from Linen House.`,
        `नमस्कार ${c.name}, लिनन हाऊसकडून शुभेच्छा.`,
      );
  return `<a class="whatsapp" href="https://wa.me/${n}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener noreferrer">${t("WhatsApp", "व्हॉट्सॲप")} ↗</a>`;
}

function orderDetail(id) {
  const o = state.orders.find((o) => o.id === id),
    c = {
      name: o.name,
      phone: o.phone,
      address: o.address,
      whatsapp: o.whatsapp,
      ...JSON.parse(o.contact),
    },
    payments = state.payments.filter((p) => p.order_id === id),
    balance = (Math.round(o.amount * 100) - o.paid_paise) / 100;
  modal(
    orderNo(id),
    `${escape(o.name)} · ${orderLines(o).map(lineSummary).join(", ")}`,
    `<div class="orderdetail">${orderSlip(o, c)}<div class="row-actions"><button class="secondary" onclick="window.print()">${t("Print slip", "पावती छापा")}</button>${waButton(c, o)}${badge(o.status)}${editButton("orders", id)}${balance > 0 ? `<button class="primary" onclick="paymentForm(${id})">${t("Record payment", "पेमेंट नोंदवा")}</button>` : badge("Delivered").replace(tr("Delivered"), t("Fully paid", "पूर्ण पैसे मिळाले"))}</div><p class="sub">${waStatus(o.wa_status)}</p>${orderLines(
      o,
    )
      .map(
        (r) =>
          `<div class="measuretitle">${escape(tr(r.product))} × ${pieces(r.quantity)} · ${t("Measurements", "मापे")} (${unitLabel(r.unit)})</div><div class="measure-chips">${Object.entries(
            r.measurements,
          )
            .map(
              ([k, v]) =>
                `<span>${escape(tr(k))}<b>${escape(v)} ${unitLabel(r.unit)}</b></span>`,
            )
            .join(
              "",
            )}</div><p class="sub">${t("Total fabric", "एकूण कापड")} · ${displayQuantity(r.fabric_cm, "cm")} · ${r.stock_id ? escape([...state.stock, ...state.archivedStock].find((s) => s.id === r.stock_id)?.name) : t("Customer fabric", "ग्राहकाचे कापड")}</p>`,
      )
      .join(
        "",
      )}<p>${escape(o.notes)}</p><div class="measuretitle">${t("Payment receipts", "पेमेंटच्या पावत्या")}</div>${payments.length ? payments.map((p) => `<div class="receipt-row" tabindex="0" data-record="payments" data-id="${p.id}"><span>RC-${String(p.id).padStart(4, "0")}<small>${dateLabel(p.created)} · ${tr(p.method)}</small></span><b>${money(p.paise / 100)}</b>${deleteButton("payments", p.id)}</div>`).join("") : `<p class="sub">${t("No payment recorded yet.", "अद्याप पेमेंट नोंदलेले नाही.")}</p>`}</div>`,

    true,
  );
}
function paymentForm(id) {
  const o = state.orders.find((o) => o.id === id),
    balance = (Math.round(o.amount * 100) - o.paid_paise) / 100;
  modal(
    t("Record payment", "पेमेंटची नोंद"),
    `${orderNo(id)} · ${escape(o.name)} · ${orderSummary(o)}`,
    `<form id="editform"><div class="balance-line"><span>${t("Balance due", "बाकी रक्कम")}</span><strong>${money(balance)}</strong></div><p class="sub" style="line-height:1.9;margin-top:15px">${t("Record an amount you have already received. This does not charge a card or collect UPI payments.", "प्रत्यक्ष मिळालेली रक्कम नोंदवा. इथून कार्ड किंवा यूपीआय पेमेंट घेतले जात नाही.")}</p><div class="fields">${input(t("Amount received (₹)", "मिळालेली रक्कम (₹)"), "amount", balance, "number", true, `max="${balance}"`)}${select(
      t("Payment method", "पेमेंट पद्धत"),
      "method",
      ["Cash", "UPI", "Card"].map((s) => [s, tr(s)]),
      "Cash",
    )}${input(t("Transaction reference (optional)", "व्यवहार क्रमांक (ऐच्छिक)"), "reference")}</div>${foot(t("Save & create receipt", "जतन करून पावती तयार करा"))}</form>`,
  );
  bind(
    "payment",
    (d) => ({ ...d, order_id: id }),
    (r) => receipt(r.payment_id),
  );
}
function receipt(id) {
  const p = state.payments.find((p) => p.id === id),
    o = state.orders.find((o) => o.id === p.order_id),
    c = {
      name: o.name,
      phone: o.phone,
      address: o.address,
      whatsapp: o.whatsapp,
      ...JSON.parse(o.contact),
    },
    paid = state.payments
      .filter((x) => x.order_id === o.id && x.id <= id)
      .reduce((s, x) => s + x.paise, 0);
  const body = `<div class="receipt-paper">${masthead()}<div class="tiny">${t("PAYMENT RECEIPT", "पेमेंट पावती")}</div><div class="receipt-row"><b>RC-${String(id).padStart(4, "0")}</b><span>${dateLabel(p.created)}</span></div>${customerSlip(c, o)}${orderLines(
    o,
  )
    .map(
      (r) =>
        `<div class="receipt-row"><span>${lineSummary(r)}</span><b>${money(r.total / 100)}</b></div>`,
    )
    .join(
      "",
    )}<div class="receipt-row"><span>${t("Payment received", "मिळालेली रक्कम")} (${tr(p.method)})</span><b>${money(p.paise / 100)}</b></div>${p.reference ? `<p>${t("Reference", "व्यवहार क्रमांक")}: ${escape(p.reference)}</p>` : ""}<div class="receipt-row"><span>${t("Total paid as of this receipt", "या पावतीपर्यंत मिळालेली एकूण रक्कम")}</span><b>${money(paid / 100)}</b></div><div class="balance-line"><span>${t("Balance after this payment", "या पेमेंटनंतर बाकी")}</span><strong>${money((Math.round(o.amount * 100) - paid) / 100)}</strong></div><p class="sub" style="margin-top:20px">${t("Delivery date", "डिलिव्हरी तारीख")}: ${dateLabel(o.due)}</p><p class="receipt-thanks">${t("Thank you for choosing our shop.", "आमच्या दुकानाची निवड केल्याबद्दल धन्यवाद.")}</p></div>`;
  modal(
    t("Payment receipt", "पेमेंट पावती"),
    orderNo(o.id),
    `${body}<div class="receipt-actions">${deleteButton("payments", p.id, t("Delete payment", "पेमेंट हटवा"))}<button class="secondary" onclick="orderDetail(${o.id})">${t("Back to order", "ऑर्डरवर परत")}</button><button class="primary" onclick="window.print()">${t("Print / save PDF", "छापा / PDF जतन करा")}</button></div>`,
  );
}
function purchaseRow() {
  const line = document.createElement("section");
  line.className = "purchase";
  line.innerHTML = `<div class="purchase-grid">
${input(t("Item description", "वस्तूचे वर्णन"), "name", "", "text", true, 'placeholder="Nano"')}
${input("HSN", "hsn", "", "text", false, 'placeholder="5208"')}
${input(t("Taka", "ताका"), "taka", "", "number")}
${input(t("Qty", "प्रमाण") + " <span data-qty-unit></span>", "quantity", "", "number", true)}
${input(t("Unit", "एकक"), "unit", "m", "text", true, 'list="unitList"')}
${input(t("Rate", "दर") + " <span data-rate-unit></span>", "rate", "", "number")}
<label>${t("Amount", "रक्कम")}<output></output></label>
<button type="button" class="remove" aria-label="${t("Remove item", "वस्तू काढा")}" onclick="this.closest('section').remove();purchaseTotal()">${icon("close")}</button></div>
<details><summary>${t("SKU, low stock & custom fields", "वस्तू क्रमांक, किमान साठा आणि अतिरिक्त माहिती")}</summary><div class="fields">${input("SKU", "sku", "", "text", false, 'placeholder="' + t("Auto", "आपोआप") + '"')}${input(t("Low-stock alert", "किमान साठा") + " <span data-qty-unit></span>", "low", 0, "number")}</div>
<button type="button" class="textbtn" onclick="customField(this)">+ ${t("Add field", "नवीन रकाना जोडा")}</button></details>`;
  $("#purchaseRows").append(line);
  purchaseTotal();
}
function customField(button, key = "", value = "") {
  button.insertAdjacentHTML(
    "beforebegin",
    `<div class="custom">${input(t("Field", "रकाना"), "field", key, "text", true, 'placeholder="' + t("Colour, width, lot…", "रंग, रुंदी, लॉट…") + '"')}${input(t("Value", "तपशील"), "value", value, "text", true)}<button type="button" aria-label="${t("Remove field", "रकाना काढा")}" onclick="this.parentNode.remove()">${icon("close")}</button></div>`,
  );
  button.previousElementSibling.querySelector("input").focus();
}
function purchaseTotal() {
  let total = 0,
    amounts = new Map(),
    taka = 0;
  document.querySelectorAll(".purchase").forEach((el) => {
    const val = (name) => el.querySelector("[name=" + name + "]").value;
    const qty = +val("quantity"),
      rate = Math.round(+val("rate") * 100);
    const cost = Math.round(qty * rate + 1e-7);
    total += cost;
    taka += +val("taka");
    let unit = val("unit").trim();
    if (["m", "cm", "pcs"].includes(unit.toLowerCase()))
      unit = unit.toLowerCase();
    const label = ["m", "cm", "pcs"].includes(unit)
      ? unitLabel(unit)
      : unit || "—";
    el.querySelectorAll("[data-qty-unit]").forEach(
      (n) => (n.textContent = "(" + label + ")"),
    );
    el.querySelector("[data-rate-unit]").textContent = "₹/" + label;
    for (const input of el.querySelectorAll("[name=quantity],[name=low]"))
      input.step = unit === "pcs" ? 1 : 0.01;
    amounts.set(label, (amounts.get(label) || 0) + qty);
    el.querySelector("output").textContent = money(cost / 100);
  });
  $("#billTotal").textContent =
    `${+taka.toFixed(2)} ${t("taka", "ताका")} · ${[...amounts].map(([unit, qty]) => +qty.toFixed(4) + " " + unit).join(" · ")}  |  ${t("Total", "एकूण")} ${money(total / 100)}`;
}
function stockForm() {
  modal(
    t("Receive stock", "साठा जमा करा"),
    t(
      "Use m for metres, cm for centimetres, pcs for pieces or enter any unit. Each row creates a separate lot.",
      "मीटरसाठी m, सेंटीमीटरसाठी cm, नगांसाठी pcs किंवा हवे ते एकक लिहा. प्रत्येक ओळीचा स्वतंत्र लॉट तयार होईल.",
    ),
    `<form id="editform" class="purchaseForm">
<div class="fields billhead">${input(t("Supplier", "पुरवठादार"), "supplier")}${input(t("Invoice no.", "बिल क्र."), "invoice")}${input(t("Invoice date", "बिल दिनांक"), "purchased", today(), "date", true)}</div>
<datalist id="unitList">${[...new Set(["m", "cm", "pcs", "kg", "roll", "box", "pair", "pack", "yd", ...state.stock.map((s) => s.unit)])].map((u) => `<option value="${escape(u)}">`).join("")}</datalist>
<div id="purchaseRows"></div><div class="billfoot"><button type="button" class="secondary" onclick="purchaseRow()">+ ${t("Add item", "वस्तू जोडा")}</button><strong id="billTotal"></strong></div>${foot(t("Save stock", "साठा जतन करा"))}</form>`,
    true,
  );
  purchaseRow();
  $("#editform").oninput = purchaseTotal;
  $("#editform").addEventListener(
    "invalid",
    (e) => {
      const d = e.target.closest("details");
      if (d) d.open = true;
    },
    true,
  );
  bind(
    "stock",
    ({ supplier, invoice, purchased }) => {
      const rows = [...document.querySelectorAll(".purchase")].map((el) => ({
        ...Object.fromEntries(
          [...el.querySelectorAll("input:not(.custom input)")].map((i) => [
            i.name,
            i.value,
          ]),
        ),
        details: extraFields(el),
      }));
      if (!rows.length) throw Error(t("Add an item", "वस्तू जोडा"));
      return { supplier, invoice, purchased, rows };
    },
    () => navigate("Inventory"),
  );
}
function showPurchase(id, info = "") {
  const item = state.stock.find((s) => s.id === id);
  const rows = [...state.stock, ...state.archivedStock]
    .filter((s) => s.batch === item.batch)
    .sort((a, b) => a.id - b.id);
  const headers = [
    t("No.", "क्र."),
    t("Description", "तपशील"),
    "HSN",
    t("Taka", "ताका"),
    t("Qty", "प्रमाण"),
    t("Rate", "दर"),
    t("Amount", "रक्कम"),
  ];
  const sum = (f) => +rows.reduce((v, r) => v + f(r), 0).toFixed(4);
  const body = rows
    .map(
      (s, i) =>
        `<tr><td>${i + 1}</td><td>${escape(s.name)}<small>${escape(s.sku)}</small>${JSON.parse(
          s.details,
        )
          .map(([k, v]) => `<small>${escape(k)} · ${escape(v)}</small>`)
          .join(
            "",
          )}</td><td>${escape(s.hsn)}</td><td>${s.taka}</td><td>${displayQuantity(s.received, s.unit)}</td><td>${money(s.rate / 100)}/${unitLabel(s.unit)}</td><td>${money(s.cost / 100)}</td></tr>`,
    )
    .join("");
  const units = [...new Set(rows.map((r) => r.unit))]
    .map(
      (u) => sum((r) => (r.unit === u ? r.received : 0)) + " " + unitLabel(u),
    )
    .join(" · ");
  modal(
    t("Stock purchase", "साठा खरेदी"),
    dateLabel(item.purchased),
    `${info}<div class="receipt-paper purchasePaper">${masthead()}<div class="billfoot"><b>${escape(item.supplier)}</b>${t("Invoice", "बिल")} ${escape(item.invoice || "#" + id)} · ${dateLabel(item.purchased)}</div>${table(headers, body).replace('id="rows"', "")}<div class="billfoot">${sum((r) => r.taka)} ${t("taka", "ताका")} · ${units}<strong>${t("Subtotal", "उपएकूण")} ${money(sum((r) => r.cost) / 100)}</strong></div></div><div class="receipt-actions">${deleteButton("invoice", id, t("Delete invoice", "बिल हटवा"))}<button class="primary" onclick="window.print()">${t("Print / save PDF", "छापा / PDF जतन करा")}</button></div>`,
    true,
  );
}

function displayQuantity(value, unit) {
  const n = Number(value);
  const base = +n.toFixed(6) + " " + unitLabel(unit);
  if (!n || !["m", "cm"].includes(unit)) return base;
  return (
    base +
    " (" +
    (unit === "m"
      ? +(n * 100).toFixed(4) + " " + unitLabel("cm")
      : +(n / 100).toFixed(6) + " " + unitLabel("m")) +
    ")"
  );
}
function pieces(qty) {
  return qty + " " + (qty === 1 ? t("piece", "नग") : unitLabel("pcs"));
}
function lineSummary(r) {
  return (
    escape(tr(r.product)) +
    " × " +
    pieces(r.quantity) +
    (r.fabric_cm ? " · " + displayQuantity(r.fabric_cm, "cm") : "")
  );
}
function orderSummary(o) {
  return orderLines(o).map(lineSummary).join(", ");
}
function customerCount() {
  const n = state.customers.filter((c) => customerMatches(c, query)).length;
  return n + " " + t(n === 1 ? "customer" : "customers", "ग्राहक");
}
function customerMatches(c, q) {
  return matches(
    [
      c.name,
      c.phone,
      c.whatsapp,
      c.email,
      c.address,
      customerNo(c.id),
      c.name + " " + c.phone,
    ],
    q,
  );
}
function chooseCustomer(id) {
  const c = state.customers.find((c) => c.id === id);
  $("#ordercustomer").value = String(id);
  $("#customerLookup").value = c ? c.name : "";
  $("#lookupMatches").replaceChildren();
  loadOrderMeasurements();
}
function lookupCustomers() {
  const search = $("#customerLookup"),
    list = $("#lookupMatches");
  const q = search.value.trim();
  const results = q ? state.customers.filter((c) => customerMatches(c, q)) : [];
  $("#ordercustomer").value = results.length === 1 ? String(results[0].id) : "";
  loadOrderMeasurements();
  list.innerHTML = !q
    ? ""
    : results.length
      ? results
          .map(
            (c) =>
              `<button type="button" onclick="chooseCustomer(${c.id})"><b>${escape(c.name)}</b><span>${escape(c.phone)} · ${customerNo(c.id)}</span><small>${escape(c.address)}</small></button>`,
          )
          .join("")
      : t(
          "No matching customer. Try another name or add a customer.",
          "ग्राहक सापडला नाही. दुसरे नाव शोधा किंवा नवीन ग्राहक जोडा.",
        );
}
function editStock(id) {
  const s = state.stock.find((r) => r.id === id);
  const unit = unitLabel(s.unit);
  modal(
    t("Edit stock", "साठा संपादित करा"),
    t(
      "Enter the new available quantity. The original quantity received stays on the invoice.",
      "उपलब्ध साठ्याचे नवीन प्रमाण भरा. बिलावरील मूळ प्रमाण कायम राहील.",
    ),
    `<form id="editform">
 <div class="fields">
 ${input(t("Item description", "वस्तूचे वर्णन"), "name", s.name, "text", true)}
 ${input("SKU", "sku", s.sku, "text", true)}
 ${input("HSN", "hsn", s.hsn ?? "")}
 ${input(t("Taka", "ताका"), "taka", s.taka ?? 0, "number")}
 ${input(t("Available", "उपलब्ध") + " (" + unit + ")", "quantity", s.quantity, "number", true)}
 ${input(t("Low-stock alert", "किमान साठा") + " (" + unit + ")", "low", s.low, "number", true)}
 ${input(t("Rate", "दर") + " (₹ / " + unit + ")", "rate", s.rate / 100, "number", true)}
 ${input(t("Reason for change", "बदलाचे कारण"), "reason")}
 </div>
 <p class="sub" id="stockPreview" aria-live="polite"></p>
 <button id="moreFields" type="button" class="textbtn" onclick="customField(this)">+ ${t("Add field", "नवीन रकाना जोडा")}</button>
 ${foot(t("Save changes", "बदल जतन करा"))}</form>`,
    true,
  );
  const form = $("#editform");
  for (const [k, v] of JSON.parse(s.details))
    customField($("#moreFields"), k, v);
  const qty = form.elements.quantity;
  qty.step = s.unit === "pcs" ? 1 : "any";
  form.elements.low.step = s.unit === "pcs" ? 1 : "any";
  form.oninput = () => {
    const delta = +qty.value - s.quantity;
    $("#stockPreview").innerHTML =
      t("Available", "उपलब्ध") +
      " · " +
      displayQuantity(qty.value, s.unit) +
      " &nbsp; " +
      t("Change", "बदल") +
      " " +
      (delta > 0 ? "+" : "") +
      displayQuantity(delta, s.unit);
  };
  form.oninput();
  form.elements.name.focus();
  bind(
    "edit-stock",
    (d) => ({ ...d, id, original: s, details: extraFields(form) }),
    () => {
      query = "";
      render();
    },
  );
}
function extraFields(el) {
  return [...el.querySelectorAll(".custom")].map((pair) =>
    [...pair.querySelectorAll("input")].map((i) => i.value),
  );
}
(async () => {
  try {
    user = await api("me");
    if (user) await refresh();
    else login();
  } catch (e) {
    $("#app").innerHTML =
      `<div class="empty">${t("Unable to connect. Please refresh the page.", "सर्व्हरशी संपर्क होत नाही. पान पुन्हा उघडा.")}</div>`;
  }
})();
