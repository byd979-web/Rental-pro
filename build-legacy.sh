#!/bin/bash
# Старый браузерлар (машина экрани, эски WebView) учун index.html нинг ES2017 нусхасини ясайди: legacy.html + legacy/*.js
# Ишлатиш: ./build-legacy.sh   (ҳар деплойдан олдин, esbuild керак: npm i esbuild в /tmp/esb)
set -e
cd "$(dirname "$0")"
ESB=/tmp/esb/node_modules/.bin/esbuild
[ -x "$ESB" ] || { mkdir -p /tmp/esb && (cd /tmp/esb && npm i esbuild --silent); }
mkdir -p legacy
for f in config.js backend.js report.js notif.js camera.js nav.js cardbar.js paycf.js paystatus.js vendor/supabase.js; do
  $ESB $f --target=chrome61 --log-level=error --outfile=legacy/$(basename $f)
done
python3 - <<'PY'
import re,subprocess,os
s=open('index.html',encoding='utf-8').read()
s=re.sub(r'<script>\s*if\(!Promise\.allSettled\)',lambda m:m.group(0),s)
# local external scripts -> legacy/
s=re.sub(r'<script src="(?:vendor/)?(config|supabase|backend|report|notif|camera|nav|cardbar|paycf|paystatus)\.js',lambda m:'<script src="legacy/'+m.group(1)+'.js',s)
def tr(m):
    body=m.group(1)
    if len(body)<40: return m.group(0)
    open('/tmp/esb/_i.js','w',encoding='utf-8').write(body)
    r=subprocess.run(['/tmp/esb/node_modules/.bin/esbuild','/tmp/esb/_i.js','--target=chrome61','--log-level=error'],capture_output=True,text=True)
    if r.returncode: print('ERR',r.stderr[:300]); return m.group(0)
    return '<script>'+r.stdout.replace('</script','<\\/script')+'</script>'
s=re.sub(r'<script>(.*?)</script>',tr,s,flags=re.S)
s=s.replace('<head>','<head>\n<!-- legacy build: ./build-legacy.sh -->',1)
open('legacy.html','w',encoding='utf-8').write(s)
print('ok',len(s))
PY
