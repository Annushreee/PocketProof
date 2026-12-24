const LEDGER_STEP = 40;

const months = document.getElementById("months");
const readout = document.getElementById("month-readout");
const ledgerBody = document.getElementById("ledger-body");
const ledgerMore = document.getElementById("ledger-more");
const notesBody = document.getElementById("notes-body");
const notesMore = document.getElementById("notes-more");
const reportButton = document.getElementById("generate-expense-report");
const reportMessage = document.getElementById("report-message");
const reportHistory = document.getElementById("report-history");

let reportData = null;

function tableMessage(body, columns, text) {
    body.replaceChildren(el("tr", {}, el("td", { colspan: columns, class: "muted" }, text)));
}

function amountCell(amount, className = "num") {
    return el("td", { class: className }, Number(amount) ? money(amount) : "");
}

// A user without Premium belongs on the upgrade page
function handleError(error, showError) {
    if (error.status === 403) window.location.href = "/premium.html";
    else showError(error.message);
}

// ---------- Summary, months and categories ----------

function renderMonths(monthlyData) {
    if (!monthlyData.length) {
        months.replaceChildren(el("p", { class: "muted" }, "Months appear once you add income or expenses."));
        return;
    }

    const largest = Math.max(...monthlyData.flatMap((item) => [Number(item.income), Number(item.expenses)]), 1);

    const bar = (value, color) => {
        const node = el("i");
        node.style.height = `${(Number(value) / largest) * 100}%`;
        node.style.setProperty("--c", color);
        return node;
    };

    const select = (item, button) => {
        months.querySelectorAll("button").forEach((other) => other.setAttribute("aria-pressed", other === button));

        const saved = Number(item.income) - Number(item.expenses);
        readout.replaceChildren(
            el("strong", {}, monthName(item.month)),
            el("span", {}, `${money(item.income)} in`),
            el("span", {}, `${money(item.expenses)} out`),
            el("span", {}, saved >= 0 ? `${money(saved)} saved` : `${money(-saved)} overspent`));
    };

    const buttons = monthlyData.map((item) => {
        const button = el("button", {
            type: "button",
            "aria-label": `${monthName(item.month)}: ${money(item.income)} in, ${money(item.expenses)} out`
        },
            el("span", { class: "plot" },
                bar(item.income, "var(--peacock-bright)"), bar(item.expenses, "var(--magenta)")),
            el("span", { class: "name" }, monthName(item.month, "short")));

        for (const type of ["click", "mouseenter", "focus"]) {
            button.addEventListener(type, () => select(item, button));
        }

        return button;
    });

    months.replaceChildren(...buttons);
    select(monthlyData.at(-1), buttons.at(-1));
}

async function loadAnalytics() {
    try {
        const { summary, categoryData, monthlyData } = await api("/api/premium/analytics");

        document.getElementById("savings-label").textContent = summary.savings < 0 ? "You've overspent by" : "You've saved";
        document.getElementById("total-savings").textContent = money(Math.abs(summary.savings));
        document.getElementById("total-income").textContent = money(summary.totalIncome);
        document.getElementById("total-expenses").textContent = money(summary.totalExpenses);

        renderMonths(monthlyData);
        document.getElementById("categories").replaceChildren(categoryData.length
            ? categoryBars(categoryData)
            : el("p", { class: "muted" }, "Categories appear once you add an expense."));
    } catch (error) {
        handleError(error, (text) => {
            toast(text, true);
            months.replaceChildren(el("p", { class: "muted" }, "Months didn't load."));
        });
    }
}

// ---------- Ledger, year and notes ----------

function groupByDay(ledger) {
    const days = [];

    for (const item of ledger) {
        const day = isoDay(item.expense_date);
        if (days.at(-1)?.day !== day) days.push({ day, items: [], income: 0, expense: 0 });

        const group = days.at(-1);
        group.items.push(item);
        group.income += Number(item.income) || 0;
        group.expense += Number(item.expense) || 0;
    }

    return days;
}

// Adds rows in steps, whole groups at a time, with a button for the rest.
function renderInSteps(body, moreContainer, groups, toRows) {
    let shown = 0;

    const showMore = () => {
        let added = 0;

        while (shown < groups.length && added < LEDGER_STEP) {
            const rows = toRows(groups[shown]);
            body.append(...rows);
            added += rows.length;
            shown += 1;
        }

        moreContainer.hidden = shown >= groups.length;
    };

    body.replaceChildren();
    moreContainer.replaceChildren(el("button", { type: "button", class: "button quiet", onclick: showMore }, "Show more"));
    showMore();
}

function renderLedger(ledger) {
    const income = ledger.reduce((sum, item) => sum + (Number(item.income) || 0), 0);
    const expense = ledger.reduce((sum, item) => sum + (Number(item.expense) || 0), 0);

    document.getElementById("ledger-savings").textContent = money(income - expense);

    if (!ledger.length) {
        tableMessage(ledgerBody, 4, "No transactions yet.");
        return;
    }

    // The day's row carries its totals, so they aren't repeated below it
    renderInSteps(ledgerBody, ledgerMore, groupByDay(ledger), (group) => [
        el("tr", { class: "day-row" },
            el("td", { colspan: 2 }, longDay(group.day)),
            amountCell(group.income, "num in"),
            amountCell(group.expense)),
        ...group.items.map((item) => el("tr", {},
            el("td", {}, item.description),
            el("td", { class: "muted" }, item.category === "Salary" ? "Income" : item.category),
            amountCell(item.income, "num in"),
            amountCell(item.expense)))
    ]);
}

