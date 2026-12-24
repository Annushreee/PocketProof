// Shared by every page: icons, formatting, API calls, navigation,
// toasts and the confirm dialog.

const ICONS = {
    home: '<path d="M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z"/>',
    expenses: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.500 8h5M9.500 12h5"/>',
    income: '<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M4 20h16"/>',
    insights: '<path d="M4 20h16M7 20v-7M12 20V5M17 20v-10"/>',
    logout: '<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9.500"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    download: '<path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M4 20h16"/>',
    pie: '<path d="M12 3a9 9 0 1 0 9 9h-9zM16 3.500A9 9 0 0 1 20.500 8H16z"/>',
    ledger: '<path d="M5 3h14v18H5zM9 3v18M12 8h4M12 12h4"/>',
    trophy: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 15v5M8 20h8"/>',
    Food: '<path d="M7 3v7a2.500 2.500 0 0 0 5 0V3M9.500 3v18M17 21v-7h-2.500C14.500 8 15 4 17 3z"/>',
    Transport: '<path d="M4 16v-4l2-6h12l2 6v4zM4 12h16M6 16v3M18 16v3M7.500 14h.01M16.500 14h.01"/>',
    Bills: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    Shopping: '<path d="M5 8h14l1 13H4zM8.500 8a3.500 3.500 0 0 1 7 0"/>',
    Health: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11zM12 10v4M10 12h4"/>',
    Entertainment: '<path d="M3 7h18v3.500a1.500 1.500 0 0 0 0 3V17H3v-3.500a1.500 1.500 0 0 0 0-3zM14 7v10"/>',
    Other: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3"/>',
    Salary: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>'
};

function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = ICONS[name] || ICONS.Other;
    return svg;
}

// el("p", { class: "muted" }, "text", childNode). Strings are always added as
// text, so nothing a user typed can become markup.
function el(tag, attributes = {}, ...children) {
    const node = document.createElement(tag);

    for (const [key, value] of Object.entries(attributes)) {
        if (key === "onclick") node.addEventListener("click", value);
        else if (value !== false && value != null) node.setAttribute(key, value);
    }

    node.append(...children.filter((child) => child != null));
    return node;
}

// ---------- Formatting ----------

// Whole rupees drop the ".00"; other amounts keep both decimals.
function money(amount) {
    const value = Number(amount) || 0;

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
        maximumFractionDigits: 2
    }).format(value);
}

// The API sends dates as timestamps for midnight on the server. Reading them in
// local time gives the day the user picked; slicing the UTC text can be a day early.
function toDate(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(`${value}T00:00:00`)
        : new Date(value);
}

function isoDay(value) {
    return toDate(value).toLocaleDateString("en-CA");
}

function today() {
    return new Date().toLocaleDateString("en-CA");
}

function longDay(value) {
    const day = isoDay(value);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (day === today()) return "Today";
    if (day === yesterday.toLocaleDateString("en-CA")) return "Yesterday";

    return toDate(value).toLocaleDateString("en-IN", {
        weekday: "short", day: "numeric", month: "long", year: "numeric"
    });
}

function monthName(yearMonth, style = "long") {
    return new Date(`${yearMonth}-01T00:00:00`)
        .toLocaleDateString("en-IN", { month: style });
}

// ---------- API ----------

class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

async function api(url, { method = "GET", body, signIn = true } = {}) {
    let response;

    try {
        response = await fetch(url, {
            method,
            headers: body ? { "Content-Type": "application/json" } : {},
            body: body ? JSON.stringify(body) : undefined
        });
    } catch {
        throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
    }

    const data = await response.json().catch(() => ({}));

    if (response.status === 401 && signIn) {
        window.location.href = "/";
    }

    if (!response.ok) {
        throw new ApiError(data.message || "Something went wrong. Please try again.", response.status);
    }

    return data;
}

// ---------- Feedback ----------

let toastTimer;

function toast(text, isError = false) {
    document.querySelector(".toast")?.remove();
    clearTimeout(toastTimer);

    const node = el("div", { class: isError ? "toast error" : "toast", role: isError ? "alert" : "status" }, text);
    document.body.append(node);
    toastTimer = setTimeout(() => node.remove(), 4000);
}

function showMessage(node, text, isError = false) {
    node.textContent = text;
    node.classList.toggle("error", isError);
    node.hidden = !text;
}

