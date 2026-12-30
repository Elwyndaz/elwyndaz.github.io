# Facit ur svensk Excel åt check_formler.js --excel. Osparad arbetsbok, rör ingen bok som redan är öppen.
param([string]$In, [string]$Ut)
$ErrorActionPreference = 'Stop'
$fall = [IO.File]::ReadAllText($In) | ConvertFrom-Json
$us = [Globalization.CultureInfo]'en-US'
$x = New-Object -ComObject Excel.Application
try {
  $x.EnableSound = $false; $x.DisplayAlerts = $false
  if ($x.LanguageSettings.LanguageID(2) -ne 1053) { throw 'Excel är inte på svenska' }
  $bok = $x.Workbooks.Add(); $blad = $bok.Worksheets.Item(1)
  foreach ($n in 'Priser', 'My, sheet') { $bok.Worksheets.Add([Type]::Missing, $bok.Worksheets.Item($bok.Worksheets.Count)).Name = $n }
  $blad.Range('A1').Value2 = 46000.60127
  $blad.Range('A30').Value2 = 'N'; $blad.Range('B30').Value2 = 'Pris, kr'; $blad.Range('A31').Value2 = 1; $blad.Range('B31').Value2 = 2
  $tabell = $blad.ListObjects.Add(1, $blad.Range('A30:B31'), $null, 1); $tabell.Name = 'T'; $tabell.ShowTotals = $true
  $cell = $blad.Range('H20'); $cell.ColumnWidth = 60
  # En formel Excel inte godtar blir en rad i svaret, så att checken visar vilken.
  $svar = @{
    bygge = $x.Build
    formler = @($fall.formler | ForEach-Object { try { $cell.Formula2 = $_; [string]$cell.Formula2Local } catch { 'godtas inte av Excel' }; [void]$cell.Clear(); $cell.ColumnWidth = 60 })
    text = @($fall.text | ForEach-Object { try { $cell.Formula2Local = $_; [string]$cell.Text } catch { 'godtas inte av Excel' } })
    # NumberFormat går via anroparens språk, därför en-US uttryckligen.
    format = @($fall.format | ForEach-Object { try { [void]$cell.GetType().InvokeMember('NumberFormat', 'SetProperty', $null, $cell, @([string]$_), $us); [string]$cell.NumberFormatLocal } catch { 'godtas inte av Excel' } })
  }
  [IO.File]::WriteAllText($Ut, ($svar | ConvertTo-Json -Depth 3))
} finally {
  if ($bok) { $bok.Close($false) }
  $x.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)
}
