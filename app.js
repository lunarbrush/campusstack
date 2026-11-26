// CampusStack Client-Side Interactivity, Senior Prompt Engine & GA4 Hooks
(function () {
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("cs_theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
    root.setAttribute("data-theme", "dark");
  }

  // Theme Toggle
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const isDark = root.getAttribute("data-theme") === "dark";
      const next = isDark ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("cs_theme", next);
    });
  }

  // Mobile Menu Toggle
  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const expanded = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", String(!expanded));
      navLinks.classList.toggle("open");
    });
  }

  // Bento Grid Category Filter (Homepage)
  const filterBtns = document.querySelectorAll(".filter-btn");
  const toolCards = document.querySelectorAll("#tools-grid .card");
  if (filterBtns.length && toolCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.getAttribute("data-filter");
        toolCards.forEach((card) => {
          const cardCat = card.getAttribute("data-category");
          if (cat === "all" || cardCat === cat) {
            card.removeAttribute("hidden");
          } else {
            card.setAttribute("hidden", "true");
          }
        });
      });
    });
  }

  // FAQ Accordion
  const faqBtns = document.querySelectorAll(".faq-q");
  faqBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".faq-item");
      const isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(isOpen));
    });
  });

  // Reading Progress Bar (Blog Pages)
  const progressBar = document.getElementById("reading-progress");
  if (progressBar) {
    window.addEventListener("scroll", () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
      progressBar.style.width = pct + "%";
    }, { passive: true });
  }

  // Helper: Safe GA4 Custom Event Dispatch
  function trackEvent(eventName, params) {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    }
  }

  // Track Outbound Clicks for GA4
  document.querySelectorAll('a[data-track-outbound="true"]').forEach((link) => {
    link.addEventListener("click", () => {
      trackEvent("outbound_resource_click", {
        link_url: link.href,
        link_text: link.textContent.trim()
      });
    });
  });

  // Senior Prompt Engineering Workbench
  const promptForm = document.getElementById("prompt-form");
  const promptOutput = document.getElementById("prompt-output");
  const copyBtn = document.getElementById("copy-prompt-btn");
  const copyStatus = document.getElementById("copy-status");

  if (promptForm && promptOutput) {
    const depthDirectives = {
      concise: "Keep explanations under 120 words per section. Prioritize actionable diffs and bullet points over prose.",
      deep: "Perform first-principles analysis. Include time/space complexity, architectural trade-offs, and failure-mode edge cases.",
      viva: "Structure the response for a 4th-year B.Tech CSE technical viva/interview: include 'why this design', trade-offs, and 2 likely follow-up questions."
    };

    const templates = {
      debug: (topic, ctx, depth) => `<role>
You are a Staff Software Engineer conducting a root-cause debugging review. Do NOT provide a blind copy-paste patch without proving the failure mechanism first.
</role>

<context>
Runtime / Stack: ${topic || "Node.js / React / Python 3.10"}
Depth Mode: ${depthDirectives[depth]}
</context>

<input_artifact>
${ctx || "[Paste stack trace, failing test output, and minimal reproducible code snippet]"}
</input_artifact>

<instructions>
1. Isolate the exact state transition, race condition, or type invariant that fails.
2. State any assumptions about environment/versions; if critical info is missing, list the exact diagnostic command to run first.
3. Provide the minimal, idiomatic diff (not a full rewrite) with inline comments explaining the invariant being restored.
4. Define 2 boundary/regression test cases (input -> expected output) to prevent recurrence.
</instructions>

<output_format>
Use exact headings: ## Root Cause | ## Minimal Fix | ## Complexity & Side-Effects | ## Regression Tests
</output_format>`,

      notes: (topic, ctx, depth) => `<role>
You are a Principal Computer Science Educator synthesizing technical material for university-level mastery.
</role>

<context>
Subject / Module: ${topic || "Distributed Systems — Raft Consensus & CAP Theorem"}
Depth Mode: ${depthDirectives[depth]}
</context>

<source_material>
${ctx || "[Paste lecture transcript, textbook section, or architecture notes]"}
</source_material>

<constraints>
- Ground every claim strictly in the provided <source_material>; flag any external assumptions explicitly as [External Context].
- Avoid vague definitions; formalize invariants, protocol steps, or asymptotic bounds where applicable.
</constraints>

<output_format>
1. **Core Mental Model** (2–3 sentence synthesis of the problem being solved)
2. **Mechanism / Step-by-Step Flow** (numbered state transitions)
3. **Trade-Off Matrix** (Markdown table comparing alternatives on latency, consistency, and failure handling)
4. **Viva & Exam Check** (3 non-trivial scenario questions with concise model answers)
</output_format>`,

      resume: (topic, ctx, depth) => `<role>
You are an Engineering Hiring Manager and Technical Recruiter screening final-year B.Tech CSE candidates for SWE-1 / Backend / Full-Stack roles.
</role>

<context>
Project & Tech Stack: ${topic || "CampusStack — Static Technical SEO & AI Workflow Hub (HTML5, CSS3, Vanilla JS, Vercel Edge)"}
Depth Mode: ${depthDirectives[depth]}
</context>

<raw_implementation_notes>
${ctx || "[Describe architecture decisions, bottlenecks solved, Lighthouse/PageSpeed numbers, or latency/size metrics]"}
</raw_implementation_notes>

<constraints>
- Zero fluff, zero passive voice, zero unverified metrics (if a number is missing, insert [METRIC: e.g., -42% LCP] as a placeholder for the candidate to fill).
- Follow Google's XYZ formula: "Accomplished [X] as measured by [Y], by doing [Z]".
- Keep each bullet <= 24 words for single-line ATS readability.
</constraints>

<output_format>
Return 3 ranked resume bullets (Systems/Performance focus, Architecture/Scale focus, SEO/Product Impact focus) plus 2 technical interview probes a recruiter will ask based on these bullets.
</output_format>`,

      seo: (topic, ctx, depth) => `<role>
You are a Senior Technical SEO Architect auditing a web property for crawlability, Core Web Vitals, and Search Intent alignment.
</role>

<context>
Target Primary Keyword: ${topic || "free ai tools for engineering students"}
Depth Mode: ${depthDirectives[depth]}
</context>

<page_draft_or_html>
${ctx || "[Paste <title>, <meta description>, H1/H2/H3 outline, JSON-LD snippet, and intro paragraph]"}
</page_draft_or_html>

<evaluation_criteria>
1. **Intent & Cannibalization:** Does the page satisfy Informational/Tool intent without overlapping sibling URLs?
2. **Semantic Hierarchy:** Verify single <h1>, logical <h2>/<h3> nesting, and entity coverage.
3. **Metadata & CTR:** Craft a title tag (50–60 chars) and meta description (140–155 chars) with primary keyword front-loading.
4. **Structured Data & CWV Risks:** Flag missing Schema.org properties, render-blocking assets, or CLS triggers.
</evaluation_criteria>

<output_format>
Provide a prioritized audit table (Severity: High/Medium/Low | Finding | Exact Remediation) followed by optimized <title> and <meta description> variants.
</output_format>`
    };

    function generatePrompt() {
      const task = document.getElementById("task-type").value;
      const depthEl = document.getElementById("depth-level");
      const depth = depthEl ? depthEl.value : "deep";
      const topic = document.getElementById("topic-input").value.trim();
      const ctx = document.getElementById("context-input").value.trim();
      const builder = templates[task] || templates.debug;
      promptOutput.textContent = builder(topic, ctx, depth);
    }

    promptForm.addEventListener("submit", (e) => {
      e.preventDefault();
      generatePrompt();
      trackEvent("prompt_generated", {
        task_type: document.getElementById("task-type").value,
        depth_level: document.getElementById("depth-level") ? document.getElementById("depth-level").value : "deep"
      });
    });

    const taskSelect = document.getElementById("task-type");
    const depthSelect = document.getElementById("depth-level");
    if (taskSelect) taskSelect.addEventListener("change", generatePrompt);
    if (depthSelect) depthSelect.addEventListener("change", generatePrompt);

    generatePrompt();

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(promptOutput.textContent);
          if (copyStatus) copyStatus.textContent = "Copied to clipboard!";
          trackEvent("prompt_copied", {
            task_type: document.getElementById("task-type").value
          });
          setTimeout(() => {
            if (copyStatus) copyStatus.textContent = "";
          }, 2200);
        } catch {
          if (copyStatus) copyStatus.textContent = "Select and copy manually.";
        }
      });
    }
  }

  // Blog Hub: Live Search & Category Filter
  const blogSearch = document.getElementById("blog-search");
  const blogFilterBtns = document.querySelectorAll(".blog-filter-btn");
  const blogCards = document.querySelectorAll("#blog-grid .card");
  const blogEmpty = document.getElementById("blog-empty");

  if (blogCards.length) {
    let activeBlogCat = "all";

    function filterBlogCards() {
      const q = blogSearch ? blogSearch.value.trim().toLowerCase() : "";
      let visibleCount = 0;
      blogCards.forEach((card) => {
        const cat = card.getAttribute("data-category") || "";
        const text = (card.textContent + " " + (card.getAttribute("data-search") || "")).toLowerCase();
        const matchesCat = activeBlogCat === "all" || cat === activeBlogCat;
        const matchesQuery = !q || text.includes(q);
        if (matchesCat && matchesQuery) {
          card.removeAttribute("hidden");
          visibleCount++;
        } else {
          card.setAttribute("hidden", "true");
        }
      });
      if (blogEmpty) {
        blogEmpty.hidden = visibleCount > 0;
      }
    }

    if (blogSearch) {
      blogSearch.addEventListener("input", filterBlogCards);
    }

    blogFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        blogFilterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeBlogCat = btn.getAttribute("data-filter") || "all";
        filterBlogCards();
      });
    });
  }

  // Live Google SERP Previewer
  const serpTitleIn = document.getElementById("serp-title-input");
  const serpUrlIn = document.getElementById("serp-url-input");
  const serpDescIn = document.getElementById("serp-desc-input");
  const serpKwIn = document.getElementById("serp-keyword-input");

  if (serpTitleIn && serpUrlIn && serpDescIn) {
    const pDomain = document.getElementById("serp-preview-domain");
    const pUrl = document.getElementById("serp-preview-url");
    const pTitle = document.getElementById("serp-preview-title");
    const pDesc = document.getElementById("serp-preview-desc");
    const tCount = document.getElementById("title-count");
    const dCount = document.getElementById("desc-count");
    const checksBox = document.getElementById("serp-checks");

    function updateSerpPreview() {
      const title = serpTitleIn.value.trim();
      const rawUrl = serpUrlIn.value.trim() || "https://campusstack.example/";
      const desc = serpDescIn.value.trim();
      const kw = (serpKwIn ? serpKwIn.value.trim() : "").toLowerCase();

      if (tCount) {
        tCount.textContent = `${title.length} / 60`;
        tCount.className = "meta-count " + (title.length >= 30 && title.length <= 60 ? "good" : "warn");
      }
      if (dCount) {
        dCount.textContent = `${desc.length} / 155`;
        dCount.className = "meta-count " + (desc.length >= 120 && desc.length <= 160 ? "good" : "warn");
      }

      if (pTitle) {
        pTitle.textContent = title.length > 60 ? title.slice(0, 57) + "..." : title || "Untitled Page";
      }
      if (pDesc) {
        pDesc.textContent = desc.length > 160 ? desc.slice(0, 157) + "..." : desc || "Add a meta description to preview how Google summarizes this page.";
      }

      try {
        const parsed = new URL(rawUrl.startsWith("http") ? rawUrl : "https://" + rawUrl);
        if (pDomain) pDomain.textContent = parsed.hostname;
        const crumbs = parsed.pathname.split("/").filter(Boolean);
        if (pUrl) pUrl.textContent = parsed.origin + (crumbs.length ? " › " + crumbs.join(" › ") : "");
      } catch {
        if (pUrl) pUrl.textContent = rawUrl;
      }

      if (checksBox) {
        const kwInTitle = kw && title.toLowerCase().includes(kw);
        const kwInDesc = kw && desc.toLowerCase().includes(kw);
        const httpsOk = rawUrl.startsWith("https://");
        checksBox.innerHTML = [
          `<div>${title.length >= 30 && title.length <= 60 ? "✅" : "⚠️"} Title length (${title.length} chars; ideal 50–60)</div>`,
          `<div>${desc.length >= 120 && desc.length <= 160 ? "✅" : "⚠️"} Meta description length (${desc.length} chars; ideal 140–155)</div>`,
          `<div>${httpsOk ? "✅" : "⚠️"} HTTPS protocol enabled</div>`,
          kw ? `<div>${kwInTitle ? "✅" : "⚠️"} Target keyword in Title &nbsp;|&nbsp; ${kwInDesc ? "✅" : "⚠️"} Target keyword in Meta Description</div>` : ""
        ].join("");
      }
    }

    [serpTitleIn, serpUrlIn, serpDescIn, serpKwIn].forEach((el) => {
      if (el) el.addEventListener("input", updateSerpPreview);
    });
    updateSerpPreview();
  }

  // JSON-LD Schema Generator
  const schemaTypeIn = document.getElementById("schema-type");
  const schemaTitleIn = document.getElementById("schema-title");
  const schemaUrlIn = document.getElementById("schema-url");
  const schemaAuthorIn = document.getElementById("schema-author");
  const schemaDescIn = document.getElementById("schema-desc");
  const schemaOutput = document.getElementById("schema-output");
  const copySchemaBtn = document.getElementById("copy-schema-btn");
  const copySchemaStatus = document.getElementById("copy-schema-status");

  if (schemaTypeIn && schemaOutput) {
    function buildSchema() {
      const type = schemaTypeIn.value;
      const title = schemaTitleIn.value.trim() || "CampusStack Student Portfolio";
      const url = schemaUrlIn.value.trim() || "https://campusstack.example/";
      const author = schemaAuthorIn.value.trim() || "Mehul Aggarwal";
      const desc = schemaDescIn.value.trim() || "Technical portfolio and engineering guides.";

      let payload;
      if (type === "Article") {
        payload = {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          description: desc,
          author: { "@type": "Person", name: author },
          publisher: { "@type": "Organization", name: "CampusStack" },
          mainEntityOfPage: { "@type": "WebPage", "@id": url }
        };
      } else if (type === "Person") {
        payload = {
          "@context": "https://schema.org",
          "@type": "Person",
          name: author,
          jobTitle: title,
          description: desc,
          url: url
        };
      } else {
        payload = {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: title,
          description: desc,
          url: url
        };
      }

      schemaOutput.textContent = `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
    }

    [schemaTypeIn, schemaTitleIn, schemaUrlIn, schemaAuthorIn, schemaDescIn].forEach((el) => {
      if (el) el.addEventListener("input", buildSchema);
      if (el) el.addEventListener("change", buildSchema);
    });
    buildSchema();

    if (copySchemaBtn) {
      copySchemaBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(schemaOutput.textContent);
          if (copySchemaStatus) copySchemaStatus.textContent = "JSON-LD copied!";
          setTimeout(() => {
            if (copySchemaStatus) copySchemaStatus.textContent = "";
          }, 2200);
        } catch {
          if (copySchemaStatus) copySchemaStatus.textContent = "Select and copy manually.";
        }
      });
    }
  }

  // Subtle Scroll-Reveal Motion (IntersectionObserver, zero-CLS)
  const revealTargets = document.querySelectorAll(".card, .stat-card, .featured-box, .faq-item, .panel, .team-card");
  if ("IntersectionObserver" in window && revealTargets.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    revealTargets.forEach((el, idx) => {
      el.classList.add("reveal");
      el.style.transitionDelay = `${(idx % 4) * 45}ms`;
      observer.observe(el);
    });
  }
})();
