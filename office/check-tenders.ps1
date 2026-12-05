# «Контракты ФД» — проверка итогов закупок на офисном компьютере (Россия).
# Раз в час (Планировщик заданий Windows) спрашивает у таблицы «Контракты ФД», какие страницы ЕИС скачать,
# скачивает их с zakupki.gov.ru и отправляет обратно. Разбирает страницы сама таблица.
# Запуск руками:  powershell -ExecutionPolicy Bypass -File check-tenders.ps1 -Setup   (настройка и проверка)
param([switch]$Setup)

$ErrorActionPreference = 'Stop'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}
$Dir = Split-Path -Parent $MyInvocation.MyCommand.Path
$LogFile = Join-Path $Dir 'log.txt'
$CfgFile = Join-Path $Dir 'settings.txt'
$DefaultUrl = 'https://script.google.com/macros/s/AKfycby98VTpAcy8jqwAdFDiTrdCChz0oHVUrVC6Dde69xTjpSmivxXo4dS7rKdu66X0rzC2Pg/exec'
$UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function Log([string]$m) {
  $line = (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + '  ' + $m
  try {
    Add-Content -Path $LogFile -Value $line -Encoding UTF8
    $all = @(Get-Content -Path $LogFile -Encoding UTF8)
    if ($all.Count -gt 3000) { $all[-2000..-1] | Set-Content -Path $LogFile -Encoding UTF8 }
  } catch {}
  Write-Host $line
}

function Read-Cfg {
  $c = @{ URL = $DefaultUrl; PASS = '' }
  if (Test-Path $CfgFile) {
    Get-Content -Path $CfgFile -Encoding UTF8 | ForEach-Object {
      if ($_ -match '^\s*(URL|PASS)\s*=\s*(.*?)\s*$') { $c[$Matches[1]] = $Matches[2] }
    }
  }
  return $c
}

function Api([hashtable]$h) {
  $h.pass = $script:Cfg.PASS
  $json = ConvertTo-Json -InputObject $h -Compress -Depth 5
  $wc = New-Object Net.WebClient
  $wc.Headers['Content-Type'] = 'text/plain; charset=utf-8'
  $res = $wc.UploadData($script:Cfg.URL, 'POST', [Text.Encoding]::UTF8.GetBytes($json))
  $txt = [Text.Encoding]::UTF8.GetString($res)
  if ($txt -notmatch '^\s*\{') { throw 'Таблица ответила не так, как ждали (проверьте адрес скрипта).' }
  return ($txt | ConvertFrom-Json)
}

function Get-Eis([string]$url) {
  $req = [Net.HttpWebRequest]::Create($url)
  $req.UserAgent = $UA
  $req.Accept = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
  $req.Headers.Add('Accept-Language', 'ru-RU,ru;q=0.9')
  $req.Timeout = 90000
  $req.AutomaticDecompression = [Net.DecompressionMethods]::GZip -bor [Net.DecompressionMethods]::Deflate
  $code = 0
  try { $resp = $req.GetResponse(); $code = [int]$resp.StatusCode }
  catch [Net.WebException] {
    $resp = $_.Exception.Response
    if (-not $resp) { throw }
    $code = [int]$resp.StatusCode
  }
  $sr = New-Object IO.StreamReader($resp.GetResponseStream(), [Text.Encoding]::UTF8)
  $html = $sr.ReadToEnd(); $resp.Close()
  # убираем лишнее, чтобы отправлять меньше
  $html = [regex]::Replace($html, '(?is)<script.*?</script>|<style.*?</style>|<svg.*?</svg>|<!--.*?-->', ' ')
  $html = [regex]::Replace($html, '\s{2,}', ' ')
  return @{ code = $code; html = $html }
}

function Why($e) {
  $m = [string]$e.Exception.Message
  if ($m -match 'SSL|TLS|доверительн|trust|сертификат|certificate') { return 'Windows не доверяет сертификату zakupki.gov.ru — установите российские сертификаты (Госуслуги → «Сертификаты Минцифры») или обновите Windows. (' + $m + ')' }
  if ($m -match 'разрешить имя|could not be resolved|Невозможно соединиться|Unable to connect|timed out|Время ожидания') { return 'Нет связи с сайтом: ' + $m }
  return $m
}

$script:Cfg = Read-Cfg

# ───── настройка и проверка (запускает install.bat) ─────
if ($Setup) {
  Write-Host ''
  Write-Host '=== Контракты ФД: проверка итогов закупок ===' -ForegroundColor Cyan
  Write-Host ''
  $u = Read-Host ('Адрес скрипта таблицы (Enter — оставить ' + $script:Cfg.URL.Substring(0, 50) + '...)')
  if ($u -match '^https://script\.google\.com/.+/exec') { $script:Cfg.URL = $u.Trim() }
  $p = Read-Host 'Пароль страницы frudom.ru/contracts (лист «Настройки» таблицы)'
  if ($p) { $script:Cfg.PASS = $p.Trim() }
  Set-Content -Path $CfgFile -Value @(('URL=' + $script:Cfg.URL), ('PASS=' + $script:Cfg.PASS)) -Encoding UTF8
  Write-Host ''
  try {
    $r = Api @{ a = 'wping' }
    if ($r.ok) { Write-Host ('[OK] Таблица на связи. Закупок в листе «Победители»: ' + $r.n) -ForegroundColor Green }
    elseif ($r.err -eq 'pass') { Write-Host '[!] Неверный пароль. Запустите install.bat ещё раз.' -ForegroundColor Red }
    elseif ($r.err -match 'Неизвестная') { Write-Host '[!] В таблице старый скрипт. Вставьте новый Code.gs и сделайте «Новая версия» развертывания.' -ForegroundColor Red }
    else { Write-Host ('[!] Таблица: ' + $r.err) -ForegroundColor Red }
  } catch { Write-Host ('[!] Таблица не ответила: ' + $_.Exception.Message) -ForegroundColor Red }
  try {
    $t = Get-Eis 'https://zakupki.gov.ru/epz/order/extendedsearch/results.html?searchString=%D0%BE%D0%B2%D0%BE%D1%89%D0%B8&fz44=on'
    $title = ''
    if ($t.html -match '(?is)<title[^>]*>(.*?)</title>') { $title = ($Matches[1] -replace '\s+', ' ').Trim() }
    try { Set-Content -Path (Join-Path $Dir 'eis-test.html') -Value $t.html -Encoding UTF8 } catch {}
    if ($t.code -eq 200 -and $t.html.Length -gt 2000) { Write-Host ('[OK] Сайт госзакупок открывается (' + $title + ').') -ForegroundColor Green }
    else { Write-Host ('[!] Сайт госзакупок ответил кодом ' + $t.code + ', страница короткая: ' + $t.html.Length + ' знаков, заголовок «' + $title + '». Пришлите Claude этот экран.') -ForegroundColor Yellow }
  } catch { Write-Host ('[!] Сайт госзакупок: ' + (Why $_)) -ForegroundColor Red }
  Write-Host ''
  Write-Host 'Пробный запуск — проверяю закупки прямо сейчас...' -ForegroundColor Cyan
}

# ───── обычный запуск (раз в час) ─────
if (-not $script:Cfg.PASS) { Log 'Нет пароля — запустите install.bat'; exit }
$lastErr = ''
$done = 0
try {
  for ($round = 1; $round -le 6; $round++) {
    $t = Api @{ a = 'wtodo' }
    if (-not $t.ok) { $lastErr = $(if ($t.err -eq 'pass') { 'Неверный пароль — запустите install.bat ещё раз' } else { 'Таблица: ' + $t.err }); Log $lastErr; break }
    $jobs = @($t.jobs)
    if ($jobs.Count -eq 0) { if ($round -eq 1) { Log 'Проверять пока нечего' }; break }
    foreach ($j in $jobs) {
      try {
        $r = Get-Eis ([string]$j.url)
        $p = Api @{ a = 'wput'; id = [string]$j.id; kind = [string]$j.kind; url = [string]$j.url; status = $r.code; html = $r.html }
        $done++
        if ($p.ok) { Log ($j.id + ' ' + $j.kind + ': ' + $p.stage + $(if ($p.msg) { ' — ' + $p.msg } else { '' })) }
        else { Log ($j.id + ' ' + $j.kind + ': таблица — ' + $p.err) }
        if ($r.code -ne 200) { $lastErr = 'ЕИС ответил кодом ' + $r.code }
      } catch {
        $lastErr = Why $_
        Log ($j.id + ' ' + $j.kind + ': ' + $lastErr)
      }
      Start-Sleep -Seconds 4
    }
  }
} catch { $lastErr = Why $_; Log ('Ошибка: ' + $lastErr) }
try { [void](Api @{ a = 'wping'; err = $lastErr }) } catch {}
if ($done) { Log ('Скачано страниц: ' + $done) }
if ($Setup) {
  Write-Host ''
  Write-Host 'Готово. Компьютер будет проверять итоги сам раз в час. Журнал — файл log.txt в этой папке.'
  Read-Host 'Нажмите Enter, чтобы закрыть'
}
