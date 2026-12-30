// Provar översättaren på excel-formler.html mot en tabell med formler, åt båda hållen.
//
// Kör:  node check_formler.js            regler och alla namnpar, på en sekund
//       node check_formler.js --excel    dessutom mot installerad svensk Excel (docs/excel_facit.ps1)
// Ger:  ett verdict och exit 1 med bara det som skiljer.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { oversatt, formatkod } = require('./excel-formler.js');

const par = [...fs.readFileSync(path.join(__dirname, 'excel-formler.html'), 'utf8')
  .matchAll(/<tr><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)].map(m => [m[1], m[2]]);
const fel = [];
const lika = (namn, fick, ska) => { if (fick !== ska) fel.push(`  ${namn}\n    ska   ${ska}\n    fick  ${fick}`); };

// Engelska in, svenska ut, och tillbaka. Alla de här jämförs tecken för tecken med Excel.
const BADA = [
  ['=IFERROR(VLOOKUP(A2,Priser!$A$2:$C$50,2,FALSE),"saknas")', '=OMFEL(LETARAD(A2;Priser!$A$2:$C$50;2;FALSKT);"saknas")'],
  ['=SUMIFS(C:C,A:A,"a,b",B:B,">=1.5")', '=SUMMA.OMF(C:C;A:A;"a,b";B:B;">=1.5")'],
  ['=ROUND(A1*1.25,2)', '=AVRUNDA(A1*1,25;2)'],
  ['=SUM(1,5)', '=SUMMA(1;5)'],
  ['=SUM(1.5,2)', '=SUMMA(1,5;2)'],
  ['=SUM({1,2;3,4.5})', '=SUMMA({1\\2;3\\4,5})'],
  ['=SUM({1,2,3})', '=SUMMA({1\\2\\3})'],
  ['=OR({TRUE,FALSE})', '=ELLER({SANT\\FALSKT})'],
  ["=SUM('My, sheet'!A1:A3,1)", "=SUMMA('My, sheet'!A1:A3;1)"],
  ['=SUM(T[N])', '=SUMMA(T[N])'],
  ['=ROWS(T[#All])', '=RADER(T[#Alla])'],
  ['=COUNTA(T[[#Headers],[N]])', '=ANTALV(T[[#Rubriker];[N]])'],
  ['=T[[#Totals],[N]]', '=T[[#Summor];[N]]'],
  ['=ROWS(T[[#Headers],[#Data],[Pris, kr]])', '=RADER(T[[#Rubriker];[#Data];[Pris, kr]])'],
  ['=LET(sum,1.5,sum*2)', '=LET(sum;1,5;sum*2)'],
  ['=LET(f,LAMBDA(x,x+1),f(2))', '=LET(f;LAMBDA(x;x+1);f(2))'],
  ['=LAMBDA(x,x+1)(2)', '=LAMBDA(x;x+1)(2)'],
  ['=GROUPBY(A1:A3,B1:B3,SUM)', '=GRUPPERAEFTER(A1:A3;B1:B3;SUMMA)'],
  ['=GROUPBY(A1:A3,B1:B3,HSTACK(SUM,AVERAGE))', '=GRUPPERAEFTER(A1:A3;B1:B3;HSTACK(SUMMA;MEDEL))'],
  ['=BYROW(A1:B2,SUM)', '=BYROW(A1:B2;SUMMA)'],
  ['=MAP(A1:B2,LAMBDA(x,IF(x>1,x,0)))', '=MAP(A1:B2;LAMBDA(x;OM(x>1;x;0)))'],
  ['=IF(ISNA(A1),#N/A,#DIV/0!)', '=OM(ÄRSAKNAD(A1);#SAKNAS!;#DIVISION/0!)'],
  ['=IF(A1=#VALUE!,#REF!,#NAME?)', '=OM(A1=#VÄRDEFEL!;#REFERENS!;#NAMN?)'],
  ['=IF(A1=#NUM!,#NULL!,#GETTING_DATA)', '=OM(A1=#OGILTIGT!;#SKÄRNING!;#HÄMTAR_DATA)'],
  ['=SUM(A1#)', '=SUMMA(A1#)'],
  ['=SUM(A:A,(A1:A2,B1))', '=SUMMA(A:A;(A1:A2;B1))'],
  ['=SUM(A1:B2 B1:C2)', '=SUMMA(A1:B2 B1:C2)'],
  ['=IF(A1,,2)', '=OM(A1;;2)'],
  ['=IF(A1>0, "ja, ""kanske""", "nej")', '=OM(A1>0; "ja, ""kanske"""; "nej")'],
  ['=DATEDIF(A1,B1,"Y")', '=DATEDIF(A1;B1;"Y")'],
  ['=TEXTSPLIT("a,b",",")', '=DELATEXT("a,b";",")'],
  ['=NETWORKDAYS.INTL(A1,A2,1)', '=NETTOARBETSDAGAR.INT(A1;A2;1)'],
  ['=XLOOKUP(A1,A2:A5,B2:B5,"",0,-1)', '=XLETAUPP(A1;A2:A5;B2:B5;"";0;-1)'],
  ['=TRUE()=TRUE', '=SANT()=SANT'],
];
for (const [en, sv] of BADA) {
  lika('en>sv ' + en, oversatt(en, par).text, sv);
  lika('sv>en ' + sv, oversatt(sv, par).text, en);
}

