@echo off
setlocal
set "POSE_HOME=%~dp0..\project-v-pose-b40"
set "PROJECT_V_POSE_MODEL=%POSE_HOME%\pose_landmarker_lite.task"
if not exist "%POSE_HOME%\Scripts\python.exe" goto missing
if not exist "%PROJECT_V_POSE_MODEL%" goto missing
pushd "%~dp0" || exit /b 1
"%POSE_HOME%\Scripts\python.exe" -B team_studio.py
set "RESULT=%ERRORLEVEL%"
popd
exit /b %RESULT%
:missing
echo Yerel model veya Python ortami bulunamadi. Standart analiz icin python -B team_studio.py
exit /b 1
