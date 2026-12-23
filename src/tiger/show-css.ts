export const STAGE_CSS = `
:host{all:initial}
*{box-sizing:border-box}
.layer{position:fixed;inset:0;pointer-events:none;overflow:clip}
.actor{position:fixed;left:0;top:0;pointer-events:none;will-change:translate}
.fat{position:relative}
.turn,.body,.fat{transform-origin:50% 97%}
.mark{position:absolute;visibility:hidden;pointer-events:none}
.fog{position:absolute;border-radius:50%;background:radial-gradient(closest-side,#ffffffb0,#ffffff60 60%,#fff0);translate:-50% -50%}
.print{position:absolute;width:30px;height:24px;margin:-12px;border-radius:50% 50% 45% 45%;background:#5b3a22;opacity:0}
.toe{position:absolute;width:10px;height:12px;border-radius:50%;background:inherit;top:-12px}
.t0{left:-5px;top:-5px}.t1{left:4px}.t2{left:16px}.t3{left:25px;top:-5px}
.shadow{position:absolute;border-radius:50%;background:radial-gradient(closest-side,#000a,#0006 55%,#0000);translate:-50% -50%}
.box{position:absolute;display:grid;place-items:center;border-radius:4px;background:linear-gradient(90deg,#0000 44%,#e9cf9b 44% 56%,#0000 56%),#c79a5b;border:4px solid #7a5427;color:#7a5427;font:900 30px/1 system-ui;letter-spacing:4px}
.sfx{position:absolute;translate:-50% -50%;font-family:Impact,"Arial Black",system-ui,sans-serif;font-weight:900;line-height:1;white-space:nowrap;letter-spacing:.02em;-webkit-text-stroke:.16em #2a1610;paint-order:stroke fill;filter:drop-shadow(.05em .07em 0 #2a1610)}
.bit{position:absolute;border-radius:3px;border:1.5px solid #2a161055}
.glyph{border:0;font-family:system-ui;font-weight:900;color:#2a1610}
.ring{position:absolute;width:150px;height:150px;margin:-75px;border-radius:50%;border:7px solid #ffb35c}
.claw{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 3px 2px #0005)}
.mini{position:absolute;left:0;top:0}
.bubble{position:absolute;left:0;top:0;width:max-content;max-width:min(350px,34vw,calc(100vw - 24px));padding:15px 18px;border-radius:26px;background:#fffdf8;border:4px solid #2a1610;color:#2a1610;font:700 19px/1.32 ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,system-ui,sans-serif;box-shadow:0 7px 0 #2a161030;pointer-events:auto;text-align:center;transform-origin:var(--tx,50%) var(--ty,100%)}
.bubble[hidden],.row[hidden],.hint[hidden]{display:none}
.bubble.asking{min-width:min(290px,32vw)}
.say{margin:0;overflow-wrap:break-word}
.tail{position:absolute;width:24px;height:24px;margin:-12px;rotate:45deg;background:#fffdf8;border:4px solid #2a1610;clip-path:polygon(100% 0,100% 100%,0 100%)}
.tail.up{rotate:225deg}.tail.left{rotate:135deg}.tail.right{rotate:-45deg}
.row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:13px}
button{font:800 17px/1.2 ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,system-ui,sans-serif;padding:11px 17px;min-height:46px;border-radius:999px;border:3px solid #2a1610;cursor:pointer;color:#2a1610;background:#fff;pointer-events:auto;box-shadow:0 4px 0 #2a1610;position:relative}
button.leave{background:#ff9d2e}
button:hover{filter:brightness(1.06)}
button:active{top:3px;box-shadow:0 1px 0 #2a1610}
button:focus-visible{outline:4px solid #0a66c2;outline-offset:3px}
button.tired{background:#e9e2d6}
button:disabled{opacity:.6;cursor:default}
.hint{margin:11px 0 0;font-size:16px;font-weight:600;color:#6a4c3c}
.count{position:absolute;top:14px;left:50%;width:min(230px,30vh);aspect-ratio:1;translate:-50% 0;transition:left .5s ease}
.burst{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 7px 0 #2a161040)}
.count b{position:absolute;inset:0;display:grid;place-items:center;font:900 min(110px,14vh)/1 Impact,"Arial Black",system-ui;color:#d4261c}
@media (prefers-reduced-motion:reduce){.count{transition:none}}
`;