// Bara åt ett håll: reparerad inklistring, skrivfel, blandade språk. [in, ut, riktning]
const ENKLA = [
  ['', ''], ['hej', 'hej'], ['VLOOKUP(A1,B:C,2,0)', 'LETARAD(A1;B:C;2;0)'],
  ['=_xlfn.XLOOKUP(A1,A2:A5,B2:B5)', '=XLETAUPP(A1;A2:A5;B2:B5)'],
  ['=_xlfn._xlws.SORT(A1:A9)', '=SORTERA(A1:A9)'],
  ['=_xlfn.LET(_xlpm.x,1,_xlpm.x)', '=LET(x;1;x)'],
  ['=IF(A1=“ja”,“”,”nej”)', '=OM(A1="ja";"";"nej")'],
  ['=SUM(‘My, sheet’!A1,2)', "=SUMMA('My, sheet'!A1;2)"],
  ['=vlookup(a1,b:c,2,false)', '=LETARAD(a1;b:c;2;FALSKT)'],
  ['=SUM (A1,2)', '=SUMMA(A1;2)'],
  // Det som följer med från chatten eller guiden. Excel tar emot alla fyra som text i stället för formel.
  ['```excel\n=SUM(A1,1.5)\n```', '=SUMMA(A1;1,5)'], ['`=SUM(A1,2)`', '=SUMMA(A1;2)'], [' =SUM(A1,2)\n', '=SUMMA(A1;2)'],
  ['{=SUM(IF(A1:A3>1,B1:B3,{1,2}))}', '=SUMMA(OM(A1:A3>1;B1:B3;{1\\2}))'],
  ['=IF(\n  A1>1,\n  SUM(B:B)\n)', '=OM(\n  A1>1;\n  SUMMA(B:B)\n)'],
  ['=SUM(T[[#This Row],[N]])', '=SUMMA(T[[#Denna rad];[N]])'],
  ["=SUM(T[[a'],'[#All']]],1)", "=SUMMA(T[[a'],'[#All']]];1)"],
  ['=SUM(A1;A2)', '=SUMMA(A1;A2)'], ['=SUM(1,5;2)', '=SUMMA(1,5;2)'], ['=IF(A1>1.5;1;0)', '=OM(A1>1,5;1;0)'],
  ['=SUMMA(1,5)', '=SUM(1.5)'], ['=A1*1,5', '=A1*1.5'], ['=SUMMA(A1,A2)', '=SUM(A1,A2)'],
  ['=SUMMA(A1;A2)', '=SUMMA(A1;A2)', 'sv'], ['=SUM(A1,A2)', '=SUM(A1,A2)', 'en'],
  ['=OM(VLOOKUP(A1;B:C;2;0)>1;IFERROR(A1;0);0)', '=OM(LETARAD(A1;B:C;2;0)>1;OMFEL(A1;0);0)'],
  ['=FOO(A1,SUM(B1,1))', '=FOO(A1;SUMMA(B1;1))'],
  ['=IF(A1>1,"ja', '=OM(A1>1;"ja'], ['=SUM((A1', '=SUMMA((A1'], ['=T[[#All],[a', '=T[[#Alla];[a'], ["='abc", "='abc"], ['=)))', '=)))'],
  ['=TEXT(A1;"yyyy-mm-dd")', '=TEXT(A1;"ÅÅÅÅ-MM-DD")'], ['=TEXT(A1;"0,00")', '=TEXT(A1,"0.00")'],
  ['=TEXT(A1;"0,00")', '=TEXT(A1;"0,00")', 'sv'], ['=TEXT(A1;"åååå-MM-DD")', '=TEXT(A1,"yyyy-mm-dd")'],
  ['=TEXT(A1;"ÅÅÅÅ-MM-DD tt:mm")', '=TEXT(A1,"yyyy-mm-dd hh:mm")'], ['=TEXT(A1;"# ##0,00 ""kr""")', '=TEXT(A1,"#,##0.00 ""kr""")'],
];
for (const [inn, ut, riktning] of ENKLA) lika(`${riktning || 'auto'} ${inn}`, oversatt(inn, par, riktning).text, ut);
lika('okänt namn', oversatt('=FOO(A1,LET(f,LAMBDA(x,x),f(1)),SUM(1,2))', par).okanda.join(), 'FOO');
lika('okänt, redan svenskt', oversatt('=OM(A1;1)', par, 'sv').okanda.join(), '');
lika('format ur cell', String(oversatt('=TEXT(A1,B1)', par).formatRef), 'true');
lika('decimalkomma', String(oversatt('=SUMMA(1,5)', par).decimal), 'true');

