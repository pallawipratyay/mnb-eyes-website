const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");
const navLinks = navMenu.querySelectorAll("a");

function setMenu(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    navMenu.classList.toggle("active", open);
    document.body.classList.toggle("menu-open", open);
}

menuToggle.addEventListener("click", function () {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});

navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        setMenu(false);
    });
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuToggle.focus();
    }
});

document.addEventListener("click", function (event) {
    if (menuToggle.getAttribute("aria-expanded") === "true" &&
        !navMenu.contains(event.target) &&
        !menuToggle.contains(event.target)) {
        setMenu(false);
    }
});

const sections = document.querySelectorAll("main section[id]");
const sectionObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            navLinks.forEach(function (link) {
                link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
            });
        });
    }, { rootMargin: "-35% 0px -55% 0px" })
    : null;

sections.forEach(function (section) {
    if (sectionObserver) sectionObserver.observe(section);
});

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
} else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
}

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

function setFieldError(field, message) {
    const error = document.getElementById(field.id + "Error");
    field.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message;
}

function validateField(field) {
    const value = field.value.trim();
    if (field.required && !value) {
        setFieldError(field, "This field is required.");
        return false;
    }
    if (field.type === "email" && value) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
            setFieldError(field, "Enter a valid email address.");
            return false;
        }
    }
    setFieldError(field, "");
    return true;
}

["fullName", "email", "subject", "message"].forEach(function (id) {
    const field = document.getElementById(id);
    field.addEventListener("blur", function () { validateField(field); });
    field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") validateField(field);
    });
});

contactForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const fields = [
        document.getElementById("fullName"),
        document.getElementById("email"),
        document.getElementById("subject"),
        document.getElementById("message")
    ];
    let valid = true;
    fields.forEach(function (field) {
        if (!validateField(field)) valid = false;
    });

    formStatus.classList.add("visible");
    formStatus.classList.toggle("error", !valid);

    if (!valid) {
        formStatus.textContent = "Please correct the highlighted fields. No message was sent.";
        fields.find(function (field) { return field.getAttribute("aria-invalid") === "true"; }).focus();
        return;
    }

    formStatus.textContent = "The form is valid, but it is not connected to a backend. No message was sent, and your data remains in the fields.";
});
