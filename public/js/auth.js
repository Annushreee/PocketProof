const sections = {
    register: document.getElementById("register-section"),
    login: document.getElementById("login-section"),
    forgot: document.getElementById("forgot-section")
};
const message = document.getElementById("message");

function showSection(name) {
    for (const [key, section] of Object.entries(sections)) {
        section.hidden = key !== name;
    }

    showMessage(message, "");
}

document.querySelectorAll("[data-show]").forEach((button) => {
    button.addEventListener("click", () => {
        showSection(button.dataset.show);
        sections[button.dataset.show].querySelector("input").focus();
    });
});

// Runs a form's request with its button disabled and errors shown below it.
function handleForm(id, send) {
    const form = document.getElementById(id);
    const button = form.querySelector("[type=submit]");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        showMessage(message, "");
        button.disabled = true;

        try {
            await send(form);
        } catch (error) {
            showMessage(message, error.message, true);
        } finally {
            button.disabled = false;
        }
    });
}

handleForm("register-form", async (form) => {
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    if (password !== confirmPassword) {
        throw new Error("Passwords do not match.");
    }

    const result = await api("/api/register", {
        method: "POST",
        signIn: false,
        body: {
            username: form.username.value.trim(),
            email: form.email.value.trim(),
            password,
            confirmPassword
        }
    });

    window.location.href = result.redirect || "/home.html";
});

handleForm("login-form", async (form) => {
    const result = await api("/api/login", {
        method: "POST",
        signIn: false,
        body: { email: form.email.value.trim(), password: form.password.value }
    });

    window.location.href = result.redirect || "/home.html";
});

handleForm("forgot-form", async (form) => {
    const result = await api("/password/forgotpassword", {
        method: "POST",
        signIn: false,
        body: { email: form.email.value.trim() }
    });

    form.reset();
    showMessage(message, result.message || "Email sent. Check your inbox.");
});
