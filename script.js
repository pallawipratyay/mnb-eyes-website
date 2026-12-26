/* Edit only with owner-verified details. Leave formEndpoint empty until a real,
   secure submission service is configured; no values are sent by default. */
window.MNB_EYES_CONFIG = {
    contact: {
        email: "",
        phone: "",
        address: ""
    },
    social: {
        linkedin: "",
        facebook: "",
        instagram: ""
    },
    formEndpoint: ""
};

(function () {
    "use strict";

    const config = window.MNB_EYES_CONFIG || {};
    const contact = config.contact || {};
    const social = config.social || {};
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");
    const navLinks = navMenu ? navMenu.querySelectorAll("a") : [];

    function setMenu(open) {
        if (!menuToggle || !navMenu) return;
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
        navMenu.classList.toggle("active", open);
        document.body.classList.toggle("menu-open", open);
    }

    if (menuToggle && navMenu) {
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
                !navMenu.contains(event.target) && !menuToggle.contains(event.target)) {
                setMenu(false);
            }
        });
        window.addEventListener("resize", function () {
            if (window.innerWidth > 800) setMenu(false);
        });
    }

    const sections = document.querySelectorAll("main section[id]");
    if ("IntersectionObserver" in window && navLinks.length) {
        const sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                navLinks.forEach(function (link) {
                    const active = link.getAttribute("href") === "#" + entry.target.id;
                    link.classList.toggle("active", active);
                    if (active) link.setAttribute("aria-current", "location");
                    else link.removeAttribute("aria-current");
                });
            });
        }, { rootMargin: "-35% 0px -55% 0px" });
        sections.forEach(function (section) { sectionObserver.observe(section); });
    }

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

    const backToTop = document.getElementById("backToTop");
    if (backToTop) {
        const updateBackToTop = function () {
            backToTop.hidden = window.scrollY < 420;
        };
        window.addEventListener("scroll", updateBackToTop, { passive: true });
        updateBackToTop();
    }

    const year = document.getElementById("currentYear");
    if (year) year.textContent = String(new Date().getFullYear());

    function displayConfiguredValue(elementId, label, value, kind) {
        const element = document.getElementById(elementId);
        if (!element) return;
        element.replaceChildren(document.createTextNode(label + " "));
        if (typeof value === "string" && value.trim()) {
            const anchor = document.createElement("a");
            if (kind === "email") {
                anchor.href = "mailto:" + value.trim();
                anchor.textContent = value.trim();
            } else if (kind === "phone") {
                anchor.href = "tel:" + value.trim().replace(/[^\d+]/g, "");
                anchor.textContent = value.trim();
            } else {
                anchor.textContent = value.trim();
            }
            element.appendChild(anchor);
        } else {
            const placeholder = document.createElement("span");
            placeholder.className = "config-placeholder";
            placeholder.textContent = "[TODO: configure verified business " + kind + "]";
            element.appendChild(placeholder);
        }
    }

    displayConfiguredValue("footerEmail", "Email", contact.email, "email");
    displayConfiguredValue("footerPhone", "Phone", contact.phone, "phone");
    displayConfiguredValue("footerAddress", "Address", contact.address, "address");

    const socialContainer = document.getElementById("socialLinks");
    if (socialContainer) {
        socialContainer.replaceChildren();
        const socialLabels = {
            linkedin: { name: "LinkedIn", mark: "in" },
            facebook: { name: "Facebook", mark: "f" },
            instagram: { name: "Instagram", mark: "ig" }
        };
        let configuredSocialCount = 0;
        Object.keys(socialLabels).forEach(function (key) {
            const value = social[key];
            if (typeof value !== "string" || !value.trim()) return;
            try {
                const url = new URL(value.trim());
                if (url.protocol !== "https:") return;
                const link = document.createElement("a");
                link.href = url.href;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = socialLabels[key].mark;
                link.setAttribute("aria-label", socialLabels[key].name + " (opens in a new tab)");
                socialContainer.appendChild(link);
                configuredSocialCount += 1;
            } catch (error) {
                return;
            }
        });
        if (!configuredSocialCount) {
            const placeholder = document.createElement("span");
            placeholder.className = "config-placeholder";
            placeholder.textContent = "[TODO: configure verified social profile URLs]";
            socialContainer.appendChild(placeholder);
        }
    }

    const contactForm = document.getElementById("contactForm");
    const formStatus = document.getElementById("formStatus");
    const errorSummary = document.getElementById("errorSummary");
    if (!contactForm || !formStatus) return;

    const fieldIds = ["fullName", "email", "phone", "company", "subject", "message"];
    const fields = fieldIds.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    const requiredIds = ["fullName", "email", "subject", "message"];

    function setFieldError(field, message) {
        const error = document.getElementById(field.id + "Error");
        field.setAttribute("aria-invalid", message ? "true" : "false");
        if (error) error.textContent = message;
    }

    function validateField(field) {
        const value = field.value.trim();
        if (requiredIds.indexOf(field.id) !== -1 && !value) {
            setFieldError(field, "This field is required.");
            return false;
        }
        if (field.id === "email" && value) {
            const emailPattern = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;
            if (!emailPattern.test(value) || value.split("@")[1].split(".").some(function (part) { return !part; })) {
                setFieldError(field, "Enter a valid email address.");
                return false;
            }
        }
        if (field.id === "phone" && value) {
            const phonePattern = /^[+\d().\s-]+$/;
            const digitCount = value.replace(/\D/g, "").length;
            if (!phonePattern.test(value) || digitCount < 7 || digitCount > 15) {
                setFieldError(field, "Enter a valid phone number with 7–15 digits, or leave it blank.");
                return false;
            }
        }
        setFieldError(field, "");
        return true;
    }

    function clearFormMessages() {
        formStatus.textContent = "";
        formStatus.classList.remove("visible", "error");
        if (errorSummary) {
            errorSummary.hidden = true;
            errorSummary.replaceChildren();
        }
    }

    fields.forEach(function (field) {
        field.addEventListener("blur", function () { validateField(field); });
        field.addEventListener("input", function () {
            if (field.getAttribute("aria-invalid") === "true") validateField(field);
            if (errorSummary && !errorSummary.hidden) {
                errorSummary.hidden = true;
                errorSummary.replaceChildren();
            }
            formStatus.classList.remove("visible");
        });
    });

    function showValidationSummary(invalidFields) {
        if (!errorSummary) return;
        const paragraph = document.createElement("p");
        paragraph.textContent = "Please check the highlighted fields. No message was sent.";
        const list = document.createElement("ul");
        invalidFields.forEach(function (field) {
            const item = document.createElement("li");
            const link = document.createElement("a");
            link.href = "#" + field.id;
            link.textContent = field.labels && field.labels.length ? field.labels[0].textContent.replace("*", "").trim() : field.name;
            link.addEventListener("click", function (event) {
                event.preventDefault();
                field.focus();
            });
            item.appendChild(link);
            list.appendChild(item);
        });
        errorSummary.replaceChildren(paragraph, list);
        errorSummary.hidden = false;
        errorSummary.focus();
        formStatus.classList.remove("visible");
    }

    function endpointUrl() {
        if (typeof config.formEndpoint !== "string" || !config.formEndpoint.trim()) return null;
        try {
            const url = new URL(config.formEndpoint.trim(), window.location.href);
            if (url.protocol !== "https:" || window.location.protocol !== "https:") return null;
            return url;
        } catch (error) {
            return null;
        }
    }

    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        clearFormMessages();
        const invalidFields = fields.filter(function (field) { return !validateField(field); });
        if (invalidFields.length) {
            showValidationSummary(invalidFields);
            return;
        }

        const endpoint = endpointUrl();
        if (!endpoint) {
            formStatus.textContent = "The form is valid, but no secure submission endpoint is configured. No message was sent; your entries remain in the form.";
            formStatus.classList.add("visible");
            return;
        }

        const submitButton = contactForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        formStatus.textContent = "Sending your inquiry…";
        formStatus.classList.add("visible");
        try {
            const response = await fetch(endpoint.href, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(new FormData(contactForm).entries())),
                credentials: "omit",
                redirect: "error"
            });
            if (!response.ok) throw new Error("The submission service returned an error.");
            formStatus.textContent = "Your inquiry was sent successfully.";
            formStatus.classList.remove("error");
            contactForm.reset();
            fields.forEach(function (field) { setFieldError(field, ""); });
        } catch (error) {
            formStatus.textContent = "We could not send your inquiry. No confirmation was received; your entries remain in the form. Please try again later.";
            formStatus.classList.add("error");
        } finally {
            submitButton.disabled = false;
        }
    });
}());
