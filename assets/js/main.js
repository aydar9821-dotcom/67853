(() => {
  const WHATSAPP_PHONE = "77077807804";
  const LANGUAGE_KEY = "eurasia_language";
  const CONSENT_KEY = "eurasia_line_analytics_consent_v5";
  const FIRST_ATTRIBUTION_KEY = "eurasia_line_first_attribution_v2";
  const CURRENT_ATTRIBUTION_KEY = "eurasia_line_current_attribution_v2";
  const isEnglish = document.documentElement.lang === "en";
  const isChinese = document.documentElement.lang.startsWith("zh");

  const copy = isChinese
    ? {
        formKind: "网站咨询",
        investorKind: "项目合作咨询",
        greeting: "您好！",
        page: "页面",
        language: "语言",
        sending: "正在发送…",
        success: "申请已发送。我们会尽快与您联系。",
        error: "暂时无法发送。请通过 WhatsApp 与我们联系。",
        consent: "我同意处理个人数据并就此申请与我联系。",
        consentLabel: "分析设置",
        consentTitle: "网站分析",
        consentText: "分析工具帮助我们了解哪些页面带来有效咨询。只有在您允许后才会加载。",
        learnMore: "了解更多",
        necessary: "仅必要",
        allow: "允许分析",
      }
    : isEnglish
    ? {
        formKind: "Website enquiry",
        investorKind: "Project partnership enquiry",
        greeting: "Hello!",
        page: "Page",
        language: "Language",
        sending: "Sending…",
        success: "Your enquiry has been sent. We will contact you shortly.",
        error: "The form is temporarily unavailable. Please contact us via WhatsApp.",
        consent: "I consent to personal data processing and contact regarding this enquiry.",
        consentLabel: "Analytics preferences",
        consentTitle: "Website analytics",
        consentText: "Analytics help us understand which pages generate relevant enquiries. They will load only with your permission.",
        learnMore: "Learn more",
        necessary: "Necessary only",
        allow: "Allow analytics",
      }
    : {
        formKind: "Заявка с сайта",
        investorKind: "Партнёрство по проекту",
        greeting: "Здравствуйте!",
        page: "Страница",
        language: "Язык",
        sending: "Отправляем заявку…",
        success: "Заявка отправлена. Мы свяжемся с вами в ближайшее время.",
        error: "Сейчас форма недоступна. Напишите нам в WhatsApp.",
        consent: "Согласен на обработку персональных данных и связь по заявке.",
        consentLabel: "Настройки аналитики",
        consentTitle: "Аналитика сайта",
        consentText: "Счётчики помогают понять, какие страницы приводят целевые обращения. Они включатся только с вашего разрешения.",
        learnMore: "Подробнее",
        necessary: "Только необходимые",
        allow: "Разрешить аналитику",
      };

  const labels = isChinese
    ? {
        name: "姓名",
        phone: "电话 / WhatsApp",
        company: "公司",
        request: "方向",
        service: "方向",
        city: "城市 / 项目地点",
        deadline: "期望时间",
        source: "技术任务、采购或项目链接",
        message: "备注",
        email: "电子邮箱",
        investorType: "投资者类型",
        amount: "参与金额",
        direction: "关注方向",
        term: "期望期限",
        contactMethod: "方便联系方式",
        comment: "备注",
        consent: "个人数据处理同意",
        model: "偏好模式",
      }
    : isEnglish
    ? {
        name: "Name",
        phone: "Phone / WhatsApp",
        company: "Company",
        request: "Project type",
        service: "Project type",
        city: "City / project location",
        deadline: "Target timeline",
        source: "Link to specification, tender or project files",
        message: "Project details",
        email: "Email",
        investorType: "Investor type",
        amount: "Participation amount",
        direction: "Area of interest",
        term: "Preferred term",
        contactMethod: "Preferred contact method",
        comment: "Comment",
        consent: "Personal data consent",
        model: "Preferred structure",
      }
    : {
        name: "Имя",
        phone: "Телефон / WhatsApp",
        company: "Компания",
        request: "Направление",
        service: "Направление",
        city: "Город / объект",
        deadline: "Желаемый срок",
        source: "Ссылка на ТЗ, закупку или проект",
        message: "Комментарий",
        email: "Электронная почта",
        investorType: "Тип инвестора",
        amount: "Объём участия",
        direction: "Интересующее направление",
        term: "Предпочтительный срок",
        contactMethod: "Удобный способ связи",
        comment: "Комментарий",
        consent: "Согласие на обработку персональных данных",
        model: "Предпочтительная модель",
      };

  const safeStorage = {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch (_error) {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (_error) {
        // The site remains functional when storage is unavailable.
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch (_error) {
        // The site remains functional when storage is unavailable.
      }
    },
  };

  const menuButton = document.querySelector("[data-menu-toggle]");
  const navigation = document.querySelector("[data-site-nav]");

  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
  };

  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const nextOpen = !navigation.classList.contains("is-open");
      navigation.classList.toggle("is-open", nextOpen);
      menuButton.setAttribute("aria-expanded", String(nextOpen));
      document.body.classList.toggle("menu-open", nextOpen);
    });

    navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1400) closeMenu();
    });
  }

  document.querySelectorAll("[data-current-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  document.querySelectorAll("[data-language-choice]").forEach((link) => {
    link.addEventListener("click", () => {
      const language = link.dataset.languageChoice;
      if (language === "ru" || language === "en" || language === "zh") safeStorage.set(LANGUAGE_KEY, language);
    });
  });

  const captureAttribution = () => {
    const params = new URLSearchParams(window.location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
    const current = {};
    keys.forEach((key) => {
      const value = params.get(key);
      if (value) current[key] = value;
    });
    if (document.referrer) current.referrer = document.referrer;
    current.landing_page = window.location.href;
    current.captured_at = new Date().toISOString();
    if (!safeStorage.get(FIRST_ATTRIBUTION_KEY)) safeStorage.set(FIRST_ATTRIBUTION_KEY, JSON.stringify(current));
    safeStorage.set(CURRENT_ATTRIBUTION_KEY, JSON.stringify(current));
  };

  const readAttribution = (key) => {
    try {
      return JSON.parse(safeStorage.get(key) || "{}");
    } catch (_error) {
      return {};
    }
  };

  captureAttribution();

  const analyticsLanguage = isChinese ? "zh" : isEnglish ? "en" : "ru";
  const trackInteraction = (eventName, details = {}) => {
    if (window.__eurasiaAnalyticsLoaded && window.dataLayer) {
      window.dataLayer.push({ event: eventName, language: analyticsLanguage, ...details });
    }
  };

  document.querySelectorAll("[data-lead-form]").forEach((form, formIndex) => {
    form.method = "post";
    form.action = "/send-form.php";

    if (!form.querySelector('[name="website"]')) {
      const honeypot = document.createElement("input");
      honeypot.type = "text";
      honeypot.name = "website";
      honeypot.tabIndex = -1;
      honeypot.autocomplete = "off";
      honeypot.className = "honeypot-input";
      honeypot.setAttribute("aria-hidden", "true");
      form.appendChild(honeypot);
    }

    if (!form.querySelector('[name="consent"]')) {
      const submit = form.querySelector('button[type="submit"]');
      const wrapper = document.createElement("label");
      wrapper.className = "consent-field consent-field--injected";
      wrapper.innerHTML = `<input name="consent" type="checkbox" value="yes" required> <span>${copy.consent}</span>`;
      if (submit) submit.parentElement.insertBefore(wrapper, submit);
    }

    let started = false;
    form.addEventListener("focusin", () => {
      if (started) return;
      started = true;
      trackInteraction(form.dataset.formKind === "investor" ? "investor_form_start" : "form_start", {
        form_id: form.dataset.formSource || form.dataset.formKind || `form-${formIndex + 1}`,
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const status = form.querySelector("[data-form-status], .form-status");
      const submit = form.querySelector('button[type="submit"]');
      const formData = new FormData(form);
      if (formData.get("website")) return;

      const firstAttribution = readAttribution(FIRST_ATTRIBUTION_KEY);
      const currentAttribution = readAttribution(CURRENT_ATTRIBUTION_KEY);
      formData.set("form_kind", form.dataset.formKind === "investor" ? "investor" : "lead");
      formData.set("source_page", form.dataset.formSource || window.location.pathname);
      formData.set("source_url", window.location.href);
      formData.set("language", analyticsLanguage);
      formData.set("first_touch", JSON.stringify(firstAttribution));
      formData.set("current_touch", JSON.stringify(currentAttribution));

      if (status) status.textContent = copy.sending;
      if (submit) submit.disabled = true;

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" },
          credentials: "same-origin",
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.ok) throw new Error(result.message || "delivery_failed");

        if (status) status.textContent = `${copy.success} № ${result.lead_id}`;
        form.reset();
        trackInteraction(form.dataset.formKind === "investor" ? "investor_lead" : "generate_lead", {
          form_id: form.dataset.formSource || form.dataset.formKind || `form-${formIndex + 1}`,
        });
      } catch (_error) {
        if (status) {
          status.innerHTML = `${copy.error} <a href="https://wa.me/${WHATSAPP_PHONE}" target="_blank" rel="noopener">WhatsApp</a>`;
        }
        trackInteraction("form_error", {
          form_id: form.dataset.formSource || form.dataset.formKind || `form-${formIndex + 1}`,
        });
      } finally {
        if (submit) submit.disabled = false;
      }
    });
  });

  const loadAnalytics = () => {
    if (window.__eurasiaAnalyticsLoaded) return;
    window.__eurasiaAnalyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });

    const gtm = document.createElement("script");
    gtm.async = true;
    gtm.src = "https://www.googletagmanager.com/gtm.js?id=GTM-K7PD4Z38";
    document.head.appendChild(gtm);
  };

  document.querySelectorAll('a[href^="tel:"]').forEach((link) => link.addEventListener("click", () => trackInteraction("phone_click")));
  document.querySelectorAll('a[href*="wa.me"]').forEach((link) => link.addEventListener("click", () => trackInteraction("whatsapp_click")));
  document.querySelectorAll('a[href$=".pdf"]').forEach((link) => link.addEventListener("click", () => trackInteraction("document_open", { document_url: link.getAttribute("href") })));
  document.querySelectorAll("[data-language-choice]").forEach((link) => link.addEventListener("click", () => trackInteraction("language_change", { target_language: link.dataset.languageChoice })));

  const createConsentBanner = () => {
    if (document.querySelector("[data-cookie-banner]")) return;
    const privacyHref = document.body.dataset.privacyHref || (isEnglish ? "privacy.html" : "privacy.html");
    const banner = document.createElement("aside");
    banner.className = "cookie-banner";
    banner.dataset.cookieBanner = "";
    banner.setAttribute("aria-label", copy.consentLabel);
    banner.innerHTML = `
      <strong>${copy.consentTitle}</strong>
      <p>${copy.consentText} <a href="${privacyHref}">${copy.learnMore}</a></p>
      <div class="cookie-banner__actions">
        <button class="button button--light" type="button" data-consent="necessary">${copy.necessary}</button>
        <button class="button button--gold" type="button" data-consent="analytics">${copy.allow}</button>
      </div>`;
    document.body.appendChild(banner);

    banner.querySelectorAll("[data-consent]").forEach((button) => {
      button.addEventListener("click", () => {
        const accepted = button.dataset.consent === "analytics";
        safeStorage.set(CONSENT_KEY, accepted ? "accepted" : "necessary");
        banner.remove();
        if (accepted) loadAnalytics();
      });
    });
  };

  const consent = safeStorage.get(CONSENT_KEY);
  if (consent === "accepted") loadAnalytics();
  else if (!consent) createConsentBanner();

  document.querySelectorAll("[data-reset-consent]").forEach((button) => {
    button.addEventListener("click", () => {
      safeStorage.remove(CONSENT_KEY);
      createConsentBanner();
    });
  });
})();
