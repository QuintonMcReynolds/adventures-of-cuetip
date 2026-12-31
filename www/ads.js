// Amazon (Fire tablet) build only: Google AdMob ads.
// A full-screen ad at every 2nd chapter card, and a video after a lost fight that
// gives Cuetip two extra medicine shots on the retry. The iPhone/Mac builds have no ads.
"use strict";

const Ads = (() => {
  const A = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins.AdMob : null;
  const EVERY = 2;
  let inter = false, reward = false, chapters = 0;
  const loadInter = () => A && A.prepareInterstitial({ adId: "ca-app-pub-7988868958414233/2163200577" }).then(() => (inter = true), () => (inter = false));
  const loadReward = () => A && A.prepareRewardVideoAd({ adId: "ca-app-pub-7988868958414233/7517946527" }).then(() => (reward = true), () => (reward = false));
  // Silence the game's music while an ad plays.
  async function quiet(fn) {
    const c = Sound.ctx;
    try { if (c) await c.suspend(); } catch {}
    try { return await fn(); } finally { try { if (c) await c.resume(); } catch {} }
  }
  (async () => {
    if (!A) return;
    try {
      await A.initialize();
      const consent = await A.requestConsentInfo().catch(() => null);
      if (consent?.isConsentFormAvailable && consent.status === "REQUIRED") await A.showConsentForm().catch(() => {});
    } catch { return; }
    loadInter(); loadReward();
  })();
  return {
    hasReward: () => reward,
    // resolves true if the player watched to the end
    async watchForReward() {
      if (!reward) return false;
      reward = false;
      try { return !!(await quiet(() => A.showRewardVideoAd())); } catch { return false; } finally { loadReward(); }
    },
    chapter() {
      chapters++;
      if (!inter || chapters < EVERY) return;
      chapters = 0; inter = false;
      quiet(() => A.showInterstitial()).catch(() => {}).finally(loadInter);
    },
  };
})();
