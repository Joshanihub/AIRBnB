/**
 * RBAC Migration Script
 * Updates route files to use enhanced RBAC middleware
 * Addresses inconsistencies and improves security
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface RouteFile {
  path: string;
  content: string;
  needsUpdate: boolean;
  issues: string[];
}

class RBACMigrator {
  private routeDir: string;
  private files: RouteFile[] = [];
  private updates: { file: string; old: string; new: string }[] = [];

  constructor() {
    this.routeDir = path.join(__dirname, '..', 'routes');
  }

  async analyze() {
    console.log('🔍 Analyzing RBAC implementation in route files...\n');

    const routeFiles = this.findRouteFiles();
    
    for (const file of routeFiles) {
      const analysis = this.analyzeFile(file);
      this.files.push(analysis);
    }

    this.printAnalysis();
  }

  private findRouteFiles(): string[] {
    const files: string[] = [];
    
    const scanDir = (dir: string) => {
      const items = fs.readdirSync(dir);
      
      for (const item of items) {
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
          scanDir(fullPath);
        } else if (item.endsWith('.routes.ts')) {
          files.push(fullPath);
        }
      }
    };
    
    scanDir(this.routeDir);
    return files;
  }

  private analyzeFile(filePath: string): RouteFile {
    const content = fs.readFileSync(filePath, 'utf-8');
    const relativePath = path.relative(this.routeDir, filePath);
    
    const issues: string[] = [];
    let needsUpdate = false;

    // Check for inconsistent middleware imports
    if (content.includes("import { authMiddleware }")) {
      issues.push('Uses old authMiddleware import');
      needsUpdate = true;
    }

    if (content.includes("import auth from")) {
      issues.push('Uses inconsistent auth import');
      needsUpdate = true;
    }

    // Check for role middleware inconsistencies
    if (content.includes("roleMiddleware")) {
      issues.push('Uses old roleMiddleware');
      needsUpdate = true;
    }

    // Check for missing role validation on protected endpoints
    const hasAuth = content.includes('authMiddleware') || content.includes('requireAuth');
    const hasRoleValidation = content.includes('requireRole') || content.includes('requireHost') || content.includes('requireSuperAdmin');
    
    if (hasAuth && !hasRoleValidation && !content.includes('optionalAuth')) {
      issues.push('Missing role validation on authenticated endpoints');
      needsUpdate = true;
    }

    // Check for PROVIDER role references (should be removed)
    if (content.includes('PROVIDER')) {
      issues.push('References deprecated PROVIDER role');
      needsUpdate = true;
    }

    // Check for ownership validation
    if (content.includes('/:id') && hasAuth && !content.includes('requireOwnership')) {
      // Only flag if it's a modify operation
      if (content.includes('post(') || content.includes('put(') || content.includes('delete(')) {
        issues.push('Missing ownership validation on resource modification');
        needsUpdate = true;
      }
    }

    return {
      path: relativePath,
      content,
      needsUpdate,
      issues
    };
  }

  private printAnalysis() {
    console.log('📊 RBAC Analysis Results:\n');
    
    const totalFiles = this.files.length;
    const filesNeedingUpdate = this.files.filter(f => f.needsUpdate).length;
    
    console.log(`Total route files: ${totalFiles}`);
    console.log(`Files needing updates: ${filesNeedingUpdate}`);
    console.log(`Files compliant: ${totalFiles - filesNeedingUpdate}\n`);

    // Print detailed issues
    for (const file of this.files) {
      if (file.issues.length > 0) {
        console.log(`🔧 ${file.path}:`);
        file.issues.forEach(issue => {
          console.log(`   - ${issue}`);
        });
        console.log('');
      }
    }

    // Print summary of common issues
    this.printIssueSummary();
  }

  private printIssueSummary() {
    const issueCounts: { [key: string]: number } = {};
    
    for (const file of this.files) {
      for (const issue of file.issues) {
        issueCounts[issue] = (issueCounts[issue] || 0) + 1;
      }
    }

    if (Object.keys(issueCounts).length > 0) {
      console.log('📈 Common Issues Summary:');
      Object.entries(issueCounts)
        .sort(([,a], [,b]) => b - a)
        .forEach(([issue, count]) => {
          console.log(`   ${count}x - ${issue}`);
        });
    }
  }

  async generateUpdates() {
    console.log('\n🔧 Generating RBAC updates...\n');

    for (const file of this.files) {
      if (file.needsUpdate) {
        const updates = this.generateFileUpdates(file);
        this.updates.push(...updates);
      }
    }

    console.log(`Generated ${this.updates.length} updates across ${this.files.filter(f => f.needsUpdate).length} files.`);
  }

  private generateFileUpdates(file: RouteFile): { file: string; old: string; new: string }[] {
    const updates: { file: string; old: string; new: string }[] = [];
    let content = file.content;

    // Update imports
    if (content.includes("import { authMiddleware }")) {
      content = content.replace(
        /import { authMiddleware } from ['"][^'"]+['"];?/g,
        "import { requireAuth } from '../middleware/enhanced-rbac.middleware.js';"
      );
      updates.push({
        file: file.path,
        old: 'authMiddleware import',
        new: 'requireAuth from enhanced-rbac'
      });
    }

    if (content.includes("import auth from")) {
      content = content.replace(
        /import auth from ['"][^'"]+['"];?/g,
        "import { requireAuth } from '../middleware/enhanced-rbac.middleware.js';"
      );
      updates.push({
        file: file.path,
        old: 'auth import',
        new: 'requireAuth from enhanced-rbac'
      });
    }

    // Update role middleware
    if (content.includes("roleMiddleware")) {
      content = content.replace(
        /roleMiddleware\(['"][^'"]+['"]\)/g,
        (match) => {
          const role = match.match(/['"]([^'"]+)['"]/)?.[1];
          switch (role) {
            case 'super_admin':
              return 'requireSuperAdmin';
            case 'host':
              return 'requireHost';
            case 'client':
              return 'requireClient';
            default:
              return `requireRole(Role.${role?.toUpperCase()})`;
          }
        }
      );
      updates.push({
        file: file.path,
        old: 'roleMiddleware usage',
        new: 'enhanced role middleware'
      });
    }

    // Remove PROVIDER role references
    if (content.includes('PROVIDER')) {
      content = content.replace(/PROVIDER/g, 'HOST');
      updates.push({
        file: file.path,
        old: 'PROVIDER role',
        new: 'HOST role'
      });
    }

    // Update middleware usage
    content = content.replace(/authMiddleware/g, 'requireAuth');

    // Add Role import if needed
    if (content.includes('Role.') && !content.includes('import { Role }')) {
      content = content.replace(
        /import.*from.*@prisma\/client.*;/,
        (match) => match + '\nimport { Role } from \'@prisma/client\';'
      );
      updates.push({
        file: file.path,
        old: 'Missing Role import',
        new: 'Added Role import'
      });
    }

    // Save the updated content
    const fullPath = path.join(this.routeDir, file.path);
    fs.writeFileSync(fullPath, content);

    return updates;
  }

  async createMigrationReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        totalFiles: this.files.length,
        filesUpdated: this.files.filter(f => f.needsUpdate).length,
        totalUpdates: this.updates.length
      },
      files: this.files.map(f => ({
        path: f.path,
        needsUpdate: f.needsUpdate,
        issues: f.issues
      })),
      updates: this.updates
    };

    const reportPath = path.join(__dirname, '..', '..', 'reports', 'rbac-migration-report.json');
    
    // Ensure reports directory exists
    const reportsDir = path.dirname(reportPath);
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n📄 Migration report saved to: ${reportPath}`);
  }

  async run() {
    try {
      await this.analyze();
      await this.generateUpdates();
      await this.createMigrationReport();
      
      console.log('\n✅ RBAC migration completed successfully!');
      console.log('\n📋 Next steps:');
      console.log('1. Review the updated files');
      console.log('2. Test the authentication flows');
      console.log('3. Update any custom middleware references');
      console.log('4. Deploy and monitor for any issues');
      
    } catch (error) {
      console.error('❌ Migration failed:', error);
      process.exit(1);
    }
  }
}

// Run the migration
const migrator = new RBACMigrator();
migrator.run();
