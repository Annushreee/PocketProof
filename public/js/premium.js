const form = document.getElementById("premium-form");
const phoneInput = document.getElementById("customer-phone");
const button = document.getElementById("premium-button");
const message = document.getElementById("premium-message");
const openInsights = document.getElementById("open-insights");

const BUY_LABEL = button.textContent;

function showActive(text) {
    form.hidden = true;
    openInsights.hidden = false;
    showMessage(message, text);
}

// ---------- Returning from Cashfree ----------

async function verifyPayment(orderId) {
    form.hidden = true;
    showMessage(message, "Checking your payment...");

    try {
        const { status } = await api("/api/premium/verify-payment", {
            method: "POST",
            body: { orderId }
        });

        if (status === "SUCCESSFUL") {
            showActive("Payment received. Premium is active.");
            return;
        }

        form.hidden = false;
        showMessage(message, status === "FAILED"
            ? "The payment didn't go through. You can try again."
            : "The payment is still pending. Check back in a few minutes before paying again.", status === "FAILED");
    } catch (error) {
        form.hidden = false;
        showMessage(message, error.message, true);
    }
}

const params = new URLSearchParams(window.location.search);
const returnedOrderId = params.get("order_id");

if (returnedOrderId && params.get("payment_return") === "1") {
    verifyPayment(returnedOrderId);
    window.history.replaceState({}, document.title, window.location.pathname);
} else {
    userReady.then((user) => {
        if (user.is_premium) showActive("You already have Premium.");
    }).catch(() => {});
}

// ---------- Paying ----------

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const customerPhone = phoneInput.value.trim();

    if (!/^[6-9]\d{9}$/.test(customerPhone)) {
        showMessage(message, "Enter a valid 10-digit mobile number.", true);
        return;
    }

    if (typeof Cashfree === "undefined") {
        showMessage(message, "The payment window didn't load. Refresh the page and try again.", true);
        return;
    }

    button.disabled = true;
    button.textContent = "Opening payment...";
    showMessage(message, "");

    try {
        const order = await api("/api/premium/create-order", {
            method: "POST",
            body: { customerPhone }
        });

        await Cashfree({ mode: "sandbox" }).checkout({
            paymentSessionId: order.paymentSessionId,
            redirectTarget: "_self"
        });
    } catch (error) {
        showMessage(message, error.message || "Unable to start payment.", true);
    } finally {
        button.disabled = false;
        button.textContent = BUY_LABEL;
    }
});
