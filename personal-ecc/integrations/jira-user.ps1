# Windows fallback for a session started before the user variables existed.
param([Parameter(Mandatory)][string]$Issue)
$ErrorActionPreference = 'Stop'
$oldSite = $env:JIRA_URL
$oldToken = $env:JIRA_PERSONAL_TOKEN
try {
    $env:JIRA_URL = [Environment]::GetEnvironmentVariable('JIRA_URL', 'User')
    $env:JIRA_PERSONAL_TOKEN = [Environment]::GetEnvironmentVariable('JIRA_PERSONAL_TOKEN', 'User')
    if (!$env:JIRA_URL -or !$env:JIRA_PERSONAL_TOKEN) { throw 'Missing Jira user settings' }
    & node (Join-Path $PSScriptRoot 'jira.js') $Issue
    $code = $LASTEXITCODE
} finally {
    $env:JIRA_URL = $oldSite
    $env:JIRA_PERSONAL_TOKEN = $oldToken
}
exit $code
