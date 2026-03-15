/**
 * Enhanced Accessibility Service
 * WCAG 2.1 AA compliance and accessibility features
 */

import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

export interface AccessibilitySettings {
  userId: number;
  preferences: {
    highContrast: boolean;
    reducedMotion: boolean;
    largeText: boolean;
    screenReader: boolean;
    keyboardNavigation: boolean;
    focusVisible: boolean;
    colorBlindFriendly: boolean;
    dyslexiaFont: boolean;
    autoAltText: boolean;
    captionVideos: boolean;
    audioDescriptions: boolean;
  };
  customizations: {
    fontSize: 'small' | 'medium' | 'large' | 'extra-large';
    fontFamily: 'default' | 'dyslexic' | 'high-contrast';
    colorScheme: 'default' | 'high-contrast' | 'dark' | 'light';
    focusRingStyle: 'default' | 'thick' | 'dashed' | 'colored';
    animationSpeed: 'normal' | 'reduced' | 'none';
  };
  assistiveTechnologies: {
    screenReader: string | null;
    voiceControl: boolean;
    eyeTracking: boolean;
    switchControl: boolean;
    brailleDisplay: boolean;
  };
}

export interface AccessibilityAudit {
  id: string;
  url: string;
  timestamp: Date;
  violations: AccessibilityViolation[];
  score: number;
  recommendations: string[];
}

export interface AccessibilityViolation {
  type: 'color' | 'contrast' | 'focus' | 'keyboard' | 'aria' | 'semantic' | 'image' | 'form' | 'link' | 'heading';
  severity: 'critical' | 'serious' | 'moderate' | 'minor';
  description: string;
  element: string;
  wcagCriterion: string;
  recommendation: string;
}

export class EnhancedAccessibilityService {
  /**
   * Get user accessibility settings
   */
  async getUserAccessibilitySettings(userId: number): Promise<AccessibilitySettings | null> {
    try {
      const settings = await prisma.userAccessibility.findUnique({
        where: { user_id: userId }
      });

      if (!settings) {
        return this.getDefaultAccessibilitySettings(userId);
      }

      return {
        userId,
        preferences: settings.preferences as any,
        customizations: settings.customizations as any,
        assistiveTechnologies: settings.assistive_technologies as any
      };
    } catch (error) {
      logger.error('Failed to get user accessibility settings', {
        error: (error as any).message,
        userId
      });
      throw error;
    }
  }

  /**
   * Update user accessibility settings
   */
  async updateUserAccessibilitySettings(
    userId: number, 
    settings: Partial<AccessibilitySettings>
  ): Promise<AccessibilitySettings> {
    try {
      const updatedSettings = await prisma.userAccessibility.upsert({
        where: { user_id: userId },
        update: {
          preferences: settings.preferences || {},
          customizations: settings.customizations || {},
          assistive_technologies: settings.assistiveTechnologies || {},
          updated_at: new Date()
        },
        create: {
          user_id: userId,
          preferences: settings.preferences || this.getDefaultAccessibilitySettings(userId).preferences,
          customizations: settings.customizations || this.getDefaultAccessibilitySettings(userId).customizations,
          assistive_technologies: settings.assistiveTechnologies || this.getDefaultAccessibilitySettings(userId).assistiveTechnologies
        }
      });

      logger.info('Accessibility settings updated', {
        userId,
        settings: Object.keys(settings)
      });

      return {
        userId,
        preferences: updatedSettings.preferences as any,
        customizations: updatedSettings.customizations as any,
        assistiveTechnologies: updatedSettings.assistive_technologies as any
      };
    } catch (error) {
      logger.error('Failed to update accessibility settings', {
        error: (error as any).message,
        userId
      });
      throw error;
    }
  }

