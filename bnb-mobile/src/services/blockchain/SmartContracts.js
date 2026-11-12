/**
 * Smart Contract Automation - World-class blockchain automation
 * Automated smart contract deployment, management, and execution
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';import { Colors } from '../../constants/colors';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import {
  Code2,
  Zap,
  Clock,
  CheckCircle,
  AlertCircle,
  Play,
  Pause,
  RotateCcw,
  Settings,
  FileText,
  Shield,
  DollarSign,
  Calendar,
  Users,
  TrendingUp,
  Activity,
  Database,
  Globe,
  Lock,
  Unlock,
  RefreshCw,
  ArrowRight,
  Info,
} from 'lucide-react-native';

// =============================================================================
// SMART CONTRACT CONTEXT
// =============================================================================
const SmartContractContext = createContext();

// =============================================================================
// SMART CONTRACT TYPES
// =============================================================================
export const CONTRACT_TYPES = {
  BOOKING: 'booking',
  PAYMENT: 'payment',
  ESCROW: 'escrow',
  REPUTATION: 'reputation',
  GOVERNANCE: 'governance',
  TOKEN: 'token',
  NFT: 'nft',
  MARKETPLACE: 'marketplace',
};

export const CONTRACT_STATUS = {
  DRAFT: 'draft',
  DEPLOYED: 'deployed',
  ACTIVE: 'active',
  PAUSED: 'paused',
  TERMINATED: 'terminated',
  UPGRADING: 'upgrading',
};

export const AUTOMATION_TYPES = {
  SCHEDULED: 'scheduled',
  EVENT_DRIVEN: 'event_driven',
  CONDITIONAL: 'conditional',
  RECURRING: 'recurring',
  TRIGGER_BASED: 'trigger_based',
};

// =============================================================================
// SMART CONTRACT REDUCER
// =============================================================================
const smartContractReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CONTRACTS':
      return {
        ...state,
        contracts: action.payload,
      };
    
    case 'ADD_CONTRACT':
      return {
        ...state,
        contracts: [action.payload, ...state.contracts],
      };
    
    case 'UPDATE_CONTRACT':
      return {
        ...state,
        contracts: state.contracts.map(contract =>
          contract.id === action.payload.id ? action.payload : contract
        ),
      };
    
    case 'SET_AUTOMATIONS':
      return {
        ...state,
        automations: action.payload,
      };
    
    case 'ADD_AUTOMATION':
      return {
        ...state,
        automations: [action.payload, ...state.automations],
      };
    
    case 'SET_PROCESSING':
      return {
        ...state,
        isProcessing: action.payload,
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    
    case 'SET_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };
    
    case 'SET_EXECUTION_LOGS':
      return {
        ...state,
        executionLogs: action.payload,
      };
    
    case 'ADD_EXECUTION_LOG':
      return {
        ...state,
        executionLogs: [action.payload, ...state.executionLogs],
      };
    
    default:
      return state;
  }
};

// =============================================================================
// SMART CONTRACT PROVIDER
// =============================================================================
export const SmartContractProvider = ({ children }) => {
  const [state, dispatch] = useReducer(smartContractReducer, {
    contracts: [],
    automations: [],
    isProcessing: false,
    error: null,
    settings: {
      autoDeploy: true,
      gasOptimization: true,
      securityAudit: true,
      monitoringEnabled: true,
      alertThreshold: 0.8,
      retryAttempts: 3,
    },
    executionLogs: [],
  });

  // Initialize smart contract system
  const initializeContracts = useCallback(async () => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Load existing contracts
      const contracts = await loadContracts();
      dispatch({ type: 'SET_CONTRACTS', payload: contracts });

      // Load automations
      const automations = await loadAutomations();
      dispatch({ type: 'SET_AUTOMATIONS', payload: automations });

      // Load execution logs
      const executionLogs = await loadExecutionLogs();
      dispatch({ type: 'SET_EXECUTION_LOGS', payload: executionLogs });

      // Start monitoring
      if (state.settings.monitoringEnabled) {
        await startContractMonitoring();
      }

      console.log('Smart contract system initialized');
    } catch (error) {
      console.error('Error initializing contracts:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, [state.settings.monitoringEnabled]);

  // Deploy smart contract
  const deployContract = useCallback(async (contractData) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Validate contract data
      const validatedData = await validateContractData(contractData);
      
      // Compile contract
      const compiledContract = await compileContract(validatedData);
      
      // Deploy contract
      const deployedContract = await deployToBlockchain(compiledContract);
      
      // Verify contract
      const verifiedContract = await verifyContract(deployedContract);
      
      // Setup monitoring
      await setupContractMonitoring(verifiedContract);
      
      // Create automation rules
      await createContractAutomations(verifiedContract);

      const contract = {
        id: `contract_${Date.now()}`,
        ...verifiedContract,
        status: CONTRACT_STATUS.DEPLOYED,
        deployedAt: Date.now(),
        gasUsed: compiledContract.gasEstimate,
        deploymentCost: compiledContract.deploymentCost,
      };

      dispatch({ type: 'ADD_CONTRACT', payload: contract });

      // Log deployment
      await logContractActivity(contract, 'deployed');

      return contract;
    } catch (error) {
      console.error('Error deploying contract:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, []);

  // Execute contract function
  const executeContract = useCallback(async (contractId, functionName, params = {}) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Find contract
      const contract = state.contracts.find(c => c.id === contractId);
      if (!contract) {
        throw new Error('Contract not found');
      }

      // Validate execution
      await validateExecution(contract, functionName, params);
      
      // Estimate gas
      const gasEstimate = await estimateGas(contract, functionName, params);
      
      // Execute function
      const executionResult = await executeFunction(contract, functionName, params);
      
      // Process result
      const processedResult = await processExecutionResult(executionResult);
      
      // Update contract state
      const updatedContract = await updateContractState(contract, processedResult);
      dispatch({ type: 'UPDATE_CONTRACT', payload: updatedContract });

      // Log execution
      const executionLog = {
        id: `exec_${Date.now()}`,
        contractId,
        functionName,
        params,
        result: processedResult,
        gasUsed: executionResult.gasUsed,
        timestamp: Date.now(),
        status: 'success',
      };

      dispatch({ type: 'ADD_EXECUTION_LOG', payload: executionLog });

      return processedResult;
    } catch (error) {
      console.error('Error executing contract:', error);
      
      // Log error
      const errorLog = {
        id: `error_${Date.now()}`,
        contractId,
        functionName,
        params,
        error: error.message,
        timestamp: Date.now(),
        status: 'error',
      };

      dispatch({ type: 'ADD_EXECUTION_LOG', payload: errorLog });
      dispatch({ type: 'SET_ERROR', payload: error.message });
      
      throw error;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, [state.contracts]);

  // Create automation rule
  const createAutomation = useCallback(async (automationData) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Validate automation data
      const validatedData = await validateAutomationData(automationData);
      
      // Create automation
      const automation = await setupAutomation(validatedData);
      
      // Activate automation
      const activatedAutomation = await activateAutomation(automation);

      dispatch({ type: 'ADD_AUTOMATION', payload: activatedAutomation });

      return activatedAutomation;
    } catch (error) {
      console.error('Error creating automation:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, []);

  // Monitor contracts
  const monitorContracts = useCallback(async () => {
    try {
      // Check contract health
      const healthChecks = await Promise.all(
        state.contracts.map(contract => checkContractHealth(contract))
      );

      // Check for anomalies
      const anomalies = await detectAnomalies(state.contracts);
      
      // Trigger automations
      await triggerAutomations(anomalies);

      // Update contract states
      const updatedContracts = await Promise.all(
        healthChecks.map((health, index) => 
          updateContractState(state.contracts[index], health)
        )
      );

      dispatch({ type: 'SET_CONTRACTS', payload: updatedContracts });

      return { healthChecks, anomalies };
    } catch (error) {
      console.error('Error monitoring contracts:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return null;
    }
  }, [state.contracts]);

  // Helper functions
  const loadContracts = async () => {
    // Simulate loading contracts
    return [
      {
        id: 'contract_1',
        type: CONTRACT_TYPES.BOOKING,
        name: 'Booking Contract',
        address: '0x1234567890123456789012345678901234567890',
        status: CONTRACT_STATUS.ACTIVE,
        deployedAt: Date.now() - 86400000,
        gasUsed: 1500000,
        deploymentCost: 0.03,
        functions: ['createBooking', 'cancelBooking', 'confirmBooking'],
        balance: 1.5,
      },
      {
        id: 'contract_2',
        type: CONTRACT_TYPES.ESCROW,
        name: 'Escrow Contract',
        address: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
        status: CONTRACT_STATUS.ACTIVE,
        deployedAt: Date.now() - 172800000,
        gasUsed: 2000000,
        deploymentCost: 0.04,
        functions: ['deposit', 'release', 'refund'],
        balance: 2.0,
      },
    ];
  };

  const loadAutomations = async () => {
    // Simulate loading automations
    return [
      {
        id: 'automation_1',
        name: 'Auto-Confirm Bookings',
        type: AUTOMATION_TYPES.EVENT_DRIVEN,
        contractId: 'contract_1',
        trigger: 'booking_created',
        action: 'confirm_booking',
        conditions: ['payment_verified', 'guest_verified'],
        enabled: true,
        lastExecuted: Date.now() - 3600000,
        executionCount: 25,
      },
      {
        id: 'automation_2',
        name: 'Daily Revenue Report',
        type: AUTOMATION_TYPES.SCHEDULED,
        contractId: 'contract_2',
        schedule: '0 0 * * *', // Daily at midnight
        action: 'generate_report',
        enabled: true,
        lastExecuted: Date.now() - 86400000,
        executionCount: 30,
      },
    ];
  };

  const loadExecutionLogs = async () => {
    // Simulate loading execution logs
    return [
      {
        id: 'log_1',
        contractId: 'contract_1',
        functionName: 'createBooking',
        params: { guestId: 'guest_123', propertyId: 'prop_456' },
        result: { bookingId: 'booking_789', status: 'confirmed' },
        gasUsed: 85000,
        timestamp: Date.now() - 3600000,
        status: 'success',
      },
      {
        id: 'log_2',
        contractId: 'contract_2',
        functionName: 'deposit',
        params: { amount: 1.5, currency: 'ETH' },
        result: { depositId: 'deposit_456', status: 'locked' },
        gasUsed: 65000,
        timestamp: Date.now() - 7200000,
        status: 'success',
      },
    ];
  };

  const startContractMonitoring = async () => {
    // Simulate starting monitoring
    console.log('Contract monitoring started');
  };

  const validateContractData = async (contractData) => {
    const required = ['name', 'type', 'bytecode', 'abi'];
    const missing = required.filter(field => !contractData[field]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }
    
    return contractData;
  };

  const compileContract = async (contractData) => {
    // Simulate compilation
    return {
      ...contractData,
      bytecode: '0x608060405234801561001057600080fd5b50...',
      abi: JSON.parse(contractData.abi),
      gasEstimate: 1500000,
      deploymentCost: 0.03,
    };
  };

  const deployToBlockchain = async (compiledContract) => {
    // Simulate deployment
    return {
      ...compiledContract,
      address: '0x1234567890123456789012345678901234567890',
      transactionHash: '0xabcdef...',
      blockNumber: 12345,
      gasUsed: 1485000,
    };
  };

  const verifyContract = async (deployedContract) => {
    // Simulate verification
    return {
      ...deployedContract,
      verified: true,
      verificationId: 'verify_123',
    };
  };

  const setupContractMonitoring = async (contract) => {
    // Simulate monitoring setup
    console.log('Monitoring setup for contract:', contract.address);
  };

  const createContractAutomations = async (contract) => {
    // Simulate automation creation
    console.log('Automations created for contract:', contract.address);
  };

  const logContractActivity = async (contract, activity) => {
    // Simulate activity logging
    console.log('Contract activity logged:', { contract: contract.id, activity });
  };

  const validateExecution = async (contract, functionName, params) => {
    // Simulate execution validation
    if (!contract.functions.includes(functionName)) {
      throw new Error(`Function ${functionName} not found in contract`);
    }
    
    return true;
  };

  const estimateGas = async (contract, functionName, params) => {
    // Simulate gas estimation
    return 85000;
  };

  const executeFunction = async (contract, functionName, params) => {
    // Simulate function execution
    return {
      transactionHash: '0xexec123...',
      gasUsed: 85000,
      blockNumber: 12346,
      status: 'success',
      returnValue: { result: 'success', data: params },
    };
  };

  const processExecutionResult = async (executionResult) => {
    // Simulate result processing
    return {
      ...executionResult,
      processed: true,
      timestamp: Date.now(),
    };
  };

  const updateContractState = async (contract, result) => {
    // Simulate state update
    return {
      ...contract,
      lastUpdated: Date.now(),
      executionCount: (contract.executionCount || 0) + 1,
    };
  };

  const validateAutomationData = async (automationData) => {
    const required = ['name', 'type', 'contractId', 'trigger', 'action'];
    const missing = required.filter(field => !automationData[field]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }
    
    return automationData;
  };

  const setupAutomation = async (automationData) => {
    // Simulate automation setup
    return {
      id: `automation_${Date.now()}`,
      ...automationData,
      enabled: true,
      createdAt: Date.now(),
    };
  };

  const activateAutomation = async (automation) => {
    // Simulate automation activation
    return {
      ...automation,
      activated: true,
      activatedAt: Date.now(),
    };
  };

  const checkContractHealth = async (contract) => {
    // Simulate health check
    return {
      healthy: true,
      balance: contract.balance,
      gasPrice: 20,
      lastActivity: Date.now() - 3600000,
      responseTime: 150,
    };
  };

  const detectAnomalies = async (contracts) => {
    // Simulate anomaly detection
    return [];
  };

  const triggerAutomations = async (anomalies) => {
    // Simulate automation triggering
    console.log('Automations triggered for anomalies:', anomalies);
  };

  // Update settings
  const updateSettings = useCallback((settings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
  }, []);

  // Initialize
  useEffect(() => {
    initializeContracts();
  }, [initializeContracts]);

  const value = {
    ...state,
    initializeContracts,
    deployContract,
    executeContract,
    createAutomation,
    monitorContracts,
    updateSettings,
  };

  return (
    <SmartContractContext.Provider value={value}>
      {children}
    </SmartContractContext.Provider>
  );
};

// =============================================================================
// USE SMART CONTRACT HOOK
// =============================================================================
export const useSmartContract = () => {
  const context = useContext(SmartContractContext);
  if (!context) {
    throw new Error('useSmartContract must be used within a SmartContractProvider');
  }
  return context;
};

// =============================================================================
// SMART CONTRACT DASHBOARD COMPONENT
// =============================================================================
export const SmartContractDashboard = ({ style }) => {
  const { 
    contracts, 
    automations, 
    executionLogs, 
    isProcessing,
    deployContract,
    executeContract,
    createAutomation,
  } = useSmartContract();

  const handleDeployContract = async () => {
    try {
      const contract = await deployContract({
        name: 'New Booking Contract',
        type: CONTRACT_TYPES.BOOKING,
        bytecode: '0x608060405234801561001057600080fd5b50...',
        abi: JSON.stringify([
          {
            "type": "function",
            "name": "createBooking",
            "inputs": [{"name": "guestId", "type": "string"}, {"name": "propertyId", "type": "string"}],
            "outputs": [{"name": "bookingId", "type": "string"}]
          }
        ]),
      });
      
      Alert.alert('Success', 'Contract deployed successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to deploy contract');
    }
  };

  const handleExecuteContract = async (contractId) => {
    try {
      const result = await executeContract(contractId, 'createBooking', {
        guestId: 'guest_123',
        propertyId: 'prop_456',
      });
      
      Alert.alert('Success', 'Contract executed successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to execute contract');
    }
  };

  const handleCreateAutomation = async () => {
    try {
      const automation = await createAutomation({
        name: 'Auto-Refund Automation',
        type: AUTOMATION_TYPES.CONDITIONAL,
        contractId: 'contract_2',
        trigger: 'booking_cancelled',
        action: 'process_refund',
        conditions: ['payment_verified'],
      });
      
      Alert.alert('Success', 'Automation created successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to create automation');
    }
  };

  return (
    <ScrollView style={[styles.dashboardContainer, style]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Smart Contracts</Text>
        <View style={styles.statusBadge}>
          <Activity size={16} color={Colors.success} />
          <Text style={styles.statusText}>Active</Text>
        </View>
      </View>
      
      <View style={styles.contractsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Deployed Contracts</Text>
          <TouchableOpacity style={styles.deployButton} onPress={handleDeployContract}>
            <Text style={styles.deployButtonText}>+ Deploy</Text>
          </TouchableOpacity>
        </View>
        
        {contracts.map((contract, index) => (
          <View key={index} style={styles.contractCard}>
            <View style={styles.contractHeader}>
              <View style={styles.contractInfo}>
                <Text style={styles.contractName}>{contract.name}</Text>
                <Text style={styles.contractType}>{contract.type}</Text>
              </View>
              <View style={[styles.statusBadge, styles[contract.status]]}>
                <Text style={styles.statusText}>{contract.status}</Text>
              </View>
            </View>
            
            <Text style={styles.contractAddress}>
              {contract.address?.slice(0, 10)}...{contract.address?.slice(-8)}
            </Text>
            
            <View style={styles.contractStats}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Gas Used</Text>
                <Text style={styles.statValue}>{contract.gasUsed?.toLocaleString()}</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Balance</Text>
                <Text style={styles.statValue}>{contract.balance} ETH</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>Deployed</Text>
                <Text style={styles.statValue}>
                  {new Date(contract.deployedAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.executeButton}
              onPress={() => handleExecuteContract(contract.id)}
            >
              <Play size={16} color={Colors.white} />
              <Text style={styles.executeButtonText}>Execute</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
      
      <View style={styles.automationsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Automations</Text>
          <TouchableOpacity style={styles.createButton} onPress={handleCreateAutomation}>
            <Text style={styles.createButtonText}>+ Create</Text>
          </TouchableOpacity>
        </View>
        
        {automations.map((automation, index) => (
          <View key={index} style={styles.automationCard}>
            <View style={styles.automationHeader}>
              <Text style={styles.automationName}>{automation.name}</Text>
              <View style={[styles.statusBadge, automation.enabled ? styles.enabled : styles.disabled]}>
                <Text style={styles.statusText}>
                  {automation.enabled ? 'Active' : 'Inactive'}
                </Text>
              </View>
            </View>
            
            <Text style={styles.automationType}>{automation.type}</Text>
            <Text style={styles.automationTrigger}>Trigger: {automation.trigger}</Text>
            <Text style={styles.automationAction}>Action: {automation.action}</Text>
            
            <View style={styles.automationStats}>
              <Text style={styles.executionCount}>
                Executions: {automation.executionCount}
              </Text>
              <Text style={styles.lastExecution}>
                Last: {new Date(automation.lastExecuted).toLocaleDateString()}
              </Text>
            </View>
          </View>
        ))}
      </View>
      
      <View style={styles.logsSection}>
        <Text style={styles.sectionTitle}>Execution Logs</Text>
        {executionLogs.slice(0, 5).map((log, index) => (
          <View key={index} style={styles.logCard}>
            <View style={styles.logHeader}>
              <Text style={styles.logFunction}>{log.functionName}</Text>
              <View style={[styles.statusBadge, styles[log.status]]}>
                <Text style={styles.statusText}>{log.status}</Text>
              </View>
            </View>
            <Text style={styles.logContract}>Contract: {log.contractId}</Text>
            <Text style={styles.logGas}>Gas Used: {log.gasUsed?.toLocaleString()}</Text>
            <Text style={styles.logTime}>
              {new Date(log.timestamp).toLocaleString()}
            </Text>
          </View>
        ))}
      </View>
      
      {isProcessing && (
        <View style={styles.processingContainer}>
          <ActivityIndicator size="large" color={Colors.info} />
          <Text style={styles.processingText}>Processing...</Text>
        </View>
      )}
    </ScrollView>
  );
};

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  dashboardContainer: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.gray900,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.white,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
  },
  deployButton: {
    backgroundColor: Colors.info,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  deployButtonText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '500',
  },
  createButton: {
    backgroundColor: Colors.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  createButtonText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '500',
  },
  contractsSection: {
    padding: 16,
  },
  contractCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.gray200,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  contractHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  contractInfo: {
    flex: 1,
  },
  contractName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 4,
  },
  contractType: {
    fontSize: 12,
    color: Colors.gray700,
  },
  contractAddress: {
    fontSize: 12,
    color: Colors.gray700,
    fontFamily: 'monospace',
    marginBottom: 12,
  },
  contractStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: Colors.gray700,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray900,
  },
  executeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.info,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  executeButtonText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '500',
  },
  automationsSection: {
    padding: 16,
  },
  automationCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  automationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  automationName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
  },
  automationType: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 4,
  },
  automationTrigger: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 2,
  },
  automationAction: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 8,
  },
  automationStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  executionCount: {
    fontSize: 10,
    color: Colors.gray700,
  },
  lastExecution: {
    fontSize: 10,
    color: Colors.gray700,
  },
  logsSection: {
    padding: 16,
  },
  logCard: {
    backgroundColor: Colors.gray50,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  logFunction: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.gray900,
  },
  logContract: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 2,
  },
  logGas: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 2,
  },
  logTime: {
    fontSize: 10,
    color: Colors.gray400,
  },
  active: {
    backgroundColor: Colors.success,
  },
  deployed: {
    backgroundColor: Colors.info,
  },
  paused: {
    backgroundColor: Colors.warning,
  },
  terminated: {
    backgroundColor: Colors.error,
  },
  success: {
    backgroundColor: Colors.success,
  },
  error: {
    backgroundColor: Colors.error,
  },
  enabled: {
    backgroundColor: Colors.success,
  },
  disabled: {
    backgroundColor: '#6B7280',
  },
  processingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  processingText: {
    marginLeft: 12,
    fontSize: 16,
    color: Colors.gray700,
  },
});

export default SmartContractProvider;
