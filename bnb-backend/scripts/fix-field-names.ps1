# Fix camelCase field names to snake_case to match Prisma schema
# This script converts field names in Prisma queries

$ErrorActionPreference = "Stop"

# Define field name mappings (camelCase -> snake_case)
$fieldMappings = @{
    # Common field mappings
    'isActive' = 'is_active'
    'createdAt' = 'created_at'
    'updatedAt' = 'updated_at'
    'lastLoginAt' = 'last_login_at'
    'userId' = 'user_id'
    'roomId' = 'room_id'
    'bookingId' = 'booking_id'
    'guestId' = 'guest_id'
    'hostId' = 'host_id'
    'paymentId' = 'payment_id'
    'messageId' = 'message_id'
    'ipAddress' = 'ip_address'
    'verificationData' = 'verification_data'
    'resetToken' = 'reset_token'
    'resetTokenExpiry' = 'reset_token_expiry'
    'passwordHash' = 'password_hash'
    'refreshToken' = 'refresh_token'
}

# Get all TypeScript files in src directory
$files = Get-ChildItem -Path "src" -Filter "*.ts" -Recurse -File

$totalFixed = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    $originalContent = $content
    $fileFixed = 0
    
    foreach ($camel in $fieldMappings.Keys) {
        $snake = $fieldMappings[$camel]
        
        # Match field names in various contexts:
        # 1. Object properties: { isActive: true }
        # 2. Select clauses: select: { isActive: true }
        # 3. Where clauses: where: { isActive: true }
        # 4. Data updates: data: { isActive: false }
        # 5. OrderBy: orderBy: { createdAt: 'desc' }
        
        # Pattern: word boundary or object key context
        $patterns = @(
            "(\b$camel\s*:)",           # Property: "isActive:"
            "(\b$camel\s*\?:)",          # Optional property: "isActive?:"
            "('$camel')",                # String key: 'isActive'
            '("' + $camel + '")'         # String key: "isActive"
        )
        
        foreach ($pattern in $patterns) {
            $matches = [regex]::Matches($content, $pattern)
            
            if ($matches.Count -gt 0) {
                # Replace based on pattern type
                if ($pattern -match "^'") {
                    $content = $content -replace "'$camel'", "'$snake'"
                } elseif ($pattern -match '^"') {
                    $content = $content -replace "`"$camel`"", "`"$snake`""
                } else {
                    $content = $content -replace "(\b$camel)(\s*\??\s*:)", "$snake`$2"
                }
                $fileFixed += $matches.Count
            }
        }
    }
    
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
        $totalFixed += $fileFixed
        Write-Host "Fixed field names in: $($file.Name)"
    }
}

Write-Host "`nTotal: Fixed field name issues across files"
