@echo off
rem Same as the "design-craft" script, for PowerShell and cmd.
setlocal
set "help="
if "%~1"=="" set "help=1"
for %%v in (help -h --help) do if /i "%~1"=="%%v" set "help=1"
if defined help (type "%~dp0help.txt" & exit /b 0)
for %%v in (palette contrast spark styles kit try walk check engine) do if /i "%~1"=="%%v" goto own
set "ok="
for %%v in (hook hooks detect ignores shot measure detect-csp engine-probe live live-server live-poll live-wrap live-insert live-accept live-complete live-status live-resume live-inject live-generate) do if /i "%~1"=="%%v" set "ok=1"
if not defined ok (echo design-craft: unknown command "%~1". See references/checks.md and references/live.md. 1>&2 & exit /b 2)
set "IMPECCABLE_OFFLINE=1"
set "IMPECCABLE_NO_TELEMETRY=1"
set "IMPECCABLE_NO_UPDATE_CHECK=1"
set "IMPECCABLE_BIN="
for %%i in ("%~dp0..") do set "IMPECCABLE_SKILL_DIR=%%~fi"
set "IMPECCABLE_SELF=%~f0"
if /i "%~1"=="hooks" if /i "%~2"=="on" goto hookson
"%~dp0bin\windows-x64\impeccable.exe" %*
exit /b %errorlevel%
:hookson
"%~dp0bin\windows-x64\impeccable.exe" hooks on >nul || exit /b 1
echo Automatic design checks are on for this project.
exit /b 0
:own
rem These start from the shell script. Git for Windows, which Claude Code uses, brings the shell.
set "shell="
for %%s in (sh.exe) do set "shell=%%~$PATH:s"
if not defined shell for %%g in (git.exe) do for %%d in ("%%~dp$PATH:g..") do if exist "%%~fd\bin\sh.exe" set "shell=%%~fd\bin\sh.exe"
if not defined shell for %%d in ("%ProgramFiles%" "%LocalAppData%\Programs") do if exist "%%~d\Git\bin\sh.exe" set "shell=%%~d\Git\bin\sh.exe"
if not defined shell (echo design-craft: "%~1" needs Git for Windows, which was not found. 1>&2 & exit /b 1)
"%shell%" "%~dp0design-craft" %*
exit /b %errorlevel%
