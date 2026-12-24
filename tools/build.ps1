# Combines code and styles into one readable HTML file: powershell -File tools/build.ps1
# No minifying or obfuscation. The code runs in a closed scope and exposes nothing outside.
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$html = [IO.File]::ReadAllText("$root\index.html")
$css = [IO.File]::ReadAllText("$root\css\style.css")
$js = New-Object Text.StringBuilder
[void]$js.AppendLine("<script>`n(() => {`n'use strict';`nconst ISTILA = {};")
foreach ($m in [regex]::Matches($html, '<script src="([^"]+)"></script>')) {
  $p = $m.Groups[1].Value
  [void]$js.AppendLine("`n/* ===== $p ===== */")
  [void]$js.AppendLine([IO.File]::ReadAllText((Join-Path $root $p)))
}
[void]$js.AppendLine("})();`n</script>")
$html = $html.Replace('<link rel="stylesheet" href="css/style.css">', "<style>`n$css</style>").Replace("script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'", "script-src 'unsafe-inline'; style-src 'unsafe-inline'")
$start = $html.IndexOf('<script>const ISTILA'); $end = $html.LastIndexOf('</script>') + 9
$html = $html.Substring(0, $start) + $js.ToString() + $html.Substring($end)
New-Item -ItemType Directory -Force "$root\dist" | Out-Null
[IO.File]::WriteAllText("$root\dist\istila.html", $html, (New-Object Text.UTF8Encoding $false))
Write-Host ("dist/istila.html  {0:N0} KB" -f ((Get-Item "$root\dist\istila.html").Length / 1KB))
# The iPhone project bundles the same file
Copy-Item "$root\dist\istila.html" "$root\ios\Istila\istila.html" -Force
