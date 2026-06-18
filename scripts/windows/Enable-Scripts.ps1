<#
Enables PowerShell script execution for the current process and current user.
Run through scripts/windows/run-*.cmd when the machine policy blocks ps1 files.
#>
try {
    Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force -ErrorAction Stop
} catch {
    Write-Warning "Could not persist CurrentUser execution policy. The process-scoped policy will still allow this session to run project scripts."
}

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
Write-Host "PowerShell execution policy adjusted for grail-billing scripts."
