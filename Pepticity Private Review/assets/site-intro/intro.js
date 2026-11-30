(() => {
  const dialog = document.getElementById("pep-opening-intro");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const url = new URL(location.href);
  const reviewEntry = url.searchParams.get("review") === "1" && /^#[\w-]{32}$/.test(url.hash);
  if (!dialog?.showModal || motion.matches || url.searchParams.has("pin")
    || (url.hash && !reviewEntry) || scrollY > 40
    || performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;

  try {
    const seen = "pepticity-obsidian-intro-seen";
    if (sessionStorage.getItem(seen)) return;
    sessionStorage.setItem(seen, "1");
  } catch {}

  const video = dialog.querySelector("video");
  const skip = dialog.querySelector("button");
  // Decode the real hero elements while the opening film is on screen.
  const criticalImages = [...document.querySelectorAll(
    '.pep-hero-turntable-still, #pep-hero-title img'
  )];
  const heroReady = Promise.allSettled(criticalImages.map(image => image.decode()));
  let timer;
  let closed = false;

  function finish() {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    motion.removeEventListener?.("change", onMotion);
    if (dialog.open) dialog.close();
    video.pause();
    video.removeAttribute("src");
    video.load();
  }

  function onMotion(event) {
    if (event.matches) finish();
  }

  skip.addEventListener("click", finish, { once: true });
  dialog.addEventListener("close", finish, { once: true });
  video.addEventListener("ended", () => {
    clearTimeout(timer);
    timer = setTimeout(finish, 900);
    heroReady.then(finish);
  }, { once: true });
  video.addEventListener("error", finish, { once: true });
  video.addEventListener("playing", () => {
    clearTimeout(timer);
    timer = setTimeout(finish, 9200);
  }, { once: true });
  motion.addEventListener?.("change", onMotion);

  dialog.showModal();
  timer = setTimeout(finish, 2400);
  video.muted = true;
  video.src = "/assets/site-intro/obsidian-iris.mp4";
  video.play().catch(finish);
})();
