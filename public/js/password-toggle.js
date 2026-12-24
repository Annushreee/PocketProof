// Adds a Show/Hide button to every password field.
document.querySelectorAll("input[type=password]").forEach((input) => {
    const wrapper = el("div", { class: "password" });
    const button = el("button", { type: "button", "aria-label": "Show password" }, "Show");

    input.replaceWith(wrapper);
    wrapper.append(input, button);

    button.addEventListener("click", () => {
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        button.textContent = show ? "Hide" : "Show";
        button.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
});