// Resolves to true when the user confirms, false on cancel or Esc.
function confirmDialog({ title, text, action }) {
    return new Promise((resolve) => {
        const close = (answer) => () => {
            dialog.returnValue = answer;
            dialog.close();
        };
        const dialog = el("dialog", { "aria-label": title },
            el("h2", {}, title),
            el("p", {}, text),
            el("div", { class: "actions" },
                el("button", { type: "button", class: "button quiet", onclick: close("") }, "Cancel"),
                el("button", { type: "button", class: "button danger", onclick: close("yes") }, action)));

        dialog.addEventListener("close", () => {
            resolve(dialog.returnValue === "yes");
            dialog.remove();
        });

        document.body.append(dialog);
        dialog.showModal();
    });
}

// ---------- Building blocks ----------

function badge(category) {
    return el("span", { class: "badge", "data-cat": category }, icon(category));
}

// Categories are Salary for income and anything else for spending.
function entryRow(entry, { date = false, onDelete } = {}) {
    const isIncome = entry.category === "Salary";
    const details = [
        entry.subcategory || entry.category,
        date && longDay(entry.expense_date),
        entry.note
    ].filter(Boolean).join(" · ");

    return el("li", { class: "entry" },
        badge(entry.category),
        el("div", { class: "what" }, el("strong", {}, entry.description), el("small", {}, details)),
        el("span", { class: isIncome ? "num in" : "num" }, (isIncome ? "+" : "") + money(entry.amount)),
        onDelete && el("button", {
            type: "button",
            class: "icon-button",
            "aria-label": `Delete ${entry.description}`,
            onclick: () => onDelete(entry)
        }, icon("trash")));
}

function emptyState(title, text, link) {
    return el("div", { class: "empty" }, el("h3", {}, title), el("p", {}, text), link);
}

function categoryBars(categories) {
    const total = categories.reduce((sum, item) => sum + Number(item.total), 0);
    const largest = Math.max(...categories.map((item) => Number(item.total)));

    return el("ul", { class: "bars" }, ...categories.map((item) => {
        const fill = el("div", { class: "fill" });
        fill.style.width = `${(Number(item.total) / largest) * 100}%`;

        return el("li", {},
            el("span", {}, item.category, " ",
                el("span", { class: "muted" }, `${Math.round((Number(item.total) / total) * 100)}%`)),
            el("strong", { class: "num" }, money(item.total)),
            el("div", { class: "track" }, fill));
    }));
}

// Radio buttons drawn as tiles or chips.
function choices(name, values, withIcon = false) {
    return values.map((value) => {
        const face = el("span", { "data-cat": withIcon ? value : null });
        if (withIcon) face.append(icon(value));
        face.append(value);

        return el("label", { class: "choice" },
            el("input", { type: "radio", name, value, required: "" }), face);
    });
}

// ---------- Navigation ----------

async function logout() {
    try {
        await api("/api/logout", { method: "POST" });
        window.location.href = "/";
    } catch (error) {
        toast(error.message, true);
    }
}

function renderRail(user) {
    const isPremium = Boolean(user?.is_premium);
    const page = document.body.dataset.page;
    const links = [
        ["home", "/home.html", "Home"],
        ["expenses", "/expenses.html", "Expenses"],
        ["income", "/income.html", "Income"],
        ["insights", isPremium ? "/premium-dashboard.html" : "/premium.html", "Insights"]
    ];

    const rail = el("header", { class: "rail" },
        el("a", { class: "brand", href: "/home.html" },
            el("img", { src: "/img/logo.svg", alt: "" }), "PocketProof"),
        el("nav", { "aria-label": "Main" }, ...links.map(([key, href, label]) =>
            el("a", { href, "aria-current": key === page ? "page" : null },
                icon(key), label,
                key === "insights" && user && !isPremium ? el("span", { class: "tag" }, "₹99") : null))),
        el("div", { class: "account" },
            el("div", {}, user?.username || "", el("small", {}, user ? (isPremium ? "Premium" : "Free plan") : "")),
            el("button", { type: "button", class: "icon-button", "aria-label": "Log out", title: "Log out", onclick: logout },
                icon("logout"))));

    document.querySelector(".rail")?.remove();
    document.querySelector(".app").prepend(rail);
}

// Fills static <i data-icon="name"> placeholders in the HTML.
document.querySelectorAll("[data-icon]").forEach((node) => node.replaceWith(icon(node.dataset.icon)));

// Pages inside the app wait on this for the signed-in user.
let userReady;

if (document.querySelector(".app")) {
    renderRail();

    userReady = api("/api/me").then(({ user }) => {
        renderRail(user);
        return user;
    });
    userReady.catch((error) => {
        if (error.status !== 401) toast(error.message, true);
    });
}