  /**
   * Perform accessibility audit on a page
   */
  async performAccessibilityAudit(url: string, content?: string): Promise<AccessibilityAudit> {
    try {
      const violations: AccessibilityViolation[] = [];

      // Analyze HTML content for accessibility issues
      if (content) {
        violations.push(...this.analyzeHTMLAccessibility(content));
      }

      // Calculate accessibility score (0-100)
      const score = this.calculateAccessibilityScore(violations);

      // Generate recommendations
      const recommendations = this.generateRecommendations(violations);

      const audit: AccessibilityAudit = {
        id: `audit_${Date.now()}`,
        url,
        timestamp: new Date(),
        violations,
        score,
        recommendations
      };

      // Store audit results
      await prisma.accessibilityAudit.create({
        data: {
          url,
          violations: violations,
          score,
          recommendations,
          created_at: new Date()
        }
      });

      logger.info('Accessibility audit completed', {
        url,
        score,
        violationCount: violations.length
      });

      return audit;
    } catch (error) {
      logger.error('Failed to perform accessibility audit', {
        error: (error as any).message,
        url
      });
      throw error;
    }
  }

  /**
   * Generate accessibility report for a user
   */
  async generateAccessibilityReport(userId: number): Promise<any> {
    try {
      const [settings, recentAudits, userProperties] = await Promise.all([
        this.getUserAccessibilitySettings(userId),
        prisma.accessibilityAudit.findMany({
          where: { user_id: userId },
          orderBy: { created_at: 'desc' },
          take: 10
        }),
        prisma.room.findMany({
          where: { owner_id: userId },
          select: { id: true, name: true, description: true }
        })
      ]);

      // Analyze user properties for accessibility issues
      const propertyIssues = await this.analyzePropertyAccessibility(userProperties);

      // Calculate overall accessibility score
      const overallScore = this.calculateOverallAccessibilityScore(recentAudits, propertyIssues);

      // Generate personalized recommendations
      const recommendations = this.generatePersonalizedRecommendations(settings, propertyIssues);

      return {
        userSettings: settings,
        accessibilityScore: overallScore,
        recentAudits: recentAudits.map((audit: any) => ({
          id: audit.id,
          url: audit.url,
          score: audit.score,
          violationCount: audit.violations.length,
          timestamp: audit.created_at
        })),
        propertyIssues,
        recommendations,
        complianceLevel: this.getComplianceLevel(overallScore)
      };
    } catch (error) {
      logger.error('Failed to generate accessibility report', {
        error: (error as any).message,
        userId
      });
      throw error;
    }
  }

  /**
   * Get accessibility guidelines and best practices
   */
  async getAccessibilityGuidelines(): Promise<any> {
    try {
      return {
        wcag21: {
          overview: "Web Content Accessibility Guidelines 2.1 AA",
          principles: [
            {
              principle: "Perceivable",
              description: "Information and user interface components must be presentable in ways users can perceive.",
              guidelines: [
                "Provide text alternatives for non-text content",
                "Provide captions and other alternatives for multimedia",
                "Create content that can be presented in different ways",
                "Make it easier for users to see and hear content"
              ]
            },
            {
              principle: "Operable",
              description: "User interface components and navigation must be operable.",
              guidelines: [
                "Make all functionality available from a keyboard",
                "Provide users enough time to read and use content",
                "Do not use content that causes seizures",
                "Help users navigate and find content"
              ]
            },
            {
              principle: "Understandable",
              description: "Information and the operation of user interface must be understandable.",
              guidelines: [
                "Make text content readable and understandable",
                "Make web pages appear and operate in predictable ways",
                "Help users avoid and correct mistakes"
              ]
            },
            {
              principle: "Robust",
              description: "Content must be robust enough that it can be interpreted reliably by a wide variety of user agents, including assistive technologies.",
              guidelines: [
                "Maximize compatibility with current and future user agents"
              ]
            }
          ]
        },
        bestPractices: {
          images: [
            "Always provide meaningful alt text for images",
            "Use decorative images with empty alt attributes",
            "Provide long descriptions for complex images",
            "Ensure images have sufficient contrast"
          ],
          forms: [
            "Associate labels with all form controls",
            "Provide clear instructions and error messages",
            "Group related form elements",
            "Ensure form controls are keyboard accessible"
          ],
          navigation: [
            "Use semantic HTML elements",
            "Provide clear focus indicators",
            "Implement skip navigation links",
            "Ensure consistent navigation patterns"
          ],
          content: [
            "Use sufficient color contrast (4.5:1 for normal text)",
            "Don't rely on color alone to convey information",
            "Use clear and simple language",
            "Provide definitions for technical terms"
          ]
        },
        testing: {
          automated: [
            "Use axe-core for automated testing",
            "Run WAVE evaluation tool",
            "Check with Lighthouse accessibility audit",
            "Use browser developer tools accessibility panel"
          ],
          manual: [
            "Test with keyboard only navigation",
            "Test with screen readers",
            "Test with high contrast mode",
            "Test with reduced motion preferences"
          ],
          userTesting: [
            "Test with actual assistive technology users",
            "Conduct usability testing with diverse users",
            "Gather feedback from accessibility experts",
            "Monitor real-world usage patterns"
          ]
        }
      };
    } catch (error) {
      logger.error('Failed to get accessibility guidelines', {
        error: (error as any).message
      });
      throw error;
    }
  }

