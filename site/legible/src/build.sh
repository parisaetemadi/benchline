#!/bin/sh
cd "$(dirname "$0")"
sed 's#^if(typeof module.*##' qr.js > /tmp/lg_qr.js
{ cat head.html; cat /tmp/lg_qr.js model.js poster.js check.js ui.js; echo '</script></body></html>'; } > index.html
