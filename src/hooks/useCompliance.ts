"use client";

import { useState, useEffect, useCallback } from 'react';

interface ComplianceRequirement {
  id: string;
  name: string;
  description: string;
  category: 'privacy' | 'security' | 'accessibility' | 'legal' | 'financial' | 'data_protection';
  jurisdiction: string;
  status: 'compliant' | 'non_compliant' | 'pending_review' | 'exempt';
  lastChecked: Date;
  nextReview: Date;
  evidence: string[];
  requirements: string[];
  automatedChecks: boolean;
}

interface ComplianceReport {
  id: string;
  generatedAt: Date;
  overallScore: number;
  category: ComplianceRequirement['category'];
  requirements: ComplianceRequirement[];
  recommendations: string[];
  actionItems: {
    priority: 'high' | 'medium' | 'low';
    description: string;
    dueDate: Date;
    assignedTo?: string;
  }[];
}

interface ComplianceSettings {
  autoMonitoring: boolean;
  alertThreshold: number;
  reportingFrequency: 'daily' | 'weekly' | 'monthly';
  jurisdictions: string[];
  automatedChecks: boolean;
  dataRetention: number; // days
  consentManagement: boolean;
  auditLogging: boolean;
}

interface DataProcessingRecord {
  id: string;
  type: 'collection' | 'processing' | 'storage' | 'deletion' | 'sharing';
  dataCategory: 'personal' | 'financial' | 'behavioral' | 'location' | 'communication';
  purpose: string;
  legalBasis: 'consent' | 'contract' | 'legal_obligation' | 'vital_interests';
  timestamp: Date;
  userId?: string;
  dataSubject: string;
  retentionPeriod: number;
  securityMeasures: string[];
}

interface ConsentRecord {
  id: string;
  userId: string;
  purpose: string;
  dataCategories: string[];
  granted: boolean;
  timestamp: Date;
  ipAddress: string;
  userAgent: string;
  version: string;
  withdrawnAt?: Date;
}

const gdprRequirements: ComplianceRequirement[] = [
  {
    id: 'gdpr_lawful_basis',
    name: 'Lawful Basis for Processing',
    description: 'All personal data processing must have a lawful basis under GDPR',
    category: 'privacy',
    jurisdiction: 'EU',
    status: 'compliant',
    lastChecked: new Date(),
    nextReview: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    evidence: ['Privacy policy updated', 'Consent management implemented'],
    requirements: [
      'Identify lawful basis for each data processing activity',
      'Document legal basis in privacy policy',
      'Obtain explicit consent where required'
    ],
    automatedChecks: true
  },
  {
    id: 'gdpr_data_subject_rights',
    name: 'Data Subject Rights',
    description: 'Individuals have the right to access, rectify, and erase their data',
    category: 'privacy',
    jurisdiction: 'EU',
    status: 'compliant',
    lastChecked: new Date(),
    nextReview: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    evidence: ['User data export implemented', 'Data deletion process documented'],
    requirements: [
      'Provide data access mechanisms',
      'Implement data rectification process',
      'Enable right to be forgotten',
      'Provide data portability'
    ],
    automatedChecks: true
  },
  {
    id: 'gdpr_breach_notification',
    name: 'Breach Notification',
    description: 'Data breaches must be reported to authorities within 72 hours',
    category: 'security',
    jurisdiction: 'EU',
    status: 'compliant',
    lastChecked: new Date(),
    nextReview: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    evidence: ['Breach detection system active', 'Notification process documented'],
    requirements: [
      'Implement breach detection systems',
      'Establish notification procedures',
      'Document response timelines'
    ],
    automatedChecks: true
  }
];

const wcagRequirements: ComplianceRequirement[] = [
  {
    id: 'wcag_perceivable',
    name: 'Perceivable Information',
    description: 'Information must be presentable in ways users can perceive',
    category: 'accessibility',
    jurisdiction: 'Global',
    status: 'compliant',
    lastChecked: new Date(),
    nextReview: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    evidence: ['Alt text implemented', 'Color contrast validated'],
    requirements: [
      'Provide text alternatives for non-text content',
      'Ensure color contrast meets WCAG AA standards',
      'Provide audio descriptions for video content',
      'Use sufficient color contrast'
    ],
    automatedChecks: true
  },
  {
    id: 'wcag_operable',
    name: 'Operable Interface',
    description: 'Interface components must be operable',
    category: 'accessibility',
    jurisdiction: 'Global',
    status: 'compliant',
    lastChecked: new Date(),
    nextReview: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    evidence: ['Keyboard navigation implemented', 'Focus management active'],
    requirements: [
      'Make all functionality available via keyboard',
      'Provide users enough time to read and use content',
      'Do not design content that causes seizures',
      'Provide ways to help users navigate and find content'
    ],
    automatedChecks: true
  },
  {
    id: 'wcag_understandable',
    name: 'Understandable Information',
    description: 'Information and UI operation must be understandable',
    category: 'accessibility',
    jurisdiction: 'Global',
    status: 'compliant',
    lastChecked: new Date(),
    nextReview: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    evidence: ['Language detection implemented', 'Error prevention active'],
    requirements: [
      'Make text content readable and understandable',
      'Make content appear and operate in predictable ways',
      'Help users avoid and correct mistakes'
    ],
    automatedChecks: true
  }
];

