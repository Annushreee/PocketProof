const SUBCATEGORIES = {
    Food: ["Breakfast", "Lunch", "Dinner", "Snacks", "Groceries", "Restaurant", "Custom"],
    Transport: ["Petrol", "Public transport", "Taxi / cab", "Parking", "Vehicle maintenance", "Custom"],
    Bills: ["Electricity", "Water", "Internet", "Mobile recharge", "Rent", "Custom"],
    Shopping: ["Clothing", "Electronics", "Household", "Personal care", "Custom"],
    Health: ["Medicine", "Doctor", "Medical tests", "Fitness", "Custom"],
    Entertainment: ["Movies", "Games", "Subscriptions", "Events", "Custom"],
    Other: ["Custom"]
};
const PAGE_SIZES = [5, 8, 10, 20, 30, 40];
const PAGE_SIZE_STORAGE_KEY = "pocketproof-expenses-page-size";

const form = document.getElementById("expense-form");
const amountInput = document.getElementById("expense-amount");
const descriptionInput = document.getElementById("expense-description");
const noteInput = document.getElementById("expense-note");
const dateInput = document.getElementById("expense-date");
const addButton = document.getElementById("add-expense-button");
const subcategoryField = document.getElementById("subcategory-field");
const subcategoryChips = document.getElementById("subcategories");
const customField = document.getElementById("custom-field");
const customInput = document.getElementById("custom-subcategory");

const list = document.getElementById("expense-list");
const pager = document.getElementById("pager");
const pageButtons = document.getElementById("page-buttons");
const pageSizeSelect = document.getElementById("page-size");
const previousButton = document.getElementById("previous-page");
const nextButton = document.getElementById("next-page");

let currentPage = 1;
let pageSize = 10;

// Storage can be unavailable, for example in some private windows
try {
    const saved = Number(localStorage.getItem(PAGE_SIZE_STORAGE_KEY));
    if (PAGE_SIZES.includes(saved)) pageSize = saved;
} catch {}

pageSizeSelect.append(...PAGE_SIZES.map((size) => el("option", { value: size }, String(size))));
document.getElementById("categories").append(...choices("category", Object.keys(SUBCATEGORIES), true));
dateInput.value = today();

// ---------- Form ----------

function updateCustomField() {
    const isCustom = form.elements.subcategory?.value === "Custom";
    customField.hidden = !isCustom;
    customInput.required = isCustom;
}

function showSubcategories(category) {
    const options = SUBCATEGORIES[category] || [];

    subcategoryChips.replaceChildren(...choices("subcategory", options));
    subcategoryField.hidden = !options.length;
    customInput.value = "";

    // "Other" has one option, so choose it
    if (options.length === 1) subcategoryChips.querySelector("input").checked = true;

    updateCustomField();
}

form.addEventListener("change", (event) => {
    if (event.target.name === "category") showSubcategories(event.target.value);
    if (event.target.name === "subcategory") updateCustomField();
});

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const amount = Number(amountInput.value);
    const chosen = subcategoryChips.querySelector(":checked")?.value;
    const expense = {
        amount,
        description: descriptionInput.value.trim(),
        note: noteInput.value.trim(),
        category: form.elements.category.value,
        subcategory: chosen === "Custom" ? customInput.value.trim() : chosen,
        expense_date: dateInput.value
    };

    if (!(amount > 0) || !expense.description || !expense.category || !expense.subcategory || !expense.expense_date) {
        toast("Fill in every field with a valid value.", true);
        return;
    }

    addButton.disabled = true;

    try {
        await api("/api/expenses", { method: "POST", body: expense });

        form.reset();
        dateInput.value = today();
        showSubcategories("");
        toast(`${money(amount)} added to ${expense.category}`);
        await loadExpenses(1);
    } catch (error) {
        toast(error.message, true);
    } finally {
        addButton.disabled = false;
    }
});

// ---------- History ----------

function renderExpenses(expenses) {
    if (!expenses.length) {
        list.replaceChildren(emptyState("No expenses yet", "Add the first one with the form."));
        return;
    }

    const groups = [];

    for (const expense of expenses) {
        const day = isoDay(expense.expense_date);

        if (groups.at(-1)?.day !== day) {
            groups.push({ day, rows: el("ul") });
        }

        groups.at(-1).rows.append(entryRow(expense, { onDelete: deleteExpense }));
    }

    list.replaceChildren(...groups.flatMap(({ day, rows }) => [
        el("h3", { class: "day" }, longDay(day)), rows
    ]));
}

async function loadExpenses(page = currentPage) {
    try {
        const data = await api(`/api/expenses?page=${page}&limit=${pageSize}`);

        // The server corrects a page that is out of range
        currentPage = data.currentPage;
        pageSize = data.limit;

        renderExpenses(data.expenses);

        document.getElementById("expense-total").textContent = money(data.totalAmount);
        document.getElementById("page-info").textContent = `Page ${currentPage} of ${data.totalPages}`;
        pageSizeSelect.value = String(pageSize);
        previousButton.disabled = currentPage <= 1;
        nextButton.disabled = currentPage >= data.totalPages;
        pageButtons.hidden = data.totalPages <= 1;
        pager.hidden = data.totalExpenses === 0;
    } catch (error) {
        list.replaceChildren(emptyState("Expenses didn't load", error.message));
        pager.hidden = true;
    }
}

async function deleteExpense(expense) {
    const confirmed = await confirmDialog({
        title: "Delete this expense?",
        text: `${expense.description}, ${money(expense.amount)}. This can't be undone.`,
        action: "Delete"
    });

    if (!confirmed) return;

    try {
        await api(`/api/expenses/${expense.id}`, { method: "DELETE" });
        toast("Expense deleted");
        await loadExpenses();
    } catch (error) {
        toast(error.message, true);
    }
}

previousButton.addEventListener("click", () => loadExpenses(currentPage - 1));
nextButton.addEventListener("click", () => loadExpenses(currentPage + 1));

pageSizeSelect.addEventListener("change", () => {
    pageSize = Number(pageSizeSelect.value);

    try {
        localStorage.setItem(PAGE_SIZE_STORAGE_KEY, String(pageSize));
    } catch {}

    loadExpenses(1);
});

loadExpenses();
