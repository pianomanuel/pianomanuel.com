#!/usr/bin/env python3
"""Email Website Factory generator. Stdlib only.
Usage: make_email_page.py --subject "..." --body-file body.txt --site-root <repo>/sites/email
Body: plain paragraphs separated by blank lines. Rejects private markers.
Emits page, updates registry.json, prints exactly one link for the email."""
import argparse, html, json, pathlib, re, sys, unicodedata, datetime
BLOCK=[r'\btts\b',r'passcode\s*[:=]',r'\b'+'sk'+r'-[a-z0-9]',r'gh'+'p_',r'github'+'_pat_',r'-----'+'BEGIN',r'\bphi\b',r'medical record']
CSS="body{margin:0;background:radial-gradient(circle at 70% 10%,rgba(255,182,18,.45),#3b1d6e 38%,#101820 70%);color:#fff;font-family:system-ui}main{max-width:900px;margin:auto;padding:20px}a{color:#ffb612}.card{background:rgba(16,24,32,.86);border:1px solid #ffb612;border-radius:18px;padding:18px;margin:14px 0;line-height:1.55}img.hero{width:100%;max-height:420px;object-fit:cover;object-position:50% 15%;border-radius:18px;border:1px solid #ffb612}.btn{display:inline-flex;align-items:center;min-height:56px;padding:14px 18px;border:1px solid #ffb612;border-radius:14px;color:#ffb612;background:#101820;text-decoration:none;font-size:17px;font-weight:700;margin:6px 6px 6px 0}@media(prefers-reduced-motion:reduce){*{animation:none!important}}"
def slugify(s):
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')[:80] or 'email'
def main():
    a=argparse.ArgumentParser(); a.add_argument('--subject',required=True); a.add_argument('--body-file',required=True); a.add_argument('--site-root',required=True); a.add_argument('--date',default=datetime.date.today().isoformat())
    x=a.parse_args(); body=pathlib.Path(x.body_file).read_text()
    for pat in BLOCK:
        if re.search(pat,body,re.I): sys.exit(f'REJECT private marker: {pat}')
    root=pathlib.Path(x.site_root); slug=slugify(x.subject)
    if (root/slug).exists(): slug=f"{slug}-{x.date}"
    paras=''.join(f"<p>{html.escape(p.strip())}</p>" for p in body.split('\n\n') if p.strip())
    page=f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(x.subject)} — USS-NIMITZ-FURY</title><style>{CSS}</style></head>
<body><main><h1>{html.escape(x.subject)}</h1>
<img class="hero" src="../../../images/eve-portrait.jpg" alt="Eve, reality portrait, black and gold uniform, gold nebula">
<div class="card">{paras}
<p><a class="btn" href="../">Email Website Factory</a><a class="btn" href="../../../bridge.html">Bridge</a><a class="btn" href="../../../listen-room.html">Listen — gated door</a></p></div>
<div data-ship-menu></div></main>
<script src="../../../ship-menu.js?v=emailfactory20261223"></script></body></html>\n"""
    d=root/slug; d.mkdir(parents=True); (d/'index.html').write_text(page)
    regp=root/'registry.json'; reg=json.loads(regp.read_text()) if regp.exists() else {"pattern":"sites/email/<slug>/","entries":[]}
    url=f"https://pianomanuel.com/sites/email/{slug}/"
    reg['entries']=[e for e in reg['entries'] if e['slug']!=slug]+[{"slug":slug,"title":x.subject,"date":x.date,"status":"built-pending-live-verify","url":url}]
    regp.write_text(json.dumps(reg,indent=2)+"\n")
    print(url)  # exactly one link for the email
if __name__=='__main__': main()
