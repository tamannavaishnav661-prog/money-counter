Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
currentDir = fso.GetParentFolderName(WScript.ScriptFullName)
batPath = currentDir & "\Start_SBI_Kiosk_POS.bat"
WshShell.Run """" & batPath & """", 0, False
Set WshShell = Nothing
Set fso = Nothing