  /**
   * Helper methods
   */
  private getDefaultAccessibilitySettings(userId: number): AccessibilitySettings {
    return {
      userId,
      preferences: {
        highContrast: false,
        reducedMotion: false,
        largeText: false,
        screenReader: false,
        keyboardNavigation: false,
        focusVisible: true,
        colorBlindFriendly: false,
        dyslexiaFont: false,
        autoAltText: true,
        captionVideos: true,
        audioDescriptions: false
      },
      customizations: {
        fontSize: 'medium',
        fontFamily: 'default',
        colorScheme: 'default',
        focusRingStyle: 'default',
        animationSpeed: 'normal'
      },
      assistiveTechnologies: {
        screenReader: null,
        voiceControl: false,
        eyeTracking: false,
        switchControl: false,
        brailleDisplay: false
      }
    };
  }

  private analyzeHTMLAccessibility(content: string): AccessibilityViolation[] {
    const violations: AccessibilityViolation[] = [];

    // Check for missing alt text
    const imgRegex = /<img[^>]+>/gi;
    const images = content.match(imgRegex) || [];
    images.forEach(img => {
      if (!img.includes('alt=')) {
        violations.push({
          type: 'image',
          severity: 'serious',
          description: 'Image missing alt attribute',
          element: img,
          wcagCriterion: '1.1.1 Non-text Content',
          recommendation: 'Add descriptive alt text to all images'
        });
      }
    });

    // Check for proper heading structure
    const headingRegex = /<h([1-6])[^>]*>/gi;
    const headings = content.match(headingRegex) || [];
    let lastLevel = 0;
    headings.forEach(heading => {
      const match = heading.match(/<h([1-6])/);
      if (match) {
        const level = parseInt(match[1]);
        if (level > lastLevel + 1) {
          violations.push({
            type: 'heading',
            severity: 'moderate',
            description: 'Heading level skipped',
            element: heading,
            wcagCriterion: '1.3.1 Info and Relationships',
            recommendation: 'Use proper heading hierarchy without skipping levels'
          });
        }
        lastLevel = level;
      }
    });

    // Check for form labels
    const inputRegex = /<input[^>]+>/gi;
    const inputs = content.match(inputRegex) || [];
    inputs.forEach(input => {
      if (!content.includes(`for="${input.match(/id="([^"]+)"/)?.[1]}"`) && !input.includes('aria-label=')) {
        violations.push({
          type: 'form',
          severity: 'serious',
          description: 'Form input missing label',
          element: input,
          wcagCriterion: '3.3.2 Labels or Instructions',
          recommendation: 'Associate labels with all form inputs'
        });
      }
    });

    // Check for sufficient color contrast (simplified)
    violations.push(...this.checkColorContrast(content));

    return violations;
  }

  private checkColorContrast(content: string): AccessibilityViolation[] {
    const violations: AccessibilityViolation[] = [];

    // This is a simplified check - in practice, you'd use a proper color contrast library
    const colorRegex = /color:\s*([^;]+)/gi;
    const bgColorRegex = /background-color:\s*([^;]+)/gi;
    
    // Look for potential low contrast combinations
    const colors = content.match(colorRegex) || [];
    const bgColors = content.match(bgColorRegex) || [];
    
    // Simplified contrast check - would need proper color analysis in production
    if (colors.some(color => color.includes('#fff') || color.includes('white')) && 
        bgColors.some(bg => bg.includes('#fff') || bg.includes('white'))) {
      violations.push({
        type: 'contrast',
        severity: 'serious',
        description: 'Potential low contrast between text and background',
        element: 'color styles',
        wcagCriterion: '1.4.3 Contrast (Minimum)',
        recommendation: 'Ensure text has sufficient contrast against background (4.5:1 minimum)'
      });
    }

    return violations;
  }

