const recent = document.getElementById("recent");
const side = document.getElementById("side");

function greeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
}

async function loadSpending() {
    try {
        const data = await api("/api/expenses?page=1&limit=5");

        document.getElementById("spent").textContent = money(data.totalAmount);
        document.getElementById("spent-note").textContent = data.totalExpenses === 1
            ? "across 1 expense"
            : `across ${data.totalExpenses} expenses`;

        recent.replaceChildren(data.expenses.length
            ? el("ul", {}, ...data.expenses.map((entry) => entryRow(entry, { date: true })))
            : emptyState("Your pocket is empty", "Record what you spent today and it will show up here.",
                el("a", { class: "button", href: "/expenses.html" }, "Add your first expense")));
    } catch (error) {
        recent.replaceChildren(emptyState("Expenses didn't load", error.message));
    }
}

// Income, savings and categories come from the Premium analytics API.
async function loadPremium() {
    try {
        const { summary, categoryData } = await api("/api/premium/analytics");

        document.getElementById("income").textContent = money(summary.totalIncome);
        document.getElementById("saved").textContent = money(summary.savings);
        document.getElementById("split").hidden = false;

        side.replaceChildren(
            el("div", { class: "section-head" },
                el("h2", {}, "Where it goes"),
                el("a", { href: "/premium-dashboard.html" }, "All insights")),
            categoryData.length
                ? categoryBars(categoryData)
                : el("p", { class: "muted" }, "Categories appear once you add an expense."));
    } catch (error) {
        side.replaceChildren(el("p", { class: "muted" }, error.message));
    }
}

function showUpgrade() {
    side.replaceChildren(el("div", { class: "panel" },
        el("h2", {}, "See where it goes"),
        el("p", { class: "muted" }, "Insights shows spending by category, savings by month and your full ledger. Pay ₹99 once."),
        el("a", { class: "button", href: "/premium.html" }, "Get Insights")));
}

userReady.then((user) => {
    document.getElementById("greeting").textContent = `${greeting()}, ${user.username}`;
    if (user.is_premium) loadPremium();
    else showUpgrade();
}).catch(() => {});

document.getElementById("today").textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
});

loadSpending();
