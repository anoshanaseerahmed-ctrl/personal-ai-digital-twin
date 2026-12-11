/* ==========================================================================
   Personal AI Digital Twin — Data Loader, UI Renderer & Grounded Chat Engine
   ========================================================================== */

(() => {
  "use strict";

  const PROFILE_DATA_URL = "./data/profile.json";

  const SUGGESTED_PROMPTS = [
    "Who is Anoosha?",
    "What are your tech and AI skills?",
    "Tell me about your arts and crafts.",
    "What is your teaching experience?",
    "Which languages do you speak?",
    "Tell me about your education and courses."
  ];

  const state = {
    profile: null,
    messages: [],
    isTyping: false,
    drawerOpen: false
  };

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */

  function isPlaceholder(value) {
    if (typeof value !== "string") return true;
    const trimmed = value.trim();
    return (
      trimmed.length === 0 ||
      /^write\s+/i.test(trimmed) ||
      /^placeholder/i.test(trimmed)
    );
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function formatDisplayName(name) {
    if (isPlaceholder(name)) return "Portfolio Owner";
    return name
      .trim()
      .split(/\s+/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }

  function getInitials(name) {
    if (isPlaceholder(name)) return "AI";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    return parts
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  }

  function formatTime() {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  /* ------------------------------------------------------------------------
     Data Loading
     ------------------------------------------------------------------------ */

  async function loadProfileData() {
    const banner = document.getElementById("data-status-banner");

    try {
      const response = await fetch(PROFILE_DATA_URL, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      state.profile = data;
      if (banner) banner.hidden = true;
      return data;
    } catch (error) {
      if (banner) {
        banner.hidden = false;
        banner.textContent =
          "Could not load data/profile.json. If you opened index.html directly via file://, please serve the folder over a local HTTP server (for example: python -m http.server).";
      }
      console.error("Failed to load profile.json:", error);
      return null;
    }
  }

  /* ------------------------------------------------------------------------
     DOM Renderers (Strictly Grounded in profile.json)
     ------------------------------------------------------------------------ */

  function renderHero(profile) {
    const info = profile.personal_info || {};
    const edu = profile.education_and_courses || {};
    const displayName = formatDisplayName(info.full_name);
    const location = [info.city, info.country].filter((v) => !isPlaceholder(v)).join(", ");

    const navBrand = document.getElementById("nav-brand-name");
    const heroName = document.getElementById("hero-name");
    const heroHeadline = document.getElementById("hero-headline");
    const heroSummary = document.getElementById("hero-summary");
    const heroMeta = document.getElementById("hero-meta");
    const twinInitials = document.getElementById("twin-initials");
    const twinCardName = document.getElementById("twin-card-name");
    const twinCardLocation = document.getElementById("twin-card-location");
    const footerName = document.getElementById("footer-name");
    const footerLocation = document.getElementById("footer-location");

    if (navBrand) navBrand.textContent = displayName;
    if (heroName) heroName.textContent = displayName;
    if (twinInitials) twinInitials.textContent = getInitials(info.full_name);
    if (twinCardName) twinCardName.textContent = `${displayName}'s AI Twin`;
    if (footerName) footerName.textContent = displayName;
    if (location) {
      if (twinCardLocation) twinCardLocation.textContent = location;
      if (footerLocation) footerLocation.textContent = location;
    }

    if (heroHeadline && !isPlaceholder(info.headline)) {
      heroHeadline.textContent = info.headline;
    }

    if (heroSummary) {
      const summaryParts = [];
      if (!isPlaceholder(edu.current_education)) {
        summaryParts.push(`${edu.current_education} student`);
      }
      if (location) {
        summaryParts.push(`based in ${location}`);
      }
      const languageCount = Array.isArray(info.languages) ? info.languages.length : 0;
      const summaryText = summaryParts.length
        ? `${summaryParts.join(" ")} combining AI & Vibe Engineering, teaching, and creative arts.${
            languageCount ? ` Fluent across ${info.languages.join(", ")}.` : ""
          }`
        : "Personal portfolio and AI digital twin powered by verified profile data.";
      heroSummary.textContent = summaryText;
    }

    if (heroMeta) {
      heroMeta.replaceChildren();
      const metaItems = [];
      if (location) metaItems.push({ label: "Location", value: location });
      if (Array.isArray(info.languages) && info.languages.length) {
        metaItems.push({ label: "Languages", value: info.languages.join(" / ") });
      }
      if (!isPlaceholder(edu.current_education)) {
        metaItems.push({ label: "Education", value: edu.current_education });
      }

      metaItems.forEach((item) => {
        const span = createEl("span", "hero-meta-item");
        const strong = createEl("strong", "", `${item.label}:`);
        span.append(strong, document.createTextNode(` ${item.value}`));
        heroMeta.appendChild(span);
      });
    }
  }

  function renderAbout(profile) {
    const info = profile.personal_info || {};
    const edu = profile.education_and_courses || {};
    const factsList = document.getElementById("about-facts-list");
    const languagesContainer = document.getElementById("about-languages");
    const eduContainer = document.getElementById("about-education-content");

    if (factsList) {
      factsList.replaceChildren();
      const rows = [
        { term: "Full Name", value: formatDisplayName(info.full_name) },
        { term: "Age", value: typeof info.age === "number" ? `${info.age} years` : null },
        {
          term: "Location",
          value: [info.city, info.country].filter((v) => !isPlaceholder(v)).join(", ") || null
        },
        { term: "Focus", value: !isPlaceholder(info.headline) ? info.headline : null }
      ];

      rows.forEach((row) => {
        if (!row.value) return;
        const wrapper = createEl("div", "info-row");
        const dt = createEl("dt", "", row.term);
        const dd = createEl("dd", "", row.value);
        wrapper.append(dt, dd);
        factsList.appendChild(wrapper);
      });
    }

    if (languagesContainer) {
      languagesContainer.replaceChildren();
      const languages = Array.isArray(info.languages) ? info.languages : [];
      languages.forEach((lang) => {
        languagesContainer.appendChild(createEl("span", "badge", lang));
      });
    }

    if (eduContainer) {
      eduContainer.replaceChildren();

      if (!isPlaceholder(edu.current_education)) {
        const currentCard = createEl("div", "edu-item");
        currentCard.appendChild(createEl("div", "edu-title", edu.current_education));
        const collegeText = !isPlaceholder(edu.college_name)
          ? edu.college_name
          : "College name not yet added to profile.json";
        currentCard.appendChild(createEl("p", "edu-meta", collegeText));
        eduContainer.appendChild(currentCard);
      }

      const courses = Array.isArray(edu.completed_courses) ? edu.completed_courses : [];
      courses.forEach((course) => {
        if (isPlaceholder(course.course_name)) return;
        const courseCard = createEl("div", "edu-item");
        courseCard.appendChild(
          createEl("div", "edu-title", `Course: ${course.course_name}`)
        );
        if (Array.isArray(course.key_skills) && course.key_skills.length) {
          const badgeWrap = createEl("div", "badge-group");
          course.key_skills.forEach((skill) => {
            badgeWrap.appendChild(createEl("span", "badge badge-indigo", skill));
          });
          courseCard.appendChild(badgeWrap);
        }
        eduContainer.appendChild(courseCard);
      });
    }
  }

  function renderSkills(profile) {
    const skillsGrid = document.getElementById("skills-grid");
    if (!skillsGrid) return;
    skillsGrid.replaceChildren();

    const skills = profile.skills || {};
    const categories = [
      {
        key: "tech_and_design",
        title: "Tech & Design",
        badgeClass: "badge",
        bulletClass: "skill-bullet",
        items: Array.isArray(skills.tech_and_design) ? skills.tech_and_design : []
      },
      {
        key: "arts_and_crafts",
        title: "Arts & Crafts",
        badgeClass: "badge badge-warm",
        bulletClass: "skill-bullet warm",
        items: Array.isArray(skills.arts_and_crafts) ? skills.arts_and_crafts : []
      },
      {
        key: "soft_skills",
        title: "Soft Skills",
        badgeClass: "badge badge-indigo",
        bulletClass: "skill-bullet indigo",
        items: Array.isArray(skills.soft_skills) ? skills.soft_skills : []
      }
    ];

    categories.forEach((cat) => {
      if (!cat.items.length) return;
      const card = createEl("article", "glass-card skill-category-card reveal");
      card.dataset.category = cat.key;

      const header = createEl("div", "skill-category-header");
      const title = createEl("h3", "card-title", cat.title);
      title.style.marginBottom = "0";
      const count = createEl("span", "skill-count", `${cat.items.length} skills`);
      header.append(title, count);

      const list = createEl("ul", "skill-list");
      cat.items.forEach((skillName) => {
        const li = createEl("li", "skill-item");
        const dot = createEl("span", cat.bulletClass);
        dot.setAttribute("aria-hidden", "true");
        const label = createEl("span", "", skillName);
        li.append(dot, label);
        list.appendChild(li);
      });

      card.append(header, list);
      skillsGrid.appendChild(card);
    });
  }

  function renderExperience(profile) {
    const container = document.getElementById("experience-list");
    if (!container) return;
    container.replaceChildren();

    const experiences = Array.isArray(profile.work_experience) ? profile.work_experience : [];
    experiences.forEach((exp) => {
      if (isPlaceholder(exp.role)) return;
      const card = createEl("article", "glass-card experience-card reveal");

      const top = createEl("div");
      top.appendChild(createEl("span", "badge", "Teaching & Mentoring"));
      top.appendChild(createEl("h3", "experience-role", exp.role));
      if (!isPlaceholder(exp.description)) {
        top.appendChild(createEl("p", "experience-desc", exp.description));
      }

      const footer = createEl("div");
      const askBtn = createEl("button", "btn btn-secondary btn-sm", "Ask Twin About This Role");
      askBtn.type = "button";
      askBtn.addEventListener("click", () => {
        openAssistantWithPrompt(`Tell me about Anoosha's experience as a ${exp.role}.`);
      });
      footer.appendChild(askBtn);

      card.append(top, footer);
      container.appendChild(card);
    });
  }

  function renderProjects(profile) {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;
    grid.replaceChildren();

    const edu = profile.education_and_courses || {};
    const courses = Array.isArray(edu.completed_courses) ? edu.completed_courses : [];
    const achievements = Array.isArray(profile.achievements_and_projects)
      ? profile.achievements_and_projects.filter((item) => !isPlaceholder(item))
      : [];

    // Verified completed course milestone
    courses.forEach((course) => {
      if (isPlaceholder(course.course_name)) return;
      const card = createEl("article", "glass-card feature-card reveal");
      const top = createEl("div", "feature-card-body");
      top.appendChild(createEl("span", "badge badge-indigo", "Completed Course"));
      top.appendChild(createEl("h3", "feature-title", course.course_name));
      top.appendChild(
        createEl(
          "p",
          "feature-desc",
          "Completed structured coursework building foundational skills in artificial intelligence and logical problem solving."
        )
      );

      if (Array.isArray(course.key_skills) && course.key_skills.length) {
        const badges = createEl("div", "badge-group");
        course.key_skills.forEach((skill) => {
          badges.appendChild(createEl("span", "badge", skill));
        });
        top.appendChild(badges);
      }

      const actions = createEl("div", "feature-card-footer");
      const btn = createEl("button", "btn btn-secondary btn-sm", "Ask Twin About Course");
      btn.type = "button";
      btn.addEventListener("click", () => {
        openAssistantWithPrompt(`What did Anoosha learn in ${course.course_name}?`);
      });
      actions.appendChild(btn);

      card.append(top, actions);
      grid.appendChild(card);
    });

    // Verified projects / achievements if provided in profile.json
    achievements.forEach((item) => {
      const card = createEl("article", "glass-card feature-card reveal");
      const title = typeof item === "string" ? item : item.title || "Project";
      const desc = typeof item === "object" && item.description
        ? item.description
        : "Documented achievement from profile.json.";

      const top = createEl("div", "feature-card-body");
      top.appendChild(createEl("span", "badge", "Project / Achievement"));
      top.appendChild(createEl("h3", "feature-title", title));
      top.appendChild(createEl("p", "feature-desc", desc));

      const actions = createEl("div", "feature-card-footer");
      const btn = createEl("button", "btn btn-secondary btn-sm", "Ask Twin About Project");
      btn.type = "button";
      btn.addEventListener("click", () => {
        openAssistantWithPrompt(`Tell me about Anoosha's project: ${title}.`);
      });
      actions.appendChild(btn);

      card.append(top, actions);
      grid.appendChild(card);
    });

    // If no custom projects are added yet, render an honest showcase card without inventing work
    if (!achievements.length) {
      const pendingCard = createEl("article", "glass-card feature-card reveal");
      const top = createEl("div", "feature-card-body");
      top.appendChild(createEl("span", "badge badge-warm", "Portfolio Ready"));
      top.appendChild(createEl("h3", "feature-title", "Projects & Certificates"));
      top.appendChild(
        createEl(
          "p",
          "feature-desc",
          "Additional projects, certificates, and creative works can be listed directly in data/profile.json under achievements_and_projects."
        )
      );

      const actions = createEl("div", "feature-card-footer");
      const btn = createEl("button", "btn btn-ghost btn-sm", "Explore Skills via AI Twin");
      btn.type = "button";
      btn.addEventListener("click", () => {
        openAssistantWithPrompt("What are Anoosha's tech, design, and craft skills?");
      });
      actions.appendChild(btn);

      pendingCard.append(top, actions);
      grid.appendChild(pendingCard);
    }
  }

  function buildVerifiedServices(profile) {
    // Use explicit services array if later added to profile.json
    if (Array.isArray(profile.services) && profile.services.length) {
      return profile.services;
    }

    // Otherwise derive transparently from verified work_experience & skills without inventing details
    const services = [];
    const experiences = Array.isArray(profile.work_experience) ? profile.work_experience : [];
    const skills = profile.skills || {};

    experiences.forEach((exp) => {
      if (isPlaceholder(exp.role)) return;
      services.push({
        category: "Education",
        badgeClass: "badge",
        title: exp.role,
        description: !isPlaceholder(exp.description)
          ? exp.description
          : `Assistance grounded in experience as ${exp.role}.`
      });
    });

    if (Array.isArray(skills.tech_and_design) && skills.tech_and_design.length) {
      services.push({
        category: "Digital & AI",
        badgeClass: "badge badge-indigo",
        title: "AI & Digital Design Support",
        description: `Backed by skills in ${skills.tech_and_design.join(", ")}.`
      });
    }

    if (Array.isArray(skills.arts_and_crafts) && skills.arts_and_crafts.length) {
      services.push({
        category: "Creative Arts",
        badgeClass: "badge badge-warm",
        title: "Mehndi & Embroidery Artistry",
        description: `Traditional and modern craft work covering ${skills.arts_and_crafts.join(" and ")}.`
      });
    }

    return services;
  }

  function renderServices(profile) {
    const grid = document.getElementById("services-grid");
    const topicSelect = document.getElementById("contact-topic");
    if (!grid) return;

    grid.replaceChildren();
    const services = buildVerifiedServices(profile);

    if (topicSelect) {
      topicSelect.replaceChildren();
      topicSelect.appendChild(createEl("option", "", "General Inquiry"));
    }

    services.forEach((service) => {
      const card = createEl("article", "glass-card feature-card reveal");
      const top = createEl("div", "feature-card-body");
      top.appendChild(createEl("span", service.badgeClass || "badge", service.category || "Service"));
      top.appendChild(createEl("h3", "feature-title", service.title));
      top.appendChild(createEl("p", "feature-desc", service.description));

      const actions = createEl("div", "feature-card-footer");
      const inquireBtn = createEl("button", "btn btn-secondary btn-sm", "Inquire");
      inquireBtn.type = "button";
      inquireBtn.addEventListener("click", () => {
        if (topicSelect) {
          topicSelect.value = service.title;
        }
        const contactSection = document.getElementById("contact");
        const messageField = document.getElementById("contact-message");
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: "smooth" });
        }
        if (messageField) {
          messageField.focus({ preventScroll: true });
        }
      });
      actions.appendChild(inquireBtn);

      card.append(top, actions);
      grid.appendChild(card);

      if (topicSelect) {
        const option = createEl("option", "", service.title);
        option.value = service.title;
        topicSelect.appendChild(option);
      }
    });
  }

  function renderContactInfo(profile) {
    const container = document.getElementById("contact-details");
    if (!container) return;
    container.replaceChildren();

    const info = profile.personal_info || {};
    const contact = profile.contact || {};
    const location = [info.city, info.country].filter((v) => !isPlaceholder(v)).join(", ");

    const list = createEl("dl", "info-list");

    if (location) {
      const row = createEl("div", "info-row");
      row.append(createEl("dt", "", "Location"), createEl("dd", "", location));
      list.appendChild(row);
    }

    if (Array.isArray(info.languages) && info.languages.length) {
      const row = createEl("div", "info-row");
      row.append(
        createEl("dt", "", "Languages"),
        createEl("dd", "", info.languages.join(", "))
      );
      list.appendChild(row);
    }

    if (!isPlaceholder(contact.email)) {
      const row = createEl("div", "info-row");
      const dd = createEl("dd");
      const link = createEl("a", "", contact.email);
      link.href = `mailto:${contact.email}`;
      dd.appendChild(link);
      row.append(createEl("dt", "", "Email"), dd);
      list.appendChild(row);
    }

    container.appendChild(list);

    if (isPlaceholder(contact.email)) {
      const note = createEl(
        "p",
        "contact-note",
        "Direct email and social links have not been added to data/profile.json yet. You can test the interactive contact form or ask the AI Digital Twin for verified details."
      );
      container.appendChild(note);
    }
  }

  /* ------------------------------------------------------------------------
     Navigation, Filters, Scroll Reveal & Contact Form
     ------------------------------------------------------------------------ */

  function initNavigation() {
    const navToggle = document.getElementById("nav-toggle");
    const primaryNav = document.getElementById("primary-nav");
    const navLinks = document.querySelectorAll(".nav-link");

    function closeMenu() {
      if (!navToggle || !primaryNav) return;
      primaryNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }

    if (navToggle && primaryNav) {
      navToggle.addEventListener("click", () => {
        const isOpen = primaryNav.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    const navAskTwin = document.getElementById("nav-ask-twin");
    if (navAskTwin) {
      navAskTwin.addEventListener("click", closeMenu);
    }

    const siteHeader = document.getElementById("site-header");
    document.addEventListener("click", (event) => {
      if (
        primaryNav &&
        primaryNav.classList.contains("open") &&
        siteHeader &&
        !siteHeader.contains(event.target)
      ) {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 960) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
        setDrawerOpen(false);
      }
    });
  }

  function initSkillFilters() {
    const filterBar = document.getElementById("skills-filter-bar");
    if (!filterBar) return;

    const buttons = filterBar.querySelectorAll(".filter-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.dataset.filter;
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });

        const cards = document.querySelectorAll(".skill-category-card");
        cards.forEach((card) => {
          const matches = selected === "all" || card.dataset.category === selected;
          card.hidden = !matches;
        });
      });
    });
  }

  function initScrollEffects() {
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));

      const sections = document.querySelectorAll("main section[id]");
      const navLinks = document.querySelectorAll(".nav-link");
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            navLinks.forEach((link) => {
              const target = link.getAttribute("href") === `#${id}`;
              link.classList.toggle("active", target);
            });
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((sec) => navObserver.observe(sec));
    } else {
      revealEls.forEach((el) => el.classList.add("visible"));
    }
  }

  function initContactForm() {
    const heroContactBtn = document.getElementById("hero-contact-btn");
    if (heroContactBtn) {
      heroContactBtn.addEventListener("click", (event) => {
        event.preventDefault();
        const contactSection = document.getElementById("contact");
        const nameInput = document.getElementById("contact-name");
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: "smooth" });
        }
        if (nameInput) {
          nameInput.focus({ preventScroll: true });
        }
      });
    }

    const form = document.getElementById("contact-form");
    const feedback = document.getElementById("contact-feedback");
    if (!form || !feedback) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      feedback.className = "form-feedback";
      feedback.replaceChildren();

      const nameField = document.getElementById("contact-name");
      const emailField = document.getElementById("contact-email");
      const topicField = document.getElementById("contact-topic");
      const messageField = document.getElementById("contact-message");

      const name = nameField.value.trim();
      const email = emailField.value.trim();
      const topic = topicField.value;
      const message = messageField.value.trim();

      if (!name) {
        feedback.textContent = "Please enter your name.";
        feedback.classList.add("error");
        nameField.focus();
        return;
      }

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        feedback.textContent = "Please enter a valid email address.";
        feedback.classList.add("error");
        emailField.focus();
        return;
      }

      if (!message) {
        feedback.textContent = "Please enter your message before sending.";
        feedback.classList.add("error");
        messageField.focus();
        return;
      }

      const formattedDraft = `Subject: [Portfolio Inquiry] ${topic} — ${name}\nFrom: ${name} (${email})\n\n${message}`;
      const profileEmail = state.profile?.contact?.email;

      if (profileEmail && !isPlaceholder(profileEmail)) {
        const subject = encodeURIComponent(`[Portfolio Inquiry] ${topic} — ${name}`);
        const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
        window.location.href = `mailto:${profileEmail}?subject=${subject}&body=${body}`;
      }

      const statusText = createEl(
        "span",
        "",
        profileEmail && !isPlaceholder(profileEmail)
          ? `Thank you, ${name}! Opening your email app for "${topic}".`
          : `Thank you, ${name}! Your "${topic}" inquiry is ready — copy it below or add a recipient email in data/profile.json.`
      );

      const actionRow = createEl("div", "contact-feedback-actions");
      const copyBtn = createEl("button", "btn btn-secondary btn-sm", "Copy Prepared Message");
      copyBtn.type = "button";
      copyBtn.addEventListener("click", async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(formattedDraft);
          }
          copyBtn.textContent = "Copied!";
        } catch (err) {
          copyBtn.textContent = "Copy unavailable";
        }
      });
      actionRow.appendChild(copyBtn);

      feedback.classList.add("success");
      feedback.append(statusText, actionRow);
      form.reset();
    });
  }

  /* ------------------------------------------------------------------------
     Client-Side Grounded AI Digital Twin Engine
     ------------------------------------------------------------------------ */

  function generateTwinResponse(rawQuery) {
    const profile = state.profile;
    if (!profile) {
      return "I couldn't access data/profile.json right now. Please make sure the site is served via a local HTTP server.";
    }

    const q = rawQuery.toLowerCase().trim();
    const info = profile.personal_info || {};
    const edu = profile.education_and_courses || {};
    const skills = profile.skills || {};
    const exp = Array.isArray(profile.work_experience) ? profile.work_experience : [];
    const name = formatDisplayName(info.full_name);
    const location = [info.city, info.country].filter((v) => !isPlaceholder(v)).join(", ");

    // Greetings
    if (/^(hi|hello|hey|salam|assalam|aoa)\b/.test(q)) {
      return `Hello! I'm ${name}'s AI Digital Twin. You can ask me about her background, education, AI & design skills, arts & crafts, spoken languages, or teaching experience.`;
    }

    // College specifically
    if (/\b(college|university|school|institute)\b/.test(q)) {
      if (!isPlaceholder(edu.college_name)) {
        return `${name} is currently in ${edu.current_education} at ${edu.college_name}.`;
      }
      return `${name} is currently studying in ${edu.current_education || "1st Year (Intermediate)"}, though her specific college name has not been added to profile.json yet.`;
    }

    // Contact / Email / Phone / Socials
    if (/\b(contact|email|phone|number|whatsapp|instagram|github|linkedin|social|reach|hire)\b/.test(q)) {
      const contactEmail = profile.contact?.email;
      if (contactEmail && !isPlaceholder(contactEmail)) {
        return `You can reach ${name} at ${contactEmail} or via the Contact form on this page.`;
      }
      return `Direct email, phone, and social links are not listed in profile.json yet. She is based in ${location || "Karachi, Pakistan"} and you can use the Contact section on this page to draft a message.`;
    }

    // Languages
    if (/\b(language|languages|speak|urdu|sindhi|english)\b/.test(q)) {
      const langs = Array.isArray(info.languages) ? info.languages.join(", ") : "";
      return langs
        ? `${name} speaks ${langs}.`
        : "Language information has not been listed in profile.json yet.";
    }

    // Age / Birthday
    if (/\b(age|old|young|born|birthday)\b/.test(q)) {
      return typeof info.age === "number"
        ? `${name} is ${info.age} years old.`
        : "Her age is not specified in profile.json.";
    }

    // Location
    if (/\b(where|city|country|karachi|pakistan|location|from|live)\b/.test(q)) {
      return location
        ? `${name} is based in ${location}.`
        : "Location details are not listed in profile.json.";
    }

    // Education & Courses
    if (/\b(education|study|studying|student|intermediate|course|courses|lab|certificate|learn)\b/.test(q)) {
      const courses = Array.isArray(edu.completed_courses) ? edu.completed_courses : [];
      const courseSummary = courses
        .filter((c) => !isPlaceholder(c.course_name))
        .map(
          (c) =>
            `${c.course_name}${
              Array.isArray(c.key_skills) && c.key_skills.length
                ? ` (focusing on ${c.key_skills.join(" and ")})`
                : ""
            }`
        )
        .join("; ");

      return `She is currently a ${edu.current_education || "1st Year (Intermediate)"} student.${
        courseSummary ? ` She has also completed: ${courseSummary}.` : ""
      }`;
    }

    // Tech & Design Skills
    if (/\b(tech|ai|vibe|agent|canva|scratch|coding|programming|design|engineer)\b/.test(q)) {
      const tech = Array.isArray(skills.tech_and_design) ? skills.tech_and_design : [];
      return tech.length
        ? `In tech and design, ${name}'s skills include: ${tech.join(", ")}.`
        : "Tech and design skills have not been added yet.";
    }

    // Arts & Crafts
    if (/\b(art|arts|craft|crafts|mehndi|henna|embroidery|stitch|stitching|creative)\b/.test(q)) {
      const arts = Array.isArray(skills.arts_and_crafts) ? skills.arts_and_crafts : [];
      return arts.length
        ? `Her arts and crafts skills include ${arts.join(" and ")}.`
        : "Arts and crafts skills have not been listed yet.";
    }

    // Soft Skills
    if (/\b(soft|communication|mentor|mentoring|fast learner|creativity|strength)\b/.test(q)) {
      const soft = Array.isArray(skills.soft_skills) ? skills.soft_skills : [];
      return soft.length
        ? `Her key soft skills are: ${soft.join(", ")}.`
        : "Soft skills are not listed yet.";
    }

    // All Skills
    if (/\b(skill|skills|can you do|good at|expertise|abilities)\b/.test(q)) {
      const tech = (skills.tech_and_design || []).join(", ");
      const arts = (skills.arts_and_crafts || []).join(", ");
      const soft = (skills.soft_skills || []).join(", ");
      return `${name}'s skills span three areas — Tech & Design: ${tech}. Arts & Crafts: ${arts}. Soft Skills: ${soft}.`;
    }

    // Teaching / Experience
    if (/\b(experience|work|job|teach|teaching|tutor|tuition|madrasa|quran|islamic|educator)\b/.test(q)) {
      if (!exp.length) return "Work experience has not been added to profile.json yet.";
      const details = exp.map((item) => `${item.role} (${item.description})`).join(" ");
      return `She has teaching experience in two roles: ${details}`;
    }

    // Projects / Achievements
    if (/\b(project|projects|achievement|achievements|portfolio|work sample)\b/.test(q)) {
      const realProjects = Array.isArray(profile.achievements_and_projects)
        ? profile.achievements_and_projects.filter((p) => !isPlaceholder(p))
        : [];
      const courseNames = (edu.completed_courses || [])
        .filter((c) => !isPlaceholder(c.course_name))
        .map((c) => c.course_name);

      if (realProjects.length) {
        return `Verified projects and achievements: ${realProjects.join("; ")}.`;
      }
      return `Her documented learning milestone is ${
        courseNames.length ? courseNames.join(", ") : "Code AI Fun Lab"
      }. Custom project entries have not been added to profile.json yet.`;
    }

    // Services
    if (/\b(service|services|offer|help)\b/.test(q)) {
      return `Based on her verified background, ${name} can help with Home Tuition (academic subjects & homework), Madrasa Teaching (Islamic studies & Quran), AI & Digital Design (Vibe Engineering, AI Agents, Canva, Scratch), and Creative Arts (Mehndi & Embroidery).`;
    }

    // General About / Who is Anoosha
    if (/\b(who|about|anoosha|naseer|intro|introduce|summary|headline|yourself|bio)\b/.test(q)) {
      return `${name} is a ${info.age}-year-old ${info.headline} from ${location}. She speaks ${(
        info.languages || []
      ).join(", ")}, teaches as a Home Tutor and Madrasa Teacher, and builds with AI tools while practicing Mehndi and Embroidery.`;
    }

    // Truthfulness Fallback
    return `I only answer using verified information from ${name}'s profile.json, and that specific detail isn't listed there. Try asking about her education, Code AI Fun Lab course, tech & AI skills, Mehndi & embroidery, teaching experience, or languages!`;
  }

  function renderAllChatFeeds() {
    const feedIds = ["inline-chat-messages", "drawer-chat-messages"];
    feedIds.forEach((id) => {
      const feed = document.getElementById(id);
      if (!feed) return;
      feed.replaceChildren();

      state.messages.forEach((msg) => {
        const bubble = createEl("div", `chat-msg ${msg.sender}`);
        bubble.appendChild(document.createTextNode(msg.text));
        if (msg.time) {
          bubble.appendChild(createEl("span", "chat-msg-meta", msg.time));
        }
        feed.appendChild(bubble);
      });

      if (state.isTyping) {
        const typingBubble = createEl("div", "chat-msg bot");
        const dots = createEl("span", "typing-dots");
        dots.setAttribute("aria-label", "AI Twin is typing");
        dots.append(createEl("span"), createEl("span"), createEl("span"));
        typingBubble.appendChild(dots);
        feed.appendChild(typingBubble);
      }

      feed.scrollTop = feed.scrollHeight;
    });
  }

  function pushMessage(sender, text) {
    state.messages.push({ sender, text, time: formatTime() });
    renderAllChatFeeds();
  }

  function submitUserPrompt(promptText) {
    const cleanText = promptText.trim();
    if (!cleanText || state.isTyping) return;

    pushMessage("user", cleanText);
    state.isTyping = true;
    renderAllChatFeeds();

    window.setTimeout(() => {
      const reply = generateTwinResponse(cleanText);
      state.isTyping = false;
      pushMessage("bot", reply);
    }, 360);
  }

  function resetChatConversation() {
    const displayName = formatDisplayName(state.profile?.personal_info?.full_name || "Anoosha naseer");
    state.messages = [
      {
        sender: "bot",
        text: `Hi! I'm ${displayName}'s AI Digital Twin. Ask me anything about her skills, teaching experience, education, languages, or crafts.`,
        time: formatTime()
      }
    ];
    state.isTyping = false;
    renderAllChatFeeds();
  }

  function setDrawerOpen(open) {
    const drawer = document.getElementById("chat-drawer");
    const fab = document.getElementById("chat-fab");
    if (!drawer || !fab) return;

    state.drawerOpen = open;
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    fab.setAttribute("aria-expanded", String(open));

    if (open) {
      const input = document.getElementById("drawer-chat-input");
      if (input) input.focus();
    }
  }

  function openAssistantWithPrompt(promptText) {
    setDrawerOpen(true);
    if (promptText) {
      submitUserPrompt(promptText);
    }
  }

  function renderPromptSuggestionChips() {
    const containers = ["inline-prompt-suggestions", "drawer-prompt-suggestions"];
    containers.forEach((id) => {
      const container = document.getElementById(id);
      if (!container) return;
      container.replaceChildren();

      SUGGESTED_PROMPTS.forEach((prompt) => {
        const chip = createEl("button", "chip-btn", prompt);
        chip.type = "button";
        chip.addEventListener("click", () => submitUserPrompt(prompt));
        container.appendChild(chip);
      });
    });
  }

  function initChatAssistant() {
    renderPromptSuggestionChips();
    resetChatConversation();

    // Form bindings for both inline section and floating drawer
    const formPairs = [
      { formId: "inline-chat-form", inputId: "inline-chat-input" },
      { formId: "drawer-chat-form", inputId: "drawer-chat-input" }
    ];

    formPairs.forEach(({ formId, inputId }) => {
      const form = document.getElementById(formId);
      const input = document.getElementById(inputId);
      if (!form || !input) return;

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const text = input.value;
        if (!text.trim()) return;
        input.value = "";
        submitUserPrompt(text);
      });
    });

    // Clear buttons
    ["inline-clear-chat", "drawer-clear-chat"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", resetChatConversation);
    });

    // Drawer open / close triggers
    const fab = document.getElementById("chat-fab");
    const closeBtn = document.getElementById("drawer-close-btn");
    if (fab) {
      fab.addEventListener("click", () => setDrawerOpen(!state.drawerOpen));
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", () => setDrawerOpen(false));
    }

    // Contextual "Ask AI Twin" buttons across the page
    const triggerButtons = [
      { id: "nav-ask-twin", prompt: null },
      { id: "hero-chat-btn", prompt: null },
      { id: "hero-open-drawer-btn", prompt: null },
      { id: "about-ask-twin-btn", prompt: "Tell me about Anoosha's education and languages." },
      { id: "contact-ask-twin-btn", prompt: "How can I contact Anoosha and what services does she offer?" }
    ];

    triggerButtons.forEach(({ id, prompt }) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => openAssistantWithPrompt(prompt));
      }
    });

    // Hero preview prompt chips
    document.querySelectorAll("#hero-prompt-chips .chip-btn").forEach((chip) => {
      chip.addEventListener("click", () => {
        openAssistantWithPrompt(chip.dataset.prompt || "");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Application Bootstrap
     ------------------------------------------------------------------------ */

  async function init() {
    initNavigation();
    initSkillFilters();
    initContactForm();

    const profile = await loadProfileData();
    if (profile) {
      renderHero(profile);
      renderAbout(profile);
      renderSkills(profile);
      renderExperience(profile);
      renderProjects(profile);
      renderServices(profile);
      renderContactInfo(profile);
    }

    initChatAssistant();
    initScrollEffects();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
