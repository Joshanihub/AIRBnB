@echo off
REM Set the current directory explicitly
cd /d "%~dp0"

REM Clear the npm local prefix to prevent parent resolution
set npm_config_localstatedir=
set npm_config_prefix=

REM Set NODE_PATH to only use local node_modules
set NODE_PATH=%~dp0node_modules

REM Run expo from the local node_modules bin directory (without .js extension)
node "%~dp0node_modules\expo\bin\cli" start --clear