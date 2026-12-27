/* ============================================================
   LFD HAIR STUDIO · 交互脚本
   - 根据时间自动切换白天 / 夜间模式（白天 06:00 - 19:00）
   - 实时时钟
   - 滚动渐入动画
   所有视觉差异收敛在 body[data-theme] 的 CSS 变量中，
   本脚本只负责设置属性与文本，不写内联样式。
   ============================================================ */

(function () {
  "use strict";

  /* ---------- 主题切换 ---------- */
  const DAY_START = 6; // 早上 6 点
  const DAY_END = 19; // 下午 7 点（不含）

  const body = document.body;
  const modeIcon = document.getElementById("modeIcon");
  const modeText = document.getElementById("modeText");
  const modeIndicator = document.getElementById("modeIndicator");

  // 计算当前应属主题：'light' | 'dark'
  function getThemeByTime(date) {
    const h = date.getHours();
    return h >= DAY_START && h < DAY_END ? "light" : "dark";
  }

  function applyTheme(theme) {
    if (body.dataset.theme === theme) return;
    body.dataset.theme = theme;

    if (theme === "light") {
      modeIcon.textContent = "☀";
      modeText.textContent = "白天";
      modeIndicator.title = "当前为白天模式（06:00 - 19:00）";
    } else {
      modeIcon.textContent = "☾";
      modeText.textContent = "夜间";
      modeIndicator.title = "当前为夜间模式（19:00 - 次日 06:00）";
    }
  }

  // 每分钟检查一次，跨时段自动切换
  function tickTheme() {
    applyTheme(getThemeByTime(new Date()));
  }

  /* ---------- 实时时钟 ---------- */
  const clockTime = document.getElementById("clockTime");

  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  function updateClock() {
    const now = new Date();
    clockTime.textContent =
      pad(now.getHours()) + ":" + pad(now.getMinutes()) + ":" + pad(now.getSeconds());
  }

  /* ---------- 滚动渐入 ---------- */
  function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || items.length === 0) {
      // 不支持时直接显示
      items.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ---------- 启动 ---------- */
  function init() {
    applyTheme(getThemeByTime(new Date()));
    updateClock();
    setupReveal();

    setInterval(updateClock, 1000);
    setInterval(tickTheme, 60 * 1000); // 每分钟校对一次主题
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
