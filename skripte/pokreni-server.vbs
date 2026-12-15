' Pokrece gotovu (instalacijsku) verziju aplikacije bez vidljivog prozora.
' Backend na portu 4000 posluzuje i API i aplikaciju. Ispis ide u logs\server.log.
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
root = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
If Not fso.FolderExists(root & "\logs") Then fso.CreateFolder(root & "\logs")

sh.CurrentDirectory = root & "\backend"
sh.Run "cmd /c npm start > """ & root & "\logs\server.log"" 2>&1", 0, False
