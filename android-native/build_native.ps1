$ErrorActionPreference = "Stop"
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:Path = "$env:JAVA_HOME\bin;C:\Users\bdiwa\AppData\AndroidCLI;$env:Path"
Set-Location -Path $PSScriptRoot
& .\gradlew.bat assembleRelease --no-daemon
