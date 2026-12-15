# Zaustavlja skrivene procese aplikacije (backend na portu 4000, frontend na 5173)
foreach ($port in 4000, 5173) {
  $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
  foreach ($c in $conns) {
    $top = Get-CimInstance Win32_Process -Filter "ProcessId=$($c.OwningProcess)"
    if (-not $top) { continue }
    # Penji se do najviseg node/cmd procesa koji je pokrenuo server (npm, node --watch...)
    while ($true) {
      $parent = Get-CimInstance Win32_Process -Filter "ProcessId=$($top.ParentProcessId)"
      if ($parent -and @('node.exe', 'cmd.exe') -contains $parent.Name) { $top = $parent } else { break }
    }
    taskkill /T /F /PID $top.ProcessId | Out-Null
    Write-Host "Zaustavljen proces na portu $port"
  }
}