// TEXT: Excel översätter inte koden, så här jämförs det som visas. A1 = 2025-12-09 14:25:49,728
const TEXT = [
  ['=TEXT(A1,"yyyy-mm-dd")', '2025-12-09'], ['=TEXT(A1,"hh:mm")', '14:25'], ['=TEXT(A1,"h:mm AM/PM")', '2:25 PM'],
  ['=TEXT(A1,"dddd d mmmm yyyy")', 'tisdag 9 december 2025'], ['=TEXT(A1,"yyyy-mm-dd hh:mm:ss")', '2025-12-09 14:25:50'],
  ['=TEXT(A1,"mm:ss.000")', '25:49,728'], ['=TEXT(A1,"[h]:mm")', '1104014:25'], ['=TEXT(A1,"d/m/yyyy")', '9/12/2025'], ['=TEXT(A1,"yyyy ""vecka""")', '2025 vecka'],
  ['=TEXT(1234567.891,"#,##0.00")', '1 234 567,89'], ['=TEXT(1234567.891,"#,##0 ""kr""")', '1 234 568 kr'], ['=TEXT(1234567.891,"#,##0 ""st""")', '1 234 568 st'],
  ['=TEXT(1234567.891,"0.0,,""M""")', '1,2M'], ['=TEXT(1234567.891,"#,##0.0,")', '1 234,6'], ['=TEXT(1234.5,"0.00")', '1234,50'],
  ['=TEXT(0.256,"0.0%")', '25,6%'], ['=TEXT(0.256,"0 %")', '26 %'], ['=TEXT(0.25,"# ?/?")', ' 1/4'], ['=TEXT(1234.5,"General")', '1234,5'],
  ['=TEXT(-1234.5,"#,##0.00;[Red]-#,##0.00")', '-1 234,50'], ['=TEXT(A1,"mmm d, yyyy")', 'dec 9, 2025'], ['=TEXT(7,"000")', '007'],
];
// Samma koder som cellformat: där översätter Excel själv (NumberFormatLocal).
const FORMAT = ['yyyy-mm-dd', 'yy-m-d', 'dddd d mmmm yyyy', 'mmm d, yyyy', 'd.m.yyyy', 'yyyymmdd', 'yyyy-mm-dd hh:mm', 'hh:mm:ss', 'h:mm AM/PM', '[h]:mm', '[mm]:ss',
  'mm:ss.0', 'hh:mm:ss.000', 'hh"h" mm"m"', 'mmmmm', '0.00', '#,##0', '#,##0.00', '#,##0.00;[Red]-#,##0.00', '[Black]0;[Blue]0;[Cyan]0', '[Green]0;[Magenta]0;[White]0',
  '[Yellow]0;[Color3]0;[Color10]0', '[>=1000]#,##0;0.0', '0.0,', '0.0,,"M"', '#,##0.0,', '0.0%', '0.00E+00', 'General;-General', '"yyyy" yyyy', '\\d yyyy', '000-00',
  '[$-409]mmmm d, yyyy', 'yyyy"-Q"', '0.', 's.00', '00,000', '@'];
