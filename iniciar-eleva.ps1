[CmdletBinding()]
param([switch]$SemSeed, [switch]$Demo)
$ErrorActionPreference = 'Stop'
$env:PYTHONUTF8 = '1'
$env:PYTHONIOENCODING = 'utf-8'
# Development needs Metro's file watcher even when launched from a CI-aware terminal.
$env:CI = $null
if ($Demo) { $env:AI_ALLOW_SYNTHETIC = 'true' }
$workspace = $PSScriptRoot
$runtimeDir = Join-Path $workspace '.eleva-local'
New-Item -ItemType Directory -Path $runtimeDir -Force | Out-Null
$statePath = Join-Path $runtimeDir 'processos.json'
$tracked = @()
function Expand-ProcessRecords($record) {
  if ($null -eq $record) { return }
  if ($record -is [Array]) { foreach ($item in $record) { Expand-ProcessRecords $item }; return }
  if ($record.PSObject.Properties['value'] -and -not $record.PSObject.Properties['name']) { Expand-ProcessRecords $record.value; return }
  if ($record.PSObject.Properties['name'] -and $record.PSObject.Properties['pid']) { $record }
}
if (Test-Path -LiteralPath $statePath) { $tracked = @(Expand-ProcessRecords (Get-Content -LiteralPath $statePath -Raw | ConvertFrom-Json)) }
$pythonExe = Join-Path $workspace 'backend\.venv\Scripts\python.exe'
$nodeExe = (Get-Command node -ErrorAction Stop).Source
foreach ($relative in @('backend\.venv\Scripts\python.exe', 'identity\node_modules\better-auth', 'alfabeta\node_modules\expo\bin\cli')) {
  if (-not (Test-Path -LiteralPath (Join-Path $workspace $relative))) {
    throw "Dependencia ausente: $relative. Consulte DESENVOLVIMENTO.md para instalar."
  }
}
$identityEnv = Join-Path $workspace 'identity\.env'
if (-not (Test-Path -LiteralPath $identityEnv)) {
  $bytes = New-Object byte[] 48
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  $rng.GetBytes($bytes)
  $rng.Dispose()
  $identityTemplate = Get-Content -LiteralPath (Join-Path $workspace 'identity\.env.example') -Raw
  $identityTemplate.Replace('BETTER_AUTH_SECRET=', ('BETTER_AUTH_SECRET=' + [Convert]::ToBase64String($bytes))) | Set-Content -LiteralPath $identityEnv -Encoding UTF8
}
if (-not (Test-Path -LiteralPath (Join-Path $workspace 'backend\.env'))) {
  Copy-Item -LiteralPath (Join-Path $workspace 'backend\.env.example') -Destination (Join-Path $workspace 'backend\.env')
}
if (-not (Test-Path -LiteralPath (Join-Path $workspace 'alfabeta\.env.local'))) {
  @('EXPO_PUBLIC_API_URL=http://localhost:8100', 'EXPO_PUBLIC_AUTH_URL=http://localhost:3001') | Set-Content -LiteralPath (Join-Path $workspace 'alfabeta\.env.local') -Encoding UTF8
}
function Run-Checked([string]$directory, [string]$program, [string[]]$arguments) {
  Push-Location $directory
  try { & $program @arguments; if ($LASTEXITCODE -ne 0) { throw "Falhou em $directory. Codigo: $LASTEXITCODE" } }
  finally { Pop-Location }
}
function Read-Health([string]$url) {
  try { return Invoke-RestMethod -Uri $url -TimeoutSec 3 } catch { return $null }
}
function Start-ElevaService([string]$name, [int]$port, [string]$url, [string]$marker, [string]$directory, [string]$program, [string[]]$arguments) {
  $healthy = Read-Health $url
  if ($healthy -and $healthy.service -eq $marker) {
    if ($name -eq 'identity' -and $Demo -and $healthy.email_transport -ne 'disabled') {
      throw 'O modo Demo exige e-mail local desativado. Execute parar-eleva.ps1 e inicie novamente com -Demo. Nenhum envio foi feito.'
    }
    if ($name -eq 'api' -and $Demo -and -not $healthy.technical_ai_test) {
      throw 'A API local esta em outro modo. Execute parar-eleva.ps1 antes de iniciar com -Demo.'
    }
    if ($name -ne 'web' -and ($healthy.database -ne 'sqlite' -or $healthy.environment -ne 'development')) {
      throw "O servico $name nao e o ambiente local de desenvolvimento. Nenhum seed foi aplicado."
    }
    Write-Host "$name ja esta pronto na porta $port."
    return
  }
  if (Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) {
    throw "Porta $port ocupada por outro servico. Nenhum processo alheio foi encerrado."
  }
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
  $log = Join-Path $runtimeDir "$name-$stamp"
  $process = Start-Process -FilePath $program -ArgumentList $arguments -WorkingDirectory $directory -WindowStyle Hidden -PassThru -RedirectStandardOutput "$log.out.log" -RedirectStandardError "$log.err.log"
  $script:tracked = @($script:tracked | Where-Object { $_.name -ne $name }) + @([pscustomobject]@{name=$name; pid=$process.Id; start=$process.StartTime.ToUniversalTime().ToString('o'); log=$log})
  $script:tracked | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $statePath -Encoding UTF8
  for ($attempt=0; $attempt -lt 90; $attempt++) {
    $healthy = Read-Health $url
    if ($healthy -and $healthy.service -eq $marker) { Write-Host "$name pronto na porta $port."; return }
    if ($process.HasExited) { throw "$name encerrou. Consulte $log.err.log" }
    Start-Sleep -Seconds 1
  }
  throw "$name ainda nao respondeu. Consulte $log.err.log"
}
Write-Host 'Preparando Eleva local. Nenhuma nuvem ou banco remoto sera alterado.'
Write-Host '[1/5] Carregando Python, fazendo backup e preparando o banco local. Aguarde a conclusao.'
Run-Checked (Join-Path $workspace 'backend') $pythonExe @('-m','scripts.prepare_local')
Write-Host '[2/5] Preparando e iniciando o servico de acesso.'
Run-Checked (Join-Path $workspace 'identity') 'npm.cmd' @('run','migrate:local')
$identityScript = '"' + (Join-Path $workspace 'identity\server.mjs') + '"'
$identityArgs = @('--env-file-if-exists=.env')
if ($Demo) {
  @('EMAIL_TRANSPORT=disabled', 'NODE_ENV=development') | Set-Content -LiteralPath (Join-Path $workspace 'identity\.env.demo.local') -Encoding ASCII
  $identityArgs += '--env-file=.env.demo.local'
}
$identityArgs += $identityScript
Start-ElevaService 'identity' 3001 'http://localhost:3001/__eleva/health' 'eleva-identity' (Join-Path $workspace 'identity') $nodeExe $identityArgs
Write-Host '[3/5] Iniciando a API local.'
Start-ElevaService 'api' 8100 'http://localhost:8100/health/ready' 'eleva-api' (Join-Path $workspace 'backend') $pythonExe @('-m','uvicorn','app.main:app','--host','127.0.0.1','--port','8100','--reload','--reload-dir','app')
if (-not $SemSeed) {
  Write-Host '[4/5] Conferindo os dados ficticios de demonstracao, preservando as edicoes existentes.'
  $seedModule = if ($Demo) { 'scripts.seed_pitch' } else { 'scripts.seed_review' }
  Run-Checked (Join-Path $workspace 'backend') $pythonExe @('-m',$seedModule,'--local-development')
} else { Write-Host '[4/5] Carga de demonstracao ignorada por -SemSeed.' }
Write-Host '[5/5] Iniciando a interface web. A primeira compilacao pode demorar.'
$expoCli = '"' + (Join-Path $workspace 'alfabeta\node_modules\expo\bin\cli') + '"'
Start-ElevaService 'web' 8081 'http://localhost:8081/eleva-runtime.json' 'eleva-web' (Join-Path $workspace 'alfabeta') $nodeExe @($expoCli,'start','--web','--port','8081','--localhost')
Write-Host ''
Write-Host 'Eleva pronto: http://localhost:8081' -ForegroundColor Green
if ($Demo) { Write-Host 'Acessos: identity\ACESSOS-PITCH.local.md' }
else { Write-Host 'Acessos: identity\ACESSOS-TESTE.local.md' }
Write-Host 'Logs: .eleva-local. Para parar: .\parar-eleva.ps1'
