export const WORKSPACE_STYLE = `
:root{
 color-scheme:light dark;
 --bg:var(--color-background-primary,light-dark(#fff,#171717));
 --fg:var(--color-text-primary,light-dark(#1c1712,#f7f4ee));
 --muted:var(--color-text-secondary,light-dark(#605b56,#bab7b2));
 --line:color-mix(in srgb,var(--fg) 15%,transparent);
 --surface:var(--color-background-secondary,light-dark(#f6f3ef,#262626));
 --accent:light-dark(#a8431a,#ec8a58);--fill:light-dark(#b4491c,#ec8a58);
 --on:light-dark(#fff,#0c0b0a);--prior:light-dark(#8b919b,#646e7e);
 font:15px/1.45 var(--font-sans,Inter,system-ui,sans-serif);
 font-variant-numeric:tabular-nums;
}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg)}
main{max-width:1080px;margin:auto;padding:clamp(14px,3vw,32px);overflow-wrap:anywhere}
h1,h2,p,ul{margin:0}
h1{font-size:clamp(23px,3.4vw,34px);line-height:1.12;letter-spacing:-.035em;font-weight:650;text-wrap:balance}
h2{font-size:19px;letter-spacing:-.025em;font-weight:600}
p,small{color:var(--muted)}
p{max-width:65ch;margin-block:8px}
p:empty{display:none}
button,select,summary{font:inherit;color:inherit;background:transparent;border:0;min-height:44px;cursor:pointer;padding:0;font-weight:550}
button,select{border-radius:9px;max-width:100%}
button{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding-inline:14px}
button:hover{background:var(--surface)}
button:disabled{opacity:.55;cursor:default}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
svg{width:19px;height:19px;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;fill:none;flex:none}
.artist-bar{display:flex;align-items:center;gap:14px}
.artist-bar label{flex:none;color:var(--muted);font-size:14px}
select{min-width:0;max-width:100%;background:var(--bg);font-size:21px;font-weight:600;letter-spacing:-.025em;text-overflow:ellipsis}
nav,.switcher,.measures{display:flex;gap:clamp(12px,4vw,28px);border-bottom:1px solid var(--line)}
nav{margin:12px 0 4px}
nav button,.switcher button,.metric{border-bottom:2px solid transparent;border-radius:0;color:var(--muted);padding:6px 0}
button[aria-pressed=true]:not(.day){color:var(--accent);border-color:currentColor}
#content:not(:has(.release)),.release:not(:has(.with-preview)){max-width:720px;margin:auto}
.rows{list-style:none;padding:0}
.rows li{border-bottom:1px solid var(--line)}
.row{width:100%;display:grid;grid-template-columns:auto 1fr auto;gap:14px;padding:14px 4px;text-align:left}
.row strong{font-weight:600;letter-spacing:-.015em;font-size:17px}
.row small{display:block;font-size:14px;font-weight:400}
.row>svg{color:var(--muted)}
.sleeve{width:44px;aspect-ratio:1;background:var(--surface);color:var(--accent);display:grid;place-items:center;border-radius:9px;overflow:hidden;flex:none}
.sleeve img{width:100%;height:100%;object-fit:cover;min-height:0}
.back{color:var(--muted);padding:0;margin:-10px 0 12px;font-size:14px}
.back:before{content:"";width:7px;height:7px;border:solid currentColor;border-width:0 0 1.8px 1.8px;transform:rotate(45deg);margin:0 1px 0 4px}
.identity{display:flex;align-items:center;gap:clamp(14px,2vw,22px);margin-bottom:24px}
.identity .sleeve{width:clamp(76px,12vw,128px);border-radius:12px}
.identity svg{width:40%;height:40%}
.identity p{margin:5px 0 2px;font-size:clamp(16px,2vw,19px);letter-spacing:-.015em;color:var(--fg)}
.identity small{font-size:14px}
.with-preview{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,38%);column-gap:clamp(30px,5vw,60px);grid-template-rows:auto 1fr;align-items:start}
.fan-preview{grid-column:2;grid-row:1/3}
.fan-preview>div{max-width:428px;border-radius:14px;margin:12px auto;overflow:hidden;contain:paint}
.fan-preview>p,.period,.legend,.readout,summary{font-size:14px}
.switcher{display:none}
.period{margin:0 0 6px}
.warning{font-size:14px}
.measures{gap:clamp(12px,3vw,24px);font-size:14px}
.metric{line-height:1.2}
.reading{margin:18px 0 10px;display:flex;flex-wrap:wrap;align-items:baseline;gap:5px 9px}
.reading strong{font-size:clamp(36px,5vw,48px);font-weight:620;letter-spacing:-.04em;line-height:1.1}
.unit{font-size:20px;letter-spacing:-.025em;font-weight:550}
.change{color:var(--muted);font-size:14px}
.legend{display:flex;gap:18px;flex-wrap:wrap;color:var(--muted)}
.legend span{display:flex;align-items:center;gap:7px}
.legend span:before{content:"";width:10px;height:10px;border-radius:2px;background:var(--fill)}
.legend .before:before{background:var(--prior)}
.plot{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px;margin:18px 0 8px}
.day{display:block;min-width:0;padding:6px 0;color:var(--muted);font-weight:450;font-size:13px}
.pair{display:flex;align-items:end;justify-content:center;gap:3px;height:clamp(95px,16vw,146px);border-bottom:1px solid var(--line);margin-bottom:6px}
.bar,.gap{width:min(35%,22px);min-height:2px;border-radius:3px 3px 0 0;background:var(--prior)}
.bar:last-child{background:var(--fill)}
.gap{background:none}
.day[aria-pressed=true]{color:var(--fg);background:var(--surface);font-weight:650}
.readout{white-space:pre-wrap}
.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}
.actions button{border:1px solid var(--line);font-size:14px}
.actions [data-focus=share]{background:var(--fill);color:var(--on);border:0}
.actions [data-focus=share]:hover{filter:brightness(1.08)}
.columns .actions [data-focus=share]{background:var(--surface);color:var(--fg)}
summary{padding-top:12px;color:var(--muted);width:fit-content}
.url{user-select:all;margin:0}
@media(max-width:760px){
 .with-preview{display:block}.fan-preview h2{display:none}
 .switcher{display:flex;margin-bottom:16px}
 .with-preview:not(.show-fan) .fan-preview,.show-fan>div:not(.identity,.switcher){display:none}
 .identity{margin-bottom:12px}.back{margin-bottom:6px}
 .actions button{padding-inline:10px}
}
@media(max-width:480px){
 .change{flex-basis:100%}.actions{gap:6px}.actions button{flex:auto}
 .measures{gap:14px}.weekday{font-size:12px}
}
::selection{background:var(--fg);color:var(--bg)}
`;