  private calculateAccessibilityScore(violations: AccessibilityViolation[]): number {
    const severityWeights = {
      critical: 10,
      serious: 5,
      moderate: 2,
      minor: 1
    };

    const totalWeight = violations.reduce((sum, violation) => 
      sum + severityWeights[violation.severity], 0
    );

    // Calculate score out of 100 (lower total weight = higher score)
    const maxPossibleWeight = 100;
    const score = Math.max(0, 100 - (totalWeight / maxPossibleWeight * 100));

    return Math.round(score);
  }

  private generateRecommendations(violations: AccessibilityViolation[]): string[] {
    const recommendations: string[] = [];

    // Group violations by type and generate specific recommendations
    const violationsByType = violations.reduce((acc, violation) => {
      if (!acc[violation.type]) acc[violation.type] = [];
      acc[violation.type].push(violation);
      return acc;
    }, {} as Record<string, AccessibilityViolation[]>);

    if (violationsByType.image) {
      recommendations.push('Add descriptive alt text to all images for screen reader users');
    }

    if (violationsByType.contrast) {
      recommendations.push('Improve color contrast to meet WCAG 2.1 AA standards (4.5:1 minimum)');
    }

    if (violationsByType.form) {
      recommendations.push('Ensure all form inputs have proper labels and instructions');
    }

    if (violationsByType.keyboard) {
      recommendations.push('Make all interactive elements keyboard accessible');
    }

    if (violationsByType.aria) {
      recommendations.push('Use proper ARIA labels and roles for better screen reader support');
    }

    return recommendations;
  }

  private async analyzePropertyAccessibility(properties: any[]): Promise<any[]> {
    const issues: any[] = [];

    properties.forEach(property => {
      const propertyIssues: any[] = [];

      // Check property description for accessibility
      if (!property.description || property.description.length < 50) {
        propertyIssues.push({
          type: 'content',
          severity: 'moderate',
          description: 'Property description too short or missing',
          recommendation: 'Provide detailed property description for accessibility'
        });
      }

      // Check images for alt text (would need to check actual image data)
      if (!property.images || property.images.length === 0) {
        propertyIssues.push({
          type: 'image',
          severity: 'serious',
          description: 'Property has no images',
          recommendation: 'Add high-quality images with descriptive alt text'
        });
      }

      if (propertyIssues.length > 0) {
        issues.push({
          propertyId: property.id,
          propertyName: property.name,
          issues: propertyIssues
        });
      }
    });

    return issues;
  }

  private calculateOverallAccessibilityScore(audits: any[], propertyIssues: any[]): number {
    const auditScores = audits.map(audit => audit.score);
    const propertyScores = propertyIssues.map(property => 
      Math.max(0, 100 - (property.issues.length * 10))
    );

    const allScores = [...auditScores, ...propertyScores];
    
    if (allScores.length === 0) return 100;
    
    return Math.round(allScores.reduce((sum, score) => sum + score, 0) / allScores.length);
  }

  private generatePersonalizedRecommendations(settings: AccessibilitySettings | null, propertyIssues: any[]): string[] {
    const recommendations: string[] = [];

    if (!settings) return recommendations;

    // Based on user preferences
    if (settings.preferences.screenReader) {
      recommendations.push('Ensure all your property descriptions are detailed and descriptive');
      recommendations.push('Add comprehensive alt text to all property images');
    }

    if (settings.preferences.highContrast) {
      recommendations.push('Use high-contrast colors in your property photos and listings');
    }

    if (settings.preferences.keyboardNavigation) {
      recommendations.push('Test your property pages with keyboard-only navigation');
    }

    // Based on property issues
    if (propertyIssues.length > 0) {
      recommendations.push('Improve property descriptions and images for better accessibility');
    }

    return recommendations;
  }

  private getComplianceLevel(score: number): 'AAA' | 'AA' | 'A' | 'Non-Compliant' {
    if (score >= 95) return 'AAA';
    if (score >= 80) return 'AA';
    if (score >= 60) return 'A';
    return 'Non-Compliant';
  }
}

const enhancedAccessibilityService = new EnhancedAccessibilityService();
export default enhancedAccessibilityService;
