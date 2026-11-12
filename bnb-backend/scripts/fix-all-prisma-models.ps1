# Fix all Prisma model name issues in the codebase
# This script converts singular model names to plural forms as defined in schema.prisma

$ErrorActionPreference = "Stop"

# Define model name mappings (singular -> plural)
$modelMappings = @{
    'prisma\.user\b' = 'prisma.users'
    'prisma\.room\b' = 'prisma.rooms'
    'prisma\.booking\b' = 'prisma.bookings'
    'prisma\.payment\b' = 'prisma.payments'
    'prisma\.review\b' = 'prisma.reviews'
    'prisma\.message\b' = 'prisma.messages'
    'prisma\.notification\b' = 'prisma.notifications'
    'prisma\.favorite\b' = 'prisma.favorites'
    'prisma\.experience\b' = 'prisma.experiences'
    'prisma\.subscription\b' = 'prisma.subscriptions'
    'prisma\.auditLog\b' = 'prisma.audit_logs'
    'prisma\.session\b' = 'prisma.sessions'
}

# Get all TypeScript files in src directory
$files = Get-ChildItem -Path "src" -Filter "*.ts" -Recurse -File

$totalFixed = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -Encoding UTF8
    $originalContent = $content
    $fileFixed = 0
    
    foreach ($pattern in $modelMappings.Keys) {
        $replacement = $modelMappings[$pattern]
        $matches = [regex]::Matches($content, $pattern)
        
        if ($matches.Count -gt 0) {
            $content = $content -replace $pattern, $replacement
            $fileFixed += $matches.Count
            Write-Host "  Fixed $($matches.Count) occurrences of '$pattern' -> '$replacement'"
        }
    }
    
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
        $totalFixed += $fileFixed
        Write-Host "Fixed $fileFixed issues in: $($file.FullName)"
    }
}

Write-Host "`nTotal: Fixed $totalFixed model name issues across $($files.Count) files"
