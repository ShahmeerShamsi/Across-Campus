/* =====================================================================
   Across Campus — js/blogs.js  (Blogs page)
   List view with filters, and a distraction-free reading view (?post=id)
   with reading progress bar and adjustable text size.
   Owner: Eman Aslam
   ===================================================================== */
"use strict";

(function () {
  const postId = AC.param("post");
  const sorted = BLOGS.slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
  function catLabel(id) { const c = BLOG_CATEGORIES.find(function (x) { return x.id === id; }); return c ? c.label : id; }

  if (postId) { showPost(postId); } else { showList(); }

  /* ---------- LIST VIEW ---------- */
  function showList() {
    const grid = document.getElementById("blog-grid");
    const chips = document.getElementById("blog-chips");
    const search = document.getElementById("blog-search");
    const count = document.getElementById("blog-count");
    let active = "all";

    chips.innerHTML = [{ id: "all", label: "All posts" }].concat(BLOG_CATEGORIES).map(function (c) {
      return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="' + (c.id === active) + '">' + c.label + "</button>";
    }).join("");
    chips.addEventListener("click", function (e) {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      active = chip.dataset.cat;
      chips.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
      render();
    });

    function render() {
      const q = search.value.trim().toLowerCase();
      const posts = sorted.filter(function (p) {
        return (active === "all" || p.category === active) &&
          (!q || (p.title + " " + p.author + " " + p.excerpt + " " + p.content.join(" ")).toLowerCase().indexOf(q) !== -1);
      });
      count.textContent = posts.length + " post" + (posts.length === 1 ? "" : "s");
      grid.innerHTML = posts.length ? posts.map(function (p) {
        return '<article class="card blog-card">' +
          '<div class="blog-cover ' + p.category + '">' + catLabel(p.category) + "</div>" +
          '<div class="card-body"><p class="byline">' + AC.fmtDate(p.date, { day: "numeric", month: "short", year: "numeric" }) + " · " + p.readMins + " min read</p>" +
          '<h3 class="card-title"><a href="blogs.html?post=' + p.id + '">' + AC.escapeHTML(p.title) + "</a></h3>" +
          "<p>" + AC.escapeHTML(p.excerpt) + "</p>" +
          '<p class="byline">By ' + AC.escapeHTML(p.author) + "</p></div>" +
          '<div class="card-actions"><a class="btn btn-small" href="blogs.html?post=' + p.id + '">Read article<span class="sr-only">: ' + AC.escapeHTML(p.title) + "</span></a></div>" +
          "</article>";
      }).join("") : '<div class="empty" style="grid-column:1/-1"><div class="empty-icon" aria-hidden="true">📝</div><h3>No posts found</h3></div>';
    }
    search.addEventListener("input", render);
    render();
  }

  /* ---------- READING VIEW ---------- */
  function showPost(id) {
    const index = sorted.findIndex(function (p) { return p.id === id; });
    const post = sorted[index];
    const view = document.getElementById("read-view");
    document.getElementById("list-view").hidden = true;
    view.hidden = false;

    if (!post) {
      view.innerHTML = '<section class="page-hero"><div class="container"><h1>Post not found</h1><a class="btn btn-light" href="blogs.html">Back to all posts</a></div></section>';
      return;
    }
    document.title = post.title + " · Across Campus Blog";
    const newer = sorted[index - 1];
    const older = sorted[index + 1];

    view.setAttribute("aria-labelledby", "post-title");
    view.innerHTML =
      '<section class="page-hero"><div class="container article">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="blogs.html">Blog</a> / ' + catLabel(post.category) + "</nav>" +
      '<h1 id="post-title">' + AC.escapeHTML(post.title) + "</h1>" +
      '<p class="lead">' + AC.escapeHTML(post.excerpt) + "</p>" +
      '<p style="margin:0;color:#c7cde0">By <strong style="color:#fff">' + AC.escapeHTML(post.author) + "</strong> · " + AC.escapeHTML(post.role) +
      " · " + AC.fmtDate(post.date, { day: "numeric", month: "long", year: "numeric" }) + " · " + post.readMins + " min read</p>" +
      "</div></section>" +
      '<div class="section-tight"><div class="container article">' +
      '<div class="reader-tools"><a href="blogs.html" class="btn btn-ghost btn-small">← All posts</a>' +
      '<div class="group" role="group" aria-label="Text size"><span class="muted" style="font-size:.88rem">Text size</span>' +
      '<button type="button" class="btn btn-ghost btn-small" id="font-down" aria-label="Smaller text">A−</button>' +
      '<button type="button" class="btn btn-ghost btn-small" id="font-up" aria-label="Larger text">A+</button></div></div>' +
      '<div class="article-body" id="article-body">' + post.content.map(function (p) { return "<p>" + AC.escapeHTML(p) + "</p>"; }).join("") + "</div>" +
      '<nav class="article-nav" aria-label="More posts">' +
      (older ? '<a href="blogs.html?post=' + older.id + '"><small>← Older</small>' + AC.escapeHTML(older.title) + "</a>" : "<span></span>") +
      (newer ? '<a class="next" href="blogs.html?post=' + newer.id + '"><small>Newer →</small>' + AC.escapeHTML(newer.title) + "</a>" : "<span></span>") +
      "</nav></div></div>";

    /* Text size, remembered between visits */
    const body = document.getElementById("article-body");
    let size = AC.store.get(AC.KEYS.blogFont, 1.15);
    function applySize() { body.style.setProperty("--read-size", size + "rem"); }
    document.getElementById("font-up").addEventListener("click", function () { size = Math.min(1.6, +(size + 0.1).toFixed(2)); applySize(); AC.store.set(AC.KEYS.blogFont, size); });
    document.getElementById("font-down").addEventListener("click", function () { size = Math.max(0.95, +(size - 0.1).toFixed(2)); applySize(); AC.store.set(AC.KEYS.blogFont, size); });
    applySize();

    /* Reading progress bar */
    const bar = document.getElementById("reading-progress");
    bar.hidden = false;
    function updateBar() {
      const rect = body.getBoundingClientRect();
      const total = rect.height - window.innerHeight + rect.top + window.scrollY;
      const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 100;
      bar.style.width = pct + "%";
    }
    window.addEventListener("scroll", updateBar, { passive: true });
    window.addEventListener("resize", updateBar);
    updateBar();
  }
})();
