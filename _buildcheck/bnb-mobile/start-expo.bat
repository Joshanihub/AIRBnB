@echo off
echo Starting Expo Development Server...
echo.
echo Choose startup option:
echo 1. Normal start (online mode)
echo 2. Offline mode (bypass network checks)
echo 3. Clear cache and start
echo 4. Web only
echo.
set /p choice="Enter your choice (1-4): "

if "%choice%"=="1" (
    echo Starting Expo in normal mode...
    npx expo start
) else if "%choice%"=="2" (
    echo Starting Expo in offline mode...
    npx expo start --offline
) else if "%choice%"=="3" (
    echo Clearing cache and starting Expo...
    npx expo start --clear
) else if "%choice%"=="4" (
    echo Starting Expo for web development...
    npx expo start --web
) else (
    echo Invalid choice. Starting in normal mode...
    npx expo start
)

pause
