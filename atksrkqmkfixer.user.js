// ==UserScript==
// @name                AttackShark/GearHub "QMK" fixer
// @description         Fixes things, and certain buttons that have overlapping buttons in the rebind tab

// @author              danield4n13l
// @namespace           https://github.com/danield4n13l
// @homepageURL         https://github.com/danield4n13l/atksrkqmkfixer
// @supportURL          https://github.com/danield4n13l
// @icon                https://www.google.com/s2/favicons?sz=64&domain=qmk.top
// @license             GPL-3.0

// @match               https://qmk.top/
// @grant               none
// @run-at              document-idle

// @created             2025-11-28
// @modified            2025-11-28
// @version             1.0.0
// @downloadURL         TBA
// @updateURL           TBA
// ==/UserScript==

(function() {
    'use strict';

    // TODO: Fix the huge fucking memory leak inside the plain webapp (not caused by this script I checked)

    // Disclaimer: This script was generated with the help of Gemini 3.0, and I did not check at all if this can be optimized even more.

    console.log('GearHub Userscript loaded and running.');

    // --- Configuration ---
    const CONFIG = {
        knobSelector: 'rect[width="52"][height="52"][fill="transparent"]', // Selector for the radial knob rectangles
        aiButtonSelector: '#floatAi', // Selector for the AI button to hide
        updateDelay: 300, // Delay in ms
    };

    /// --- Feature: Fix the Radial Knob's rebind rectangles ---
    function fixKnobLayout() {
        // 1. Find all potential knob rectangles
        const rects = document.querySelectorAll(CONFIG.knobSelector);

        // Filter for those that have the cursor pointer style and haven't been fixed yet
        const targetRects = Array.from(rects).filter(rect =>
                                                     rect.style.cursor === 'pointer' &&
                                                     !rect.dataset.ghFixed // Check our custom flag
                                                    );

        if (targetRects.length === 0) return;

        console.log(`Found ${targetRects.length} knob buttons to fix.`);

        // 2. Process in groups of 3 (Vol-, Mute, Vol+)
        // We assume they appear in the DOM in the logical Left -> Right order
        for (let i = 0; i < targetRects.length; i += 3) {
            const group = targetRects.slice(i, i + 3);

            // Safety check: ensure we actually have a full group of 3 close siblings
            if (group.length < 3) continue;

            const fullWidth = 52;
            const newWidth = fullWidth / 3;

            group.forEach((rect, index) => {
                // Get the original X position (parse as float to be safe)
                const currentX = parseFloat(rect.getAttribute('x')) || 0;

                // Calculate offset based on index (0, 1, or 2)
                const newX = currentX + (newWidth * index);

                // Apply new attributes
                rect.setAttribute('width', newWidth);
                rect.setAttribute('x', newX);

                // Add a visual helper (optional: remove 'fill' change later)
                // rect.setAttribute('fill', index === 0 ? 'rgba(255,0,0,0.2)' : index === 1 ? 'rgba(0,255,0,0.2)' : 'rgba(0,0,255,0.2)');

                // Mark as fixed so we don't re-process
                rect.dataset.ghFixed = "true";
            });

            console.log(`Fixed knob group starting at index ${i}`);
        }
    }

    // --- Feature: Remove AI Button ---
    function removeAiButton() {
        const aiBtn = document.querySelector(CONFIG.aiButtonSelector);
        // Check if it exists and isn't already hidden
        if (aiBtn && aiBtn.style.display !== 'none') {
            aiBtn.style.display = 'none';
            console.log('AI Button disabled.');
        }
    }

    // --- Main Logic ---
    function init() {
        const appContainer = document.querySelector('#app');

        if (!appContainer) {
            setTimeout(init, 500);
            return;
        }

        // Run once immediately in case the elements are already there
        fixKnobLayout();
        removeAiButton();

        // Watch for changes (SPA navigation/rendering)
        const observer = new MutationObserver((mutations) => {
            let shouldCheck = false;

            // Performance optimization: only trigger check if nodes were added
            for (const mutation of mutations) {
                if (mutation.addedNodes.length > 0) {
                    shouldCheck = true;
                    break;
                }
            }

            if (shouldCheck) {
                fixKnobLayout();
                removeAiButton();
            }
        });

        observer.observe(appContainer, {
            childList: true,
            subtree: true
        });

        console.log('GearHub Customizer initialized.');
    }

    init();

})();
// End of script