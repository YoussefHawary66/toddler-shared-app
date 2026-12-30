// ==UserScript==
// @name         Tablet Quran 144p pin
// @namespace    muse.tablet
// @version      1.0
// @description  Pins YouTube embed playback to 144p (tiny) for Youssef's tablet dashboard. Verified 2026-12-30 in Chromium: first PLAYING state already tiny, next video tiny.
// @match        *://www.youtube.com/embed/*
// @match        *://www.youtube-nocookie.com/embed/*
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  function pin() {
    var mp = document.getElementById('movie_player');
    if (!mp || !mp.setPlaybackQualityRange) return;
    try {
      var q = mp.getPlaybackQuality && mp.getPlaybackQuality();
      if (q !== 'tiny') {
        mp.setPlaybackQualityRange('tiny', 'tiny');
        mp.setPlaybackQuality('tiny');
      }
    } catch (e) {}
  }
  setInterval(pin, 500);
  pin();
})();
