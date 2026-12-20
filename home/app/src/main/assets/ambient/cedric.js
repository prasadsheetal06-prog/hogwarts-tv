/*
 * Cedric Diggory, Hogwarts TV's assistant: a tri-colour beagle in a gold portrait frame, with a navy
 * bone-shaped name badge and a scarf that is Slytherin green and silver on one side and Gryffindor red
 * and gold on the other. An original drawing (plain SVG), animated with CSS transforms only, so it stays
 * smooth on a slow TV. It replaces Halo TV's liquid blob and keeps the same three calls:
 *   CedricDog.mount(el)   draws him in el
 *   CedricDog.mode(m)     idle | listening | thinking | speaking
 *   CedricDog.level(v)    0..1, how loud the voice is now: opens his mouth
 */
(function () {
  'use strict';

  var CSS = [
    '#cedricSvg { width: 100%; height: 100%; overflow: visible; }',
    '#cedricSvg .pivot { transform-box: fill-box; }',
    '#cedricSvg #cHead { transform-origin: 50% 85%; animation: cBreathe 4.2s ease-in-out infinite; transition: transform .5s ease; }',
    '@keyframes cBreathe { 0%,100% { translate: 0 0; } 50% { translate: 0 2.5px; } }',
    '#cedricSvg .eye { transform-origin: 50% 50%; animation: cBlink 5.6s infinite; }',
    '@keyframes cBlink { 0%,93%,100% { transform: scaleY(1); } 95.5% { transform: scaleY(.1); } }',
    '#cedricSvg #earL { transform-origin: 85% 6%; transition: transform .45s cubic-bezier(.3,1.6,.5,1); }',
    '#cedricSvg #earR { transform-origin: 15% 6%; transition: transform .45s cubic-bezier(.3,1.6,.5,1); }',
    '#cedricSvg #mouthOpen { transform-origin: 50% 0%; transform: scaleY(var(--open, 0)); transition: transform .07s linear; }',
    '#cedricSvg #pupils { transition: transform .4s ease; }',
    '#cedricSvg #tag { transform-origin: 50% 0%; animation: cSwing 3.4s ease-in-out infinite; }',
    '@keyframes cSwing { 0%,100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }',
    // Listening: ears up, head tilted, the way a dog hears its name.
    '#cedric[data-mode=listening] #cHead { transform: rotate(-7deg); }',
    '#cedric[data-mode=listening] #earL { transform: rotate(18deg) translateY(-6px); }',
    '#cedric[data-mode=listening] #earR { transform: rotate(-18deg) translateY(-6px); }',
    // Thinking: head the other way, eyes up.
    '#cedric[data-mode=thinking] #cHead { transform: rotate(6deg); }',
    '#cedric[data-mode=thinking] #pupils { transform: translate(2px, -3px); }',
    // Speaking: a small happy bob while the mouth follows the voice.
    '#cedric[data-mode=speaking] #cHead { animation: cBob .9s ease-in-out infinite; }',
    '@keyframes cBob { 0%,100% { translate: 0 0; rotate: 0deg; } 50% { translate: 0 -3px; rotate: -1.5deg; } }',
    '#cedric[data-mode=speaking] #tag { animation-duration: 1.1s; }'
  ].join('\n');

  // Viewed on a 280 x 280 box; everything sits inside the round gold frame.
  var SVG =
    '<svg id="cedricSvg" viewBox="0 0 280 280" xmlns="http://www.w3.org/2000/svg" aria-label="Cedric the beagle">' +
    '<defs>' +
      '<radialGradient id="cBack" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#2a3566"/><stop offset=".7" stop-color="#151b38"/><stop offset="1" stop-color="#0c1024"/></radialGradient>' +
      '<linearGradient id="cGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc8c"/><stop offset=".45" stop-color="#c99a3b"/><stop offset=".7" stop-color="#f1d27a"/><stop offset="1" stop-color="#9c7326"/></linearGradient>' +
      '<linearGradient id="cTan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d79a5a"/><stop offset="1" stop-color="#b9773c"/></linearGradient>' +
      '<linearGradient id="cEar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5a27"/><stop offset="1" stop-color="#6f3b16"/></linearGradient>' +
      '<pattern id="cSly" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="14" height="14" fill="#1f6b3f"/><rect width="5" height="14" fill="#c4cad1"/></pattern>' +
      '<pattern id="cGry" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="14" height="14" fill="#a5232d"/><rect width="5" height="14" fill="#e6b43f"/></pattern>' +
      '<clipPath id="cFrame"><circle cx="140" cy="140" r="124"/></clipPath>' +
    '</defs>' +
    // The portrait: night sky, a few stars.
    '<circle cx="140" cy="140" r="124" fill="url(#cBack)"/>' +
    '<g fill="#f6e7b0" opacity=".7"><circle cx="62" cy="78" r="1.6"/><circle cx="214" cy="66" r="1.3"/><circle cx="226" cy="120" r="1.8"/><circle cx="48" cy="132" r="1.2"/><circle cx="96" cy="44" r="1.1"/><circle cx="186" cy="38" r="1.5"/></g>' +
    '<g clip-path="url(#cFrame)">' +
      // Chest and shoulders: white chest, tan and black either side.
      '<path d="M30 300 C40 230 80 214 140 214 C200 214 240 230 250 300 Z" fill="#1e1a18"/>' +
      '<path d="M52 300 C62 238 96 222 140 222 C184 222 218 238 228 300 Z" fill="#b9773c"/>' +
      '<path d="M96 300 C100 250 118 230 140 230 C162 230 180 250 184 300 Z" fill="#fbf7f0"/>' +
      // Neck, tan with a white throat, so the head meets the scarf.
      '<path d="M104 160 C104 196 116 216 140 218 C164 216 176 196 176 160 Z" fill="#b9773c"/>' +
      '<path d="M122 176 C122 204 130 216 140 217 C150 216 158 204 158 176 Z" fill="#fbf7f0"/>' +
      // Scarf: Slytherin half on the left, Gryffindor half on the right, a knot in the middle.
      '<path d="M70 206 C96 222 120 226 140 226 L140 246 C116 246 90 240 64 224 Z" fill="url(#cSly)"/>' +
      '<path d="M210 206 C184 222 160 226 140 226 L140 246 C164 246 190 240 216 224 Z" fill="url(#cGry)"/>' +
      '<path d="M78 228 L68 284 L92 286 L98 238 Z" fill="url(#cSly)"/>' +
      '<path d="M202 228 L212 284 L188 286 L182 238 Z" fill="url(#cGry)"/>' +
      '<g fill="#000" opacity=".18"><path d="M64 224 C90 240 116 246 140 246 L140 249 C114 249 88 243 62 227 Z"/><path d="M216 224 C190 240 164 246 140 246 L140 249 C166 249 192 243 218 227 Z"/></g>' +
      '<rect x="128" y="222" width="24" height="26" rx="9" fill="#5b2a2e"/>' +
      '<rect x="128" y="222" width="12" height="26" rx="6" fill="#1b4f31"/>' +
      // The head, with its floppy ears.
      '<g id="cHead" class="pivot">' +
        '<g id="earL" class="pivot"><path d="M92 82 C66 88 54 124 58 168 C60 190 74 200 88 194 C102 188 104 150 106 110 Z" fill="url(#cEar)"/><path d="M92 92 C74 100 66 130 68 164" stroke="#5c3010" stroke-width="2.5" fill="none" opacity=".5"/></g>' +
        '<g id="earR" class="pivot"><path d="M188 82 C214 88 226 124 222 168 C220 190 206 200 192 194 C178 188 176 150 174 110 Z" fill="url(#cEar)"/><path d="M188 92 C206 100 214 130 212 164" stroke="#5c3010" stroke-width="2.5" fill="none" opacity=".5"/></g>' +
        // Skull and cheeks, tan.
        '<path d="M140 58 C104 58 86 86 88 122 C90 160 108 188 140 192 C172 188 190 160 192 122 C194 86 176 58 140 58 Z" fill="url(#cTan)"/>' +
        // The white blaze down the middle, widening into the muzzle.
        '<path d="M134 62 C130 90 128 112 118 140 C110 162 114 190 140 196 C166 190 170 162 162 140 C152 112 150 90 146 62 C142 60 138 60 134 62 Z" fill="#fbf7f0"/>' +
        // Brows and eyes.
        '<path d="M106 106 C112 99 122 98 128 103" stroke="#8e5324" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
        '<path d="M174 106 C168 99 158 98 152 103" stroke="#8e5324" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
        '<g id="pupils">' +
          '<g class="eye pivot"><ellipse cx="117" cy="118" rx="9.5" ry="10" fill="#2a170c"/><circle cx="120.5" cy="114" r="3.2" fill="#fff"/><circle cx="114" cy="122" r="1.4" fill="#fff" opacity=".7"/></g>' +
          '<g class="eye pivot"><ellipse cx="163" cy="118" rx="9.5" ry="10" fill="#2a170c"/><circle cx="166.5" cy="114" r="3.2" fill="#fff"/><circle cx="160" cy="122" r="1.4" fill="#fff" opacity=".7"/></g>' +
        '</g>' +
        // Muzzle, nose and mouth.
        '<ellipse cx="140" cy="166" rx="30" ry="22" fill="#fbf7f0"/>' +
        '<g fill="#c9b9a8" opacity=".6"><circle cx="124" cy="166" r="1.3"/><circle cx="129" cy="171" r="1.3"/><circle cx="156" cy="166" r="1.3"/><circle cx="151" cy="171" r="1.3"/></g>' +
        '<g id="mouthOpen" class="pivot"><path d="M126 172 C128 190 152 190 154 172 Z" fill="#3a1414"/><path d="M131 178 C133 190 147 190 149 178 C145 182 135 182 131 178 Z" fill="#e8708c"/></g>' +
        '<path d="M140 160 L140 170 M140 170 C136 176 128 176 124 171 M140 170 C144 176 152 176 156 171" stroke="#2a170c" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
        '<path d="M127 150 C127 143 153 143 153 150 C153 158 146 162 140 162 C134 162 127 158 127 150 Z" fill="#1b1716"/>' +
        '<ellipse cx="134" cy="148" rx="5" ry="2.6" fill="#fff" opacity=".45"/>' +
      '</g>' +
    '</g>' +
    // The gold frame, over everything.
    '<circle cx="140" cy="140" r="126" fill="none" stroke="url(#cGold)" stroke-width="9"/>' +
    '<circle cx="140" cy="140" r="132" fill="none" stroke="#6e5220" stroke-width="2" opacity=".8"/>' +
    '<circle cx="140" cy="140" r="120" fill="none" stroke="#000" stroke-width="3" opacity=".25"/>' +
    // The bone-shaped badge hangs from the scarf's knot over the frame, swinging a little.
    '<g id="tag" class="pivot">' +
      '<path d="M140 246 L140 254" stroke="url(#cGold)" stroke-width="3"/>' +
      '<g transform="translate(140 268)">' +
        '<path d="M-34 -10 h68 a9 9 0 1 1 7 10 a9 9 0 1 1 -7 10 h-68 a9 9 0 1 1 -7 -10 a9 9 0 1 1 7 -10 z" fill="#1d2d55" stroke="url(#cGold)" stroke-width="2"/>' +
        '<text x="0" y="5.5" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-weight="700" font-size="15" fill="#f6e7b0" letter-spacing=".6">Cedric</text>' +
      '</g>' +
    '</g>' +
    '</svg>';

  var root = null;
  window.CedricDog = {
    mount: function (el) {
      if (!document.getElementById('cedricCss')) {
        var st = document.createElement('style');
        st.id = 'cedricCss'; st.textContent = CSS;
        document.head.appendChild(st);
      }
      el.innerHTML = '<div id="cedric" style="width:100%;height:100%">' + SVG + '</div>';
      root = el.firstChild;
      root.dataset.mode = 'idle';
    },
    mode: function (m) {
      if (!root) return;
      root.dataset.mode = m || 'idle';
      if (m !== 'speaking') root.style.setProperty('--open', 0);
    },
    level: function (v) {
      if (!root) return;
      v = Math.max(0, Math.min(1, +v || 0));
      root.style.setProperty('--open', v < 0.05 ? 0 : (0.35 + 0.65 * v).toFixed(2));
    }
  };
})();
