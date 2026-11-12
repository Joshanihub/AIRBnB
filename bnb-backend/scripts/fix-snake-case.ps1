# Simple find and replace for field names
$ErrorActionPreference = "Stop"

$files = @(
    "src/services/users.service.ts",
    "src/services/super-admin.service.ts"
)

$replacements = @{
    'isActive:' = 'is_active:'
    'createdAt:' = 'created_at:'
    'updatedAt:' = 'updated_at:'
    'lastLoginAt:' = 'last_login_at:'
    'guestId:' = 'guest_id:'
    'hostId:' = 'host_id:'
    'bookingId:' = 'booking_id:'
}

foreach ($file in $files) {
    $path = $file
    if (!(Test-Path $path)) {
        Write-Host "File not found: $path"
        continue
    }
    
    $content = Get-Content $path -Raw -Encoding UTF8
    $original = $content
    
    foreach ($find in $replacements.Keys) {
        $replace = $replacements[$find]
        $content = $content -replace $find, $replace
    }
    
    if ($content -ne $original) {
        Set-Content -Path $path -Value $content -Encoding UTF8 -NoNewline
        Write-Host "Fixed: $file"
    }
}

Write-Host "Done"
