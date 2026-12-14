// ==UserScript==
// @name         Motion Solver
// @namespace    black-and-red.space
// @author       Zm
// @version      1.0
// @match        pixelplanet.fun
// @match        fuckyouarkeros.fun
// @grant        none
// @license MIT
// ==/UserScript==

// Fuck PixelPlanet

(function() {
    'use strict';
    const site = window.location.host;
    const aiLink = 'https://m2zm-motion.hf.space/gradio_api/call/v2/predict';

    const originalFetch = window.fetch;
    window.fetch = function(...args) {
        const url = args[0] instanceof Request ? args[0].url : String(args[0]);
        if (url.includes('/api/banme') || url.includes('/lanme')) {
            console.log('[Motion] siktir et amina goyum', url);
            return Promise.resolve(new Response(null, { status: 404, statusText: 'no' }));
        }
        return originalFetch.apply(this, args);
    };

    function PPFsolveCaptcha() {
        const svgelement = document.querySelector("#app > div.Alert.show > form > div > div").innerHTML;

        const postData = {
                svg: svgelement
            };

            fetch(aiLink, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(postData)
            })
            .then(function(response) {
                if (response.status !== 200) {
                    console.log('code: ' + response.status);
                    return;
                }
                response.json().then(function(data) {
                    const eventID = data.event_id;
                    fetch(`${aiLink}/${eventID}`, {
                        method: 'GET'
                    })
                    .then(function(response) {
                        if (response.status !== 200) {
                            console.log('code: ' + response.status);
                            return;
                        }
                        response.text().then(function(data) {
                            const answer = data.match(/"([^"]+)"/)[1];
                            const captchafield = document.querySelector(`input[name='captcha']`);
                            captchafield.value = answer;
                            console.log(answer);
                            if (document.querySelector(`.Alert`) || document.querySelector(`.CaptchaAlert`)) {
                                const sendcaptcha = document.querySelector(`button[type="submit"]`);
                                sendcaptcha.click();
                            }
                        });
                    })
                    .catch(function(err) {
                        console.log('f err :-S', err);
                    });
                });
            })
            .catch(function(err) {
                console.log('f err :-S', err);
            });
    }

    const observer = new MutationObserver(function(mutationsList, observer) {
        for (let mutation of mutationsList) {
            if (mutation.type === 'attributes' && mutation.target.localName === 'svg' && (site.includes('pixelplanet.') || site.includes('fuckyouarkeros.'))) {
                console.log('[Motion] cap cap');
                PPFsolveCaptcha();
                observer.disconnect();
                observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });
                break;
            }
        }
    });

    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true });

})();
