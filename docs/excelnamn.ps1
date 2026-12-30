# Bygger tabellen i excel-formler.html ur installerad svensk Excel.
# Kör: powershell -NoProfile -ExecutionPolicy Bypass -File docs/excelnamn.ps1
# Engelska namn kommer från Microsofts lista, de svenska läses ur Excel (Formula2 in, Formula2Local ut)
# i en osparad arbetsbok. Filen är UTF-8 med BOM, annars förvanskar PowerShell 5.1 å, ä och ö.
$ErrorActionPreference = 'Stop'; [Console]::OutputEncoding = [Text.Encoding]::UTF8
$sida = Join-Path (Split-Path $PSScriptRoot) 'excel-formler.html'
$ms = (Invoke-WebRequest -UseBasicParsing 'https://support.microsoft.com/en-us/excel/excel-functions-alphabetical').Content
# "FIND, FINDB functions" är två namn i en länk. Ensamma bokstäver är sidans register, utom N och T.
# IMPORTCSV och IMPORTTEXT finns i Excel men inte i listan.
$namn = @([regex]::Matches($ms, '<a [^>]*>\s*([A-Z][A-Z0-9., ]*?)(?: functions?)?\s*</a>') | ForEach-Object { $_.Groups[1].Value -split ', *' } |
  Where-Object { $_ -match '^([A-Z][A-Z0-9.]+|N|T)$' }) + 'IMPORTCSV', 'IMPORTTEXT' | Sort-Object -Unique
if ($namn.Count -lt 500) { throw "Bara $($namn.Count) namn i Microsofts lista, sidan har nog byggts om" }

$x = New-Object -ComObject Excel.Application
$rader = @(); $utan = @()
try {
  $x.EnableSound = $false; $x.DisplayAlerts = $false
  if ($x.LanguageSettings.LanguageID(2) -ne 1053) { throw 'Excel är inte på svenska' }
  $bok = $x.Workbooks.Add(); $cell = $bok.Worksheets.Item(1).Range('H20'); $cell.ColumnWidth = 60
  foreach ($n in $namn) {
    $lokalt = $null; $okand = $false
    for ($k = 0; $k -le 8 -and -not $lokalt; $k++) {
      try {
        $cell.Formula2 = if ($n -eq 'LET') { '=LET(x,1,x)' } else { "=$n(" + ((@('A1') * $k) -join ',') + ')' }
        if ($cell.Formula2Local -match '^=([^(]+)\(') { $lokalt = $Matches[1] }
        # Ett namn Excel inte känner till godtas också, oförändrat, men ger #NAMN?.
        $okand = $cell.Text -eq '#NAMN?'
      } catch {}
    }
    if (-not $lokalt -or $okand) { $utan += $n } else { $rader += "          <tr><td>$n</td><td>$lokalt</td></tr>" }
  }
  $bygge = $x.Build
} finally {
  if ($bok) { $bok.Close($false) }
  $x.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)
}

$html = [IO.File]::ReadAllText($sida)
$ny = [regex]::Replace($html, '(?s)(<tbody id="namn">\r?\n).*?(        </tbody>)', { param($m) $m.Groups[1].Value + ($rader -join "`n") + "`n" + $m.Groups[2].Value })
[IO.File]::WriteAllText($sida, $ny, (New-Object Text.UTF8Encoding $false))
"$($rader.Count) namn skrivna, Excel bygge $bygge. Utan svenskt namn i Excel: $($utan -join ', ')"
"Ändra antal och datum i sidans text om de är andra än förut."
