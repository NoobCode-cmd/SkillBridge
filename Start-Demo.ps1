$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot
if (Get-Command node.exe -ErrorAction SilentlyContinue) {
    $runtime = (Get-Command node.exe).Source
} else {
    $runtime = Get-ChildItem "C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime*\dependencies\node\bin\node.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
}
if (!$runtime) { throw "Install Node.js 24 with npm and reopen the terminal." }
if (!(Test-Path "node_modules/vite/bin/vite.js")) {
    npm.cmd ci
    if ($LASTEXITCODE) { throw "Dependency installation failed." }
}
& $runtime node_modules/vite/bin/vite.js build
if ($LASTEXITCODE) { throw "Build failed." }
& $runtime server/demo.js
