const resetForm = document.getElementById("reset-password-form");
const resetMessage = document.getElementById("reset-message");
const loginLink = document.getElementById("login-link");

// The link in the email ends with the request ID
const requestId = window.location.pathname.split("/").pop();

resetForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const password = document.getElementById("new-password").value;
    const confirmPassword = document.getElementById("confirm-new-password").value;

    if (password !== confirmPassword) {
        showMessage(resetMessage, "Passwords do not match.", true);
        return;
    }

    try {
        const result = await api("/password/resetpassword", {
            method: "POST",
            signIn: false,
            body: { requestId, password }
        });

        resetForm.hidden = true;
        loginLink.hidden = false;
        showMessage(resetMessage, result.message || "Password updated.");
    } catch (error) {
        showMessage(resetMessage, error.message, true);
    }
});
