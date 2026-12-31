param([switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
function Test-NewPearAnswer([string]$Entry, [string]$Expected, [double]$Elapsed) {
    return ($Entry -cmatch '^[0-9]{6}$' -and $Entry -ceq $Expected -and $Elapsed -lt 60)
}
try {
    Add-Type -AssemblyName System.Windows.Forms
    Add-Type -AssemblyName System.Drawing
    [Console]::InputEncoding = [Text.UTF8Encoding]::new($false)
    $request = [Console]::In.ReadToEnd() | ConvertFrom-Json
    if (-not [Environment]::UserInteractive -or -not $request.command -or -not $request.target) { exit 1 }
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    $bytes = [byte[]]::new(4)
    $rng.GetBytes($bytes)
    $rng.Dispose()
    $code = ([BitConverter]::ToUInt32($bytes,0) % 1000000).ToString('D6')
    $clock = [Diagnostics.Stopwatch]::StartNew()
    $form = [Windows.Forms.Form]::new()
    $form.Text = 'NewPear Guard - One-time approval'
    $form.StartPosition = 'CenterScreen'
    $form.ClientSize = [Drawing.Size]::new(680,440)
    $form.FormBorderStyle = 'FixedDialog'
    $form.MaximizeBox = $false
    $form.MinimizeBox = $false
    $form.TopMost = $true
    $form.Font = [Drawing.Font]::new('Segoe UI',10)
    $details = [Windows.Forms.TextBox]::new()
    $details.SetBounds(16,16,648,230)
    $details.Multiline = $true
    $details.ReadOnly = $true
    $details.ScrollBars = 'Vertical'
    $details.Text = "Tool: $($request.tool)"+[Environment]::NewLine+
        "Working directory: $($request.cwd)"+[Environment]::NewLine+
        "Target: $($request.target)"+[Environment]::NewLine+
        "Action: $($request.command)"
    $message = [Windows.Forms.Label]::new()
    $message.SetBounds(16,255,648,62)
    $message.Text = "Check the action and target. Enter $code to approve only this request."+
        [Environment]::NewLine+"Never share the code in chat. No response within 60 seconds means deny."
    $answer = [Windows.Forms.TextBox]::new()
    $answer.SetBounds(16,322,200,32)
    $answer.MaxLength = 6
    $answer.ShortcutsEnabled = $false
    $approve = [Windows.Forms.Button]::new()
    $approve.Text = 'Approve once'
    $approve.SetBounds(360,380,145,40)
    $approve.Add_Click({
        if (Test-NewPearAnswer $answer.Text $code $clock.Elapsed.TotalSeconds) {
            $form.DialogResult = [Windows.Forms.DialogResult]::OK
        } else { $form.DialogResult = [Windows.Forms.DialogResult]::Cancel }
    })
    $cancel = [Windows.Forms.Button]::new()
    $cancel.Text = 'Deny'
    $cancel.SetBounds(520,380,140,40)
    $cancel.DialogResult = [Windows.Forms.DialogResult]::Cancel
    $form.CancelButton = $cancel
    $form.Controls.AddRange(@($details,$message,$answer,$approve,$cancel))
    $timer = [Windows.Forms.Timer]::new()
    $timer.Interval = 250
    $timer.Add_Tick({ if ($clock.Elapsed.TotalSeconds -ge 60) { $form.Close() } })
    if ($CheckOnly) {
        # Exercise controls and validation without showing a window or granting anything.
        if (-not (Test-NewPearAnswer $code $code 59)) { exit 1 }
        if (Test-NewPearAnswer $code $code 60) { exit 1 }
        if (Test-NewPearAnswer '000000' '000001' 1) { exit 1 }
        if (Test-NewPearAnswer '' $code 1) { exit 1 }
        if (-not $details.Text.Contains([string]$request.target)) { exit 1 }
        if (-not $details.Text.Contains([string]$request.command)) { exit 1 }
        $form.Dispose()
        $timer.Dispose()
        exit 3
    }
    $timer.Start()
    $choice = $form.ShowDialog()
    $timer.Dispose()
    $form.Dispose()
    if ($choice -eq [Windows.Forms.DialogResult]::OK -and $clock.Elapsed.TotalSeconds -lt 60) {
        [Console]::WriteLine('approved-once')
        exit 0
    }
} catch { exit 1 }
exit 1
