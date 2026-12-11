# Ispisuje adrese na kojima mobitel (u istoj Wi-Fi mrezi) moze otvoriti aplikaciju
Get-NetIPAddress -AddressFamily IPv4 -AddressState Preferred -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' -and $_.InterfaceAlias -notmatch 'vEthernet|VirtualBox|VMware|Loopback|Bluetooth' } |
  ForEach-Object { Write-Host "            http://$($_.IPAddress):4000   ($($_.InterfaceAlias))" }
