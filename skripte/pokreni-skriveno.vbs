' Pokrece backend i frontend bez vidljivih prozora, pa otvara preglednik.
' Ispis se sprema u mapu logs (backend.log, frontend.log).
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
root = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
If Not fso.FolderExists(root & "\logs") Then fso.CreateFolder(root & "\logs")

sh.CurrentDirectory = root & "\backend"
sh.Run "cmd /c npm run dev > """ & root & "\logs\backend.log"" 2>&1", 0, False

sh.CurrentDirectory = root & "\frontend"
sh.Run "cmd /c npm run dev > """ & root & "\logs\frontend.log"" 2>&1", 0, False

WScript.Sleep 6000
sh.Run "http://localhost:5173", 1, False
