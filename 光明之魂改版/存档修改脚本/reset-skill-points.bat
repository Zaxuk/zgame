@echo off
chcp 65001 >nul
if "%~1"=="" goto prompt
python "%~dp0reset_skill_points.py" "%~1"
goto end

:prompt
set /p SAV=请把 .sav 文件拖到本窗口，或输入完整路径:
python "%~dp0reset_skill_points.py" "%SAV%"

:end
pause