function renderYear(yearlySummary) {
    const body = document.getElementById("year-body");

    if (!yearlySummary.length) {
        tableMessage(body, 4, "Nothing recorded this year.");
        return;
    }

    body.replaceChildren(...yearlySummary.map((item) => el("tr", {},
        el("td", {}, monthName(item.month)),
        el("td", { class: "num" }, money(item.income)),
        el("td", { class: "num" }, money(item.expenses)),
        el("td", { class: "num" }, money(Number(item.income) - Number(item.expenses))))));
}

function renderNotes(notes) {
    if (!notes.length) {
        tableMessage(notesBody, 2, "No notes yet.");
        return;
    }

    renderInSteps(notesBody, notesMore, notes, (item) => [
        el("tr", {}, el("td", {}, item.description), el("td", { class: "num muted" }, longDay(item.expense_date)))
    ]);
}

async function loadReports() {
    try {
        reportData = await api("/api/premium/reports");

        renderLedger(reportData.ledger);
        renderYear(reportData.yearlySummary);
        renderNotes(reportData.notes);
    } catch (error) {
        handleError(error, (text) => {
            tableMessage(ledgerBody, 4, text);
            tableMessage(document.getElementById("year-body"), 4, text);
            tableMessage(notesBody, 2, text);
        });
    }
}

// ---------- Leaderboard ----------

async function loadLeaderboard() {
    const board = document.getElementById("leaderboard");

    try {
        const [{ leaderboard }, user] = await Promise.all([api("/api/premium/leaderboard"), userReady]);

        board.replaceChildren(leaderboard.length
            ? el("ol", { class: "board" }, ...leaderboard.map((row) =>
                el("li", { class: row.username === user.username ? "you" : null },
                    el("b", {}, String(row.user_rank)),
                    el("span", {}, row.username),
                    el("strong", { class: "num" }, money(row.total_spending)))))
            : el("p", { class: "muted" }, "No one has recorded an expense this month."));
    } catch (error) {
        board.replaceChildren(el("p", { class: "muted" }, error.message));
    }
}

// ---------- CSV of everything on this page ----------

function csvCell(value) {
    let text = String(value ?? "");

    // Stop spreadsheets from running text that looks like a formula.
    // Plain numbers are safe, including negative savings.
    if (/^[=+\-@\t\r]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text)) text = `'${text}`;

    return `"${text.replace(/"/g, '""')}"`;
}

function downloadReports() {
    if (!reportData) {
        toast("Your reports are still loading. Try again in a moment.", true);
        return;
    }

    const rows = [
        ["DAILY LEDGER"],
        ["Date", "Description", "Category", "Income", "Expense"],
        ...reportData.ledger.map((item) => [
            isoDay(item.expense_date), item.description, item.category, item.income, item.expense
        ]),
        [],
        ["YEARLY SUMMARY"],
        ["Month", "Income", "Expense", "Savings"],
        ...reportData.yearlySummary.map((item) => [
            item.month, Number(item.income), Number(item.expenses), (Number(item.income) - Number(item.expenses)).toFixed(2)
        ]),
        [],
        ["NOTES REPORT"],
        ["Date", "Notes"],
        ...reportData.notes.map((item) => [isoDay(item.expense_date), item.description])
    ];

    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" }));
    const link = el("a", { href: url, download: "PocketProof-Financial-Report.csv" });

    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

document.getElementById("download-report").addEventListener("click", downloadReports);

// ---------- Expense reports stored in S3 ----------

function openDownload(url) {
    const link = el("a", { href: url, target: "_blank", rel: "noopener noreferrer" });

    document.body.append(link);
    link.click();
    link.remove();
}

async function loadReportHistory() {
    try {
        const { reports } = await api("/api/reports/history", { signIn: false });

        if (!reports?.length) {
            tableMessage(reportHistory, 2, "Reports you generate are kept here.");
            return;
        }

        reportHistory.replaceChildren(...reports.map((report) => el("tr", {},
            el("td", {}, new Date(report.createdAt).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })),
            el("td", { class: "num" }, el("button", {
                type: "button",
                class: "text-button",
                "aria-label": `Download ${report.fileName}`,
                onclick: () => openDownload(report.downloadUrl)
            }, "Download")))));
    } catch (error) {
        tableMessage(reportHistory, 2, error.message);
    }
}

reportButton.addEventListener("click", async () => {
    reportButton.disabled = true;
    showMessage(reportMessage, "Generating your report...");

    try {
        const report = await api("/api/reports/generate", { method: "POST", signIn: false });

        showMessage(reportMessage, `Report ready with ${report.totalExpenses} expenses.`);
        openDownload(report.downloadUrl);
        await loadReportHistory();
    } catch (error) {
        showMessage(reportMessage, error.message, true);
    } finally {
        reportButton.disabled = false;
    }
});

// ---------- Tabs ----------

const tabs = [...document.querySelectorAll("[role=tab]")];

function selectTab(tab) {
    for (const other of tabs) {
        const selected = other === tab;
        other.setAttribute("aria-selected", selected);
        other.tabIndex = selected ? 0 : -1;
        document.getElementById(other.getAttribute("aria-controls")).hidden = !selected;
    }
}

tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;

        const next = tabs[(index + step + tabs.length) % tabs.length];
        selectTab(next);
        next.focus();
    });
});

loadAnalytics();
loadReports();
loadLeaderboard();
loadReportHistory();
