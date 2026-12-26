; Instalador do Windows. Uso: iscc /DVersao=1.0.0 instalador\windows.iss
[Setup]
AppId={{6F0B1C1E-6B0B-4E0B-9E0C-A0700A000001}
AppName=Autonomia
AppComments=Comunicação para quem não fala
OutputBaseFilename=Autonomia-Windows
SetupIconFile=autonomia.ico
UninstallDisplayIcon={app}\autonomia.ico
AppVersion={#Versao}
AppPublisher=Veiga Softwares
AppPublisherURL=https://www.veigasoftwares.com.br/autonomia/
DefaultDirName={autopf}\Autonomia
DisableProgramGroupPage=yes
DisableDirPage=yes
DisableReadyPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
CloseApplications=force
WizardStyle=modern
Compression=lzma2
SolidCompression=yes
OutputDir=..\saida

[Languages]
Name: "pt"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Files]
Source: "..\pronto\autonomia.exe"; DestDir: "{app}"; Flags: ignoreversion
Source: "autonomia.ico"; DestDir: "{app}"

[Tasks]
Name: "area"; Description: "Criar um atalho na área de trabalho"
Name: "junto"; Description: "Abrir o Autonomia junto com o computador"; Flags: unchecked

[Icons]
Name: "{autoprograms}\Autonomia"; Filename: "{app}\autonomia.exe"; IconFilename: "{app}\autonomia.ico"
Name: "{autodesktop}\Autonomia"; Filename: "{app}\autonomia.exe"; IconFilename: "{app}\autonomia.ico"; Tasks: area

[Run]
Filename: "{app}\autonomia.exe"; Parameters: "--junto"; Tasks: junto; Flags: runhidden
Filename: "{app}\autonomia.exe"; Description: "Abrir o Autonomia"; Flags: postinstall nowait skipifsilent

[UninstallDelete]
Type: files; Name: "{userstartup}\Autonomia.vbs"