const pciDSSRequirements: ComplianceRequirement[] = [
  {
    id: 'pci_network_security',
    name: 'Network Security',
    description: 'Secure network infrastructure for cardholder data',
    category: 'financial',
    jurisdiction: 'Global',
    status: 'compliant',
    lastChecked: new Date(),
    nextReview: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    evidence: ['SSL/TLS implemented', 'Firewall configured'],
    requirements: [
      'Install and maintain firewall configuration',
      'Use secure authentication protocols',
      'Encrypt cardholder data',
      'Maintain secure network'
    ],
    automatedChecks: true
  },
  {
    id: 'pci_data_protection',
    name: 'Data Protection',
    description: 'Protect stored cardholder data',
    category: 'financial',
    jurisdiction: 'Global',
    status: 'compliant',
    lastChecked: new Date(),
    nextReview: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    evidence: ['Encryption at rest', 'Access control implemented'],
    requirements: [
      'Encrypt cardholder data',
      'Restrict access to cardholder data',
      'Track and monitor all access',
      'Securely store all keys'
    ],
    automatedChecks: true
  }
];

export const useCompliance = () => {
  const [requirements, setRequirements] = useState<ComplianceRequirement[]>([
    ...gdprRequirements,
    ...wcagRequirements,
    ...pciDSSRequirements
  ]);
  
  const [reports, setReports] = useState<ComplianceReport[]>([]);
  const [settings, setSettings] = useState<ComplianceSettings>({
    autoMonitoring: true,
    alertThreshold: 80,
    reportingFrequency: 'weekly',
    jurisdictions: ['EU', 'US', 'Global'],
    automatedChecks: true,
    dataRetention: 365,
    consentManagement: true,
    auditLogging: true
  });

  const [dataProcessingRecords, setDataProcessingRecords] = useState<DataProcessingRecord[]>([]);
  const [consentRecords, setConsentRecords] = useState<ConsentRecord[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('compliance_settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  // Update settings
  const updateSettings = useCallback((newSettings: Partial<ComplianceSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem('compliance_settings', JSON.stringify(updated));
  }, [settings]);

  // Run automated compliance checks
  const runAutomatedChecks = useCallback(async () => {
    if (!settings.automatedChecks) return;

    setIsScanning(true);
    
    try {
      // Simulate automated compliance scanning
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const updatedRequirements = requirements.map(req => {
        if (req.automatedChecks) {
          // Simulate check results
          const isCompliant = Math.random() > 0.1; // 90% compliant for demo
          
          return {
            ...req,
            status: (isCompliant ? 'compliant' : 'non_compliant') as 'compliant' | 'non_compliant' | 'pending_review' | 'exempt',
            lastChecked: new Date()
          };
        }
        return req;
      });
      
      setRequirements(updatedRequirements);
      
      // Generate compliance report
      const report: ComplianceReport = {
        id: `report_${Date.now()}`,
        generatedAt: new Date(),
        overallScore: updatedRequirements.filter(r => r.status === 'compliant').length / updatedRequirements.length * 100,
        category: 'privacy',
        requirements: updatedRequirements,
        recommendations: [
          'Review and update privacy policy',
          'Implement additional security measures',
          'Conduct accessibility audit'
        ],
        actionItems: [
          {
            priority: 'medium',
            description: 'Update data retention policy',
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          }
        ]
      };
      
      setReports(prev => [report, ...prev]);
      
    } catch (error) {
      console.error('Compliance scan failed:', error);
    } finally {
      setIsScanning(false);
    }
  }, [requirements, settings.automatedChecks]);

  // Record data processing activity
  const recordDataProcessing = useCallback((record: Omit<DataProcessingRecord, 'id'>) => {
    const processingRecord: DataProcessingRecord = {
      ...record,
      id: `processing_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    };
    
    setDataProcessingRecords(prev => [processingRecord, ...prev]);
    
    // Store in audit log
    if (settings.auditLogging) {
      console.log('Data processing recorded:', processingRecord);
    }
  }, [settings.auditLogging]);

  // Manage user consent
  const recordConsent = useCallback((consent: Omit<ConsentRecord, 'id'>) => {
    const consentRecord: ConsentRecord = {
      ...consent,
      id: `consent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    };
    
    setConsentRecords(prev => [consentRecord, ...prev]);
    
    // Store consent for compliance tracking
    if (settings.consentManagement) {
      localStorage.setItem(`consent_${consent.userId}`, JSON.stringify(consentRecord));
    }
  }, [settings.consentManagement]);

  // Withdraw consent
  const withdrawConsent = useCallback((consentId: string) => {
    setConsentRecords(prev => prev.map(consent => 
      consent.id === consentId 
        ? { ...consent, granted: false, withdrawnAt: new Date() }
        : consent
    ));
    
    // Update stored consent
    const consent = consentRecords.find(c => c.id === consentId);
    if (consent && settings.consentManagement) {
      localStorage.setItem(`consent_${consent.userId}`, JSON.stringify({
        ...consent,
        granted: false,
        withdrawnAt: new Date()
      }));
    }
  }, [consentRecords, settings.consentManagement]);

  // Generate compliance report
  const generateComplianceReport = useCallback((
    category: ComplianceRequirement['category'],
    jurisdiction?: string
  ): ComplianceReport => {
    const filteredRequirements = requirements.filter(req => 
      req.category === category && 
      (!jurisdiction || req.jurisdiction === jurisdiction)
    );
    
    const compliantCount = filteredRequirements.filter(req => req.status === 'compliant').length;
    const overallScore = (compliantCount / filteredRequirements.length) * 100;
    
    return {
      id: `report_${Date.now()}`,
      generatedAt: new Date(),
      overallScore,
      category,
      requirements: filteredRequirements,
      recommendations: [
        'Review non-compliant requirements',
        'Update documentation',
        'Schedule regular compliance reviews'
      ],
      actionItems: filteredRequirements
        .filter(req => req.status !== 'compliant')
        .map(req => ({
          priority: req.status === 'non_compliant' ? 'high' : 'medium',
          description: `Address ${req.name} compliance issues`,
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }))
    };
  }, [requirements]);

  // Get compliance score for category
  const getComplianceScore = useCallback((category: ComplianceRequirement['category']): number => {
    const categoryRequirements = requirements.filter(req => req.category === category);
    const compliantCount = categoryRequirements.filter(req => req.status === 'compliant').length;
    return (compliantCount / categoryRequirements.length) * 100;
  }, [requirements]);

  // Check if specific requirement is met
  const isRequirementMet = useCallback((requirementId: string): boolean => {
    const requirement = requirements.find(req => req.id === requirementId);
    return requirement?.status === 'compliant' || false;
  }, [requirements]);

  // Get data processing records for user
  const getUserDataProcessingRecords = useCallback((userId: string): DataProcessingRecord[] => {
    return dataProcessingRecords.filter(record => record.userId === userId);
  }, [dataProcessingRecords]);

  // Get user consents
  const getUserConsents = useCallback((userId: string): ConsentRecord[] => {
    return consentRecords.filter(consent => consent.userId === userId);
  }, [consentRecords]);

  // Cleanup old records based on retention policy
  useEffect(() => {
    const cleanup = setInterval(() => {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - settings.dataRetention);
      
      setDataProcessingRecords(prev => 
        prev.filter(record => record.timestamp > cutoffDate)
      );
      
      setConsentRecords(prev => 
        prev.filter(consent => consent.timestamp > cutoffDate)
      );
      
      setReports(prev => 
        prev.filter(report => report.generatedAt > cutoffDate)
      );
    }, 24 * 60 * 60 * 1000); // Daily cleanup

    return () => clearInterval(cleanup);
  }, [settings.dataRetention]);

  // Auto-monitoring
  useEffect(() => {
    if (!settings.autoMonitoring) return;

    const interval = setInterval(() => {
      runAutomatedChecks();
    }, 7 * 24 * 60 * 60 * 1000); // Weekly scans

    return () => clearInterval(interval);
  }, [settings.autoMonitoring, runAutomatedChecks]);

  return {
    // State
    requirements,
    reports,
    settings,
    dataProcessingRecords,
    consentRecords,
    isScanning,
    
    // Actions
    updateSettings,
    runAutomatedChecks,
    recordDataProcessing,
    recordConsent,
    withdrawConsent,
    generateComplianceReport,
    
    // Queries
    getComplianceScore,
    isRequirementMet,
    getUserDataProcessingRecords,
    getUserConsents,
    
    // Constants
    gdprRequirements,
    wcagRequirements,
    pciDSSRequirements
  };
};

export default useCompliance;
