# Comprehensive fix for all camelCase -> snake_case field names
$ErrorActionPreference = "Stop"

# Get all TypeScript files in src
$files = Get-ChildItem -Path "src" -Filter "*.ts" -Recurse -File

# Field mappings (most common)
$mappings = @{
    'isActive' = 'is_active'
    'createdAt' = 'created_at'
    'updatedAt' = 'updated_at'
    'emailVerified' = 'email_verified'
    'phoneVerified' = 'phone_verified'
    'lastLoginAt' = 'last_login_at'
    'userId' = 'user_id'
    'guestId' = 'guest_id'
    'hostId' = 'host_id'
    'roomId' = 'room_id'
    'bookingId' = 'booking_id'
    'conversationId' = 'conversation_id'
    'checkIn' = 'check_in'
    'checkOut' = 'check_out'
    'totalPrice' = 'total_price'
    'ipAddress' = 'ip_address'
}

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    $original = $content
    
    foreach ($camel in $mappings.Keys) {
        $snake = $mappings[$camel]
        
        # Replace in object literals and selects
        # Pattern 1: "field:" or "field:"
        $content = $content -replace "(\s+)$camel(\s*):", "`$1$snake`$2:"
        
        # Pattern 2: .field access (be careful with existing snake_case)
        # Don't replace if already followed by underscore
        $content = $content -replace "\.${camel}\b(?!_)", ".$snake"
    }
    
    if ($content -ne $original) {
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
        Write-Host "Fixed: $($file.FullName.Replace((Get-Location).Path + '\', ''))"
    }
}

Write-Host "`nDone fixing field names"
