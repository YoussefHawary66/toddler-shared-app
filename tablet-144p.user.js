// ==UserScript==
// @name         Tablet Quran 144p + autoplay sound
// @namespace    muse.tablet
// @version      2.2
// @updateURL    https://youssefhawary66.github.io/toddler-shared-app/tablet-144p.user.js
// @downloadURL  https://youssefhawary66.github.io/toddler-shared-app/tablet-144p.user.js
// @description  Pins YouTube embed to 144p and, when Youssef's tablet dashboard signals wantPlay, unmutes+plays from inside the embed (Firefox autoplay=Allow; YT embed API unmute pauses without a tap, verified 2026-12-31).
// @match        *://www.youtube.com/embed/*
// @match        *://www.youtube-nocookie.com/embed/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  var wantPlay = false, wantVol = null;
  window.addEventListener('message', function (e) {
    try {
      var d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
      if (d && d.tabletQuran) { wantPlay = !!d.wantPlay; wantVol = d.volume; }
    } catch (_) {}
  });
  function tick() {
    var mp = document.getElementById('movie_player');
    if (mp && mp.setPlaybackQualityRange) {
      try {
        var q = mp.getPlaybackQuality && mp.getPlaybackQuality();
        if (q !== 'tiny') { mp.setPlaybackQualityRange('tiny', 'tiny'); mp.setPlaybackQuality('tiny'); }
      } catch (e) {}
    }
    if (!wantPlay) return;
    var v = document.querySelector('video');
    if (!v) return;
    try {
      if (wantVol !== null && wantVol !== undefined) v.volume = Math.max(0, Math.min(1, wantVol / 100));
      if (v.muted) v.muted = false;
      if (mp && mp.unMute) mp.unMute();
      try { v.removeAttribute('muted'); } catch (e) {}
      if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    } catch (e) {}
  }
  setInterval(function () {
    tick();
    try {
      var v = document.querySelector('video');
      var msg = JSON.stringify({ tabletScript: true, wantPlay: wantPlay,
        muted: v ? v.muted : null, paused: v ? v.paused : null });
      parent.postMessage(msg, '*');
      try { window.top.postMessage(msg, '*'); } catch (e) {}
    } catch (e) {}
  }, 700);
  tick();
})();
