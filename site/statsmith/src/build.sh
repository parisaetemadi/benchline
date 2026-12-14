cd /home/user/site/statsmith
sed 's#^if(typeof module.*##' engine.js > /tmp/sm_eng.js
{ cat head.html; cat /tmp/sm_eng.js ui1.js ui2.js ui3.js ui4.js ui5.js ui7.js ui8.js ui9.js ui10.js ui6.js; echo '</script></body></html>'; } > index.html
