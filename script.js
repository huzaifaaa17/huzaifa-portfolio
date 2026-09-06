(() => {
  "use strict";

  /* ---------- Scroll progress bar ---------- */
  const scrollBar = document.getElementById("scrollBar");
  function updateScrollBar(){
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    scrollBar.style.width = (isFinite(scrolled) ? scrolled : 0) + "%";
  }
  document.addEventListener("scroll", updateScrollBar, { passive:true });
  updateScrollBar();

  /* ---------- Custom cursor ---------- */
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  const isCoarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  if (!isCoarse){
    let ringX = 0, ringY = 0, mouseX = 0, mouseY = 0;
    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      dot.style.left = mouseX + "px";
      dot.style.top = mouseY + "px";
    });
    function loop(){
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.left = ringX + "px";
      ring.style.top = ringY + "px";
      requestAnimationFrame(loop);
    }
    loop();

    document.querySelectorAll("[data-hover], a, button").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("is-active"));
      el.addEventListener("mouseleave", () => ring.classList.remove("is-active"));
    });
  }

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById("burger");
  const mobileMenu = document.getElementById("mobileMenu");
  burger.addEventListener("click", () => {
    mobileMenu.classList.toggle("is-open");
  });
  mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => mobileMenu.classList.remove("is-open")));

  /* ---------- Terminal typing sequence (single orchestrated hero moment) ---------- */
  const terminalBody = document.getElementById("terminalBody");
  const lines = [
    { type:"cmd", text:"whoami" },
    { type:"out", text:"muhammad_huzaifa — devops enthusiast, cs undergrad" },
    { type:"cmd", text:"cat skills.txt" },
    { type:"out", text:"terraform · kubernetes · docker · aws · jenkins · ansible" },
    { type:"cmd", text:"./deploy.sh --env=production" },
    { type:"out", text:"✓ build passed · ✓ tests passed · ✓ deployed" },
  ];

  function typeLine(el, text, speed){
    return new Promise((resolve) => {
      let i = 0;
      const span = document.createElement("span");
      el.appendChild(span);
      const timer = setInterval(() => {
        span.textContent += text[i];
        i++;
        if (i >= text.length){
          clearInterval(timer);
          resolve();
        }
      }, speed);
    });
  }

  async function runTerminal(){
    for (const line of lines){
      const row = document.createElement("div");
      if (line.type === "cmd"){
        const prompt = document.createElement("span");
        prompt.className = "prompt";
        prompt.textContent = "$ ";
        row.appendChild(prompt);
        terminalBody.appendChild(row);
        await typeLine(row, line.text, 38);
        await wait(220);
      } else {
        row.className = "out";
        row.textContent = line.text;
        terminalBody.appendChild(row);
        await wait(380);
      }
    }
    const cursorRow = document.createElement("div");
    const prompt = document.createElement("span");
    prompt.className = "prompt";
    prompt.textContent = "$ ";
    const cur = document.createElement("span");
    cur.className = "terminal__cursor";
    cursorRow.appendChild(prompt);
    cursorRow.appendChild(cur);
    terminalBody.appendChild(cursorRow);
  }
  function wait(ms){ return new Promise(r => setTimeout(r, ms)); }

  const terminalObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        runTerminal();
        terminalObserver.disconnect();
      }
    });
  }, { threshold: 0.4 });
  terminalObserver.observe(document.querySelector(".hero__terminal"));

  /* ---------- Scroll reveal ---------- */
  const revealTargets = document.querySelectorAll(
    ".about__copy, .about__facts, .bento__cell, .project-card, .fact-card, .contact__inner"
  );
  revealTargets.forEach(el => el.classList.add("reveal"));
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealTargets.forEach(el => revealObserver.observe(el));

  /* ---------- Carousel ---------- */
  const track = document.getElementById("carouselTrack");
  const cards = Array.from(track.children);
  const dotsWrap = document.getElementById("carouselDots");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  let index = 0;

  cards.forEach((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", "Go to project " + (i+1));
    if (i === 0) b.classList.add("is-active");
    b.addEventListener("click", () => goTo(i));
    dotsWrap.appendChild(b);
  });
  const dots = Array.from(dotsWrap.children);

  function cardWidth(){
    const style = getComputedStyle(track);
    const gap = parseFloat(style.gap) || 0;
    return cards[0].getBoundingClientRect().width + gap;
  }

  function goTo(i){
    index = (i + cards.length) % cards.length;
    track.style.transform = `translateX(-${index * cardWidth()}px)`;
    dots.forEach((d, di) => d.classList.toggle("is-active", di === index));
  }

  prevBtn.addEventListener("click", () => goTo(index - 1));
  nextBtn.addEventListener("click", () => goTo(index + 1));
  window.addEventListener("resize", () => goTo(index));

  /* swipe support */
  let startX = 0, isDown = false;
  track.addEventListener("pointerdown", (e) => { isDown = true; startX = e.clientX; });
  window.addEventListener("pointerup", (e) => {
    if (!isDown) return;
    isDown = false;
    const diff = e.clientX - startX;
    if (Math.abs(diff) > 60){
      diff > 0 ? goTo(index - 1) : goTo(index + 1);
    }
  });

  goTo(0);

  /* ---------- Status text micro interaction ---------- */
  const statusText = document.getElementById("statusText");
  const statuses = ["DEPLOYED", "BUILDING...", "TESTS PASSED", "ONLINE"];
  let sIdx = 0;
  setInterval(() => {
    sIdx = (sIdx + 1) % statuses.length;
    statusText.textContent = statuses[sIdx];
  }, 3200);

})();