const SVFORMAT = ['ÅÅÅÅ-MM-DD', 'ÅÅ-M-D', 'DDDD D MMMM ÅÅÅÅ', 'MMM D, ÅÅÅÅ', 'D.M.ÅÅÅÅ', 'ÅÅÅÅMMDD', 'ÅÅÅÅ-MM-DD tt:mm', 'tt:mm:ss', 't:mm AM/PM', '[t]:mm', '[mm]:ss',
  'mm:ss,0', 'tt:mm:ss,000', 'tt"h" mm"m"', 'MMMMM', '0,00', '# ##0', '# ##0,00', '# ##0,00;[Röd]-# ##0,00', '[Svart]0;[Blå]0;[Cyanblå]0', '[Grön]0;[Magenta]0;[Vit]0',
  '[Gul]0;[Färg3]0;[Färg10]0', '[>=1000]# ##0;0,0', '0,0 ', '0,0  "M"', '# ##0,0 ', '0,0%', '0,00E+00', 'Standard;-Standard', '"yyyy" ÅÅÅÅ', '\\d ÅÅÅÅ', '000-00',
  '[$-409]MMMM D, ÅÅÅÅ', 'ÅÅÅÅ"-Q"', '0,', 's,00', '00 000', '@'];
FORMAT.forEach((f, i) => {
  lika('format en>sv ' + f, formatkod(f, true, false), SVFORMAT[i]);
  lika('format sv>en ' + SVFORMAT[i], formatkod(SVFORMAT[i], false, true), f);
});

// Alla namn: unika åt båda hållen, inget svenskt namn är en annan engelsk funktion, och fram och tillbaka.
if (par.length < 500) fel.push(`  bara ${par.length} namn i tabellen`);
for (const k of [0, 1]) if (new Set(par.map(p => p[k])).size !== par.length) fel.push(`  dubblett i spalt ${k + 1}`);
for (const [en, sv] of par) {
  if (en !== sv && par.some(p => p[0] === sv)) fel.push(`  ${sv} är också en annan engelsk funktion`);
  lika(en, oversatt(`=${en}(A1,2)`, par, 'sv').text, `=${sv}(A1;2)`);
  lika(sv, oversatt(`=${sv}(A1;2)`, par, 'en').text, `=${en}(A1,2)`);
}

// 8 192 tecken är Excels gräns: ska gå på ett ögonblick, också när inget är avslutat.
for (const lang of ['=' + 'SUM(A1,1.5)+'.repeat(682), '=' + 'IF('.repeat(2730), '="' + '""'.repeat(4000), '=“' + 'x"'.repeat(4000), '=' + '['.repeat(8000), '=T' + "'[".repeat(4000), '=' + 'TEXT(A1,"y",'.repeat(680)]) {
  const t = Date.now();
  oversatt(lang, par);
  if (Date.now() - t > 200) fel.push(`  ${lang.slice(0, 20)}... (${lang.length} tecken) tog ${Date.now() - t} ms`);
}

let excel = '';
if (process.argv.includes('--excel')) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'formler-'));
  const inn = path.join(dir, 'in.json'), ut = path.join(dir, 'ut.json');
  fs.writeFileSync(inn, JSON.stringify({ formler: BADA.map(b => b[0]), text: TEXT.map(t => oversatt(t[0], par, 'sv').text), format: FORMAT }));
  require('child_process').execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'docs/excel_facit.ps1'), inn, ut], { stdio: 'inherit', timeout: 120000 });
  const facit = JSON.parse(fs.readFileSync(ut, 'utf8').replace(/^\ufeff/, ''));
  fs.rmSync(dir, { recursive: true });
  BADA.forEach((b, i) => lika('Excel ' + b[0], oversatt(b[0], par).text, facit.formler[i]));
  TEXT.forEach((t, i) => lika('Excel visar ' + oversatt(t[0], par, 'sv').text, facit.text[i].replace(/\u00a0/g, ' '), t[1]));
  FORMAT.forEach((f, i) => lika('Excel cellformat ' + f, formatkod(f, true, false), facit.format[i].replace(/\u00a0/g, ' ')));
  excel = `, och Excel bygge ${facit.bygge} säger samma sak om ${BADA.length} formler, ${TEXT.length} TEXT och ${FORMAT.length} format`;
}

if (fel.length) {
  console.log(`FEL formler, ${fel.length} fynd:\n${fel.join('\n')}`);
  process.exit(1);
}
console.log(`OK ${BADA.length * 2 + ENKLA.length} formler, ${FORMAT.length * 2} format, ${par.length} namnpar fram och tillbaka${excel}`);
