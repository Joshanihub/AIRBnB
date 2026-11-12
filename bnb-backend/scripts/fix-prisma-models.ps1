# Fix Prisma model names from singular to plural
$files = @(
  'src/controllers/auth.controller.ts',
  'src/controllers/messages.controller.ts',
  'src/controllers/oauth.controller.ts',
  'src/middleware/auth.middleware.ts',
  'src/middleware/permissions.middleware.ts',
  'src/middleware/super-admin.middleware.ts',
  'src/services/admin.service.ts',
  'src/services/auth-password.service.ts',
  'src/services/bookings.service.ts',
  'src/services/messages.service.ts',
  'src/services/notifications.service.ts',
  'src/services/scheduled-jobs.service.ts',
  'src/services/super-admin.service.ts',
  'src/services/users.service.ts'
)

foreach ($file in $files) {
  if (Test-Path $file) {
    $content = Get-Content $file -Raw
    $modified = $false
    
    # Replace singular Prisma model names with plural
    $replacements = @{
      'prisma\.user\b' = 'prisma.users'
      'prisma\.room\b' = 'prisma.rooms'
      'prisma\.booking\b' = 'prisma.bookings'
      'prisma\.payment\b' = 'prisma.payments'
      'prisma\.message\b' = 'prisma.messages'
      'prisma\.auditLog\b' = 'prisma.audit_logs'
      'prisma\.session\b' = 'prisma.sessions'
      'prisma\.conversation\b' = 'prisma.conversations'
      'prisma\.notification\b' = 'prisma.notifications'
    }
    
    foreach ($pattern in $replacements.Keys) {
      if ($content -match $pattern) {
        $content = $content -replace $pattern, $replacements[$pattern]
        $modified = $true
      }
    }
    
    if ($modified) {
      Set-Content $file -Value $content -NoNewline
      Write-Host "Fixed: $file"
    }
  }
}

Write-Host "`nDone fixing Prisma model names"
