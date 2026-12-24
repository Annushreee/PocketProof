const SOURCES = ["Monthly salary", "Bonus", "Freelance income", "Other income"];

const form = document.getElementById("income-form");
const amountInput = document.getElementById("income-amount");
const descriptionInput = document.getElementById("income-description");
const dateInput = document.getElementById("income-date");
const button = document.getElementById("income-button");

document.getElementById("income-sources").append(...choices("source", SOURCES));
dateInput.value = today();

// Keep the slip in step with the form
function updateSlip() {
    document.getElementById("slip-amount").textContent = money(amountInput.value);
    document.getElementById("slip-source").textContent = form.source.value || "Not chosen";
    document.getElementById("slip-description").textContent = descriptionInput.value.trim() || "Not added";
    document.getElementById("slip-date").textContent = dateInput.value ? longDay(dateInput.value) : "Not set";
}

form.addEventListener("input", updateSlip);
updateSlip();

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const amount = Number(amountInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {
        toast("Enter an amount above zero.", true);
        return;
    }

    button.disabled = true;

    try {
        await api("/api/expenses", {
            method: "POST",
            body: {
                amount,
                description: descriptionInput.value.trim(),
                category: "Salary",
                subcategory: form.source.value,
                expense_date: dateInput.value
            }
        });

        toast(`${money(amount)} income added`);
        form.reset();
        dateInput.value = today();
        updateSlip();
    } catch (error) {
        toast(error.message, true);
    } finally {
        button.disabled = false;
    }
});
