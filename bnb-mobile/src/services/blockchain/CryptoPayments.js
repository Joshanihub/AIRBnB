/**
 * Cryptocurrency Payment Options - World-class crypto payment infrastructure
 * Multi-currency, multi-chain cryptocurrency payment processing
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
  Bitcoin,
  TrendingUp,
  DollarSign,
  Zap,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  QrCode,
  Send,
  Receive,
  Wallet,
  Shield,
  Globe,
  Activity,
  BarChart3,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Info,
} from 'lucide-react-native';

// =============================================================================
// CRYPTOCURRENCY PAYMENT CONTEXT
// =============================================================================
const CryptoPaymentContext = createContext();

// =============================================================================
// CRYPTOCURRENCY PAYMENT TYPES
// =============================================================================
export const CRYPTO_TYPES = {
  BITCOIN: 'bitcoin',
  ETHEREUM: 'ethereum',
  LITECOIN: 'litecoin',
  RIPPLE: 'ripple',
  CARDANO: 'cardano',
  POLKADOT: 'polkadot',
  CHAINLINK: 'chainlink',
  STELLAR: 'stellar',
};

export const STABLECOIN_TYPES = {
  USDT: 'usdt',
  USDC: 'usdc',
  DAI: 'dai',
  BUSD: 'busd',
  TUSD: 'tusd',
  PAX: 'pax',
  GUSD: 'gusd',
};

export const PAYMENT_METHODS = {
  WALLET: 'wallet',
  EXCHANGE: 'exchange',
  DEBIT_CARD: 'debit_card',
  BANK_TRANSFER: 'bank_transfer',
  PEER_TO_PEER: 'peer_to_peer',
};

export const TRANSACTION_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
};

// =============================================================================
// CRYPTOCURRENCY PAYMENT REDUCER
// =============================================================================
const cryptoPaymentReducer = (state, action) => {
  switch (action.type) {
    case 'SET_WALLETS':
      return {
        ...state,
        wallets: action.payload,
      };
    
    case 'ADD_WALLET':
      return {
        ...state,
        wallets: [action.payload, ...state.wallets],
      };
    
    case 'SET_BALANCES':
      return {
        ...state,
        balances: action.payload,
      };
    
    case 'SET_TRANSACTIONS':
      return {
        ...state,
        transactions: action.payload,
      };
    
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      };
    
    case 'SET_RATES':
      return {
        ...state,
        rates: action.payload,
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
    
    case 'SET_SELECTED_CRYPTO':
      return {
        ...state,
        selectedCrypto: action.payload,
      };
    
    default:
      return state;
  }
};

// =============================================================================
// CRYPTOCURRENCY PAYMENT PROVIDER
// =============================================================================
export const CryptoPaymentProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cryptoPaymentReducer, {
    wallets: [],
    balances: {},
    transactions: [],
    rates: {},
    isProcessing: false,
    error: null,
    settings: {
      enableBitcoin: true,
      enableEthereum: true,
      enableStablecoins: true,
      autoConvert: false,
      preferredCurrency: 'USDT',
      gasOptimization: true,
      confirmationSpeed: 'medium',
    },
    selectedCrypto: null,
  });

  // Initialize cryptocurrency payment system
  const initializeCryptoPayments = useCallback(async () => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Load wallets
      const wallets = await loadWallets();
      dispatch({ type: 'SET_WALLETS', payload: wallets });

      // Load balances
      const balances = await loadBalances(wallets);
      dispatch({ type: 'SET_BALANCES', payload: balances });

      // Load transactions
      const transactions = await loadTransactions();
      dispatch({ type: 'SET_TRANSACTIONS', payload: transactions });

      // Load exchange rates
      const rates = await loadExchangeRates();
      dispatch({ type: 'SET_RATES', payload: rates });

      // Set default crypto
      const defaultCrypto = wallets.find(w => w.type === state.settings.preferredCurrency) || wallets[0];
      dispatch({ type: 'SET_SELECTED_CRYPTO', payload: defaultCrypto });

      console.log('Cryptocurrency payment system initialized');
    } catch (error) {
      console.error('Error initializing crypto payments:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, [state.settings.preferredCurrency]);

  // Process cryptocurrency payment
  const processCryptoPayment = useCallback(async (paymentData) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Validate payment data
      const validatedData = await validatePaymentData(paymentData);
      
      // Get best rate
      const bestRate = await getBestRate(validatedData.crypto, validatedData.amount);
      
      // Create transaction
      const transaction = await createCryptoTransaction(validatedData, bestRate);
      
      // Sign transaction
      const signedTransaction = await signCryptoTransaction(transaction);
      
      // Broadcast transaction
      const broadcastResult = await broadcastTransaction(signedTransaction);
      
      // Wait for confirmation
      const confirmation = await waitForConfirmation(broadcastResult.txHash);
      
      // Update balances
      await updateBalances(confirmation);
      
      // Create payment record
      const paymentRecord = {
        id: `payment_${Date.now()}`,
        type: 'cryptocurrency',
        crypto: validatedData.crypto,
        amount: validatedData.amount,
        usdValue: bestRate.usdValue,
        txHash: broadcastResult.txHash,
        status: TRANSACTION_STATUS.COMPLETED,
        timestamp: Date.now(),
        confirmations: confirmation.confirmations,
        gasUsed: confirmation.gasUsed,
        blockNumber: confirmation.blockNumber,
      };

      dispatch({ type: 'ADD_TRANSACTION', payload: paymentRecord });

      return paymentRecord;
    } catch (error) {
      console.error('Error processing crypto payment:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, []);

  // Add crypto wallet
  const addCryptoWallet = useCallback(async (walletData) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Validate wallet data
      const validatedData = await validateWalletData(walletData);
      
      // Create wallet
      const wallet = await createCryptoWallet(validatedData);
      
      // Generate addresses
      const addresses = await generateAddresses(wallet);
      
      // Setup monitoring
      await setupWalletMonitoring(wallet);
      
      const newWallet = {
        id: `wallet_${Date.now()}`,
        ...wallet,
        addresses,
        balance: 0,
        created: Date.now(),
        active: true,
      };

      dispatch({ type: 'ADD_WALLET', payload: newWallet });

      // Update balances
      const balances = await loadBalances([newWallet]);
      dispatch({ type: 'SET_BALANCES', payload: { ...state.balances, ...balances } });

      return newWallet;
    } catch (error) {
      console.error('Error adding crypto wallet:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, [state.balances]);

  // Convert cryptocurrency
  const convertCrypto = useCallback(async (fromCrypto, toCrypto, amount) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Get exchange rate
      const rate = await getExchangeRate(fromCrypto, toCrypto);
      
      // Calculate converted amount
      const convertedAmount = amount * rate;
      
      // Estimate gas fees
      const gasEstimate = await estimateConversionGas(fromCrypto, toCrypto, amount);
      
      // Create conversion transaction
      const conversion = {
        fromCrypto,
        toCrypto,
        amount,
        convertedAmount,
        rate,
        gasEstimate,
        timestamp: Date.now(),
      };

      return conversion;
    } catch (error) {
      console.error('Error converting crypto:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return null;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, []);

  // Get portfolio value
  const getPortfolioValue = useCallback(async () => {
    try {
      let totalValue = 0;
      const portfolio = {};

      // Calculate value for each crypto
      Object.entries(state.balances).forEach(([crypto, balance]) => {
        const rate = state.rates[`${crypto}_USD`] || 0;
        const value = balance * rate;
        portfolio[crypto] = {
          balance,
          rate,
          value,
          percentage: 0,
        };
        totalValue += value;
      });

      // Calculate percentages
      Object.keys(portfolio).forEach(crypto => {
        portfolio[crypto].percentage = (portfolio[crypto].value / totalValue) * 100;
      });

      return {
        totalValue,
        portfolio,
        lastUpdated: Date.now(),
      };
    } catch (error) {
      console.error('Error calculating portfolio value:', error);
      return { totalValue: 0, portfolio: {} };
    }
  }, [state.balances, state.rates]);

  // Get payment methods
  const getPaymentMethods = useCallback(async () => {
    const methods = [];

    // Wallet methods
    state.wallets.forEach(wallet => {
      methods.push({
        type: PAYMENT_METHODS.WALLET,
        crypto: wallet.type,
        address: wallet.addresses[0],
        balance: state.balances[wallet.type] || 0,
        available: true,
      });
    });

    // Exchange methods
    if (state.settings.enableBitcoin) {
      methods.push({
        type: PAYMENT_METHODS.EXCHANGE,
        crypto: CRYPTO_TYPES.BITCOIN,
        exchanges: ['Coinbase', 'Binance', 'Kraken'],
        available: true,
      });
    }

    if (state.settings.enableEthereum) {
      methods.push({
        type: PAYMENT_METHODS.EXCHANGE,
        crypto: CRYPTO_TYPES.ETHEREUM,
        exchanges: ['Coinbase', 'Binance', 'Kraken'],
        available: true,
      });
    }

    // Stablecoin methods
    if (state.settings.enableStablecoins) {
      Object.values(STABLECOIN_TYPES).forEach(stablecoin => {
        methods.push({
          type: PAYMENT_METHODS.WALLET,
          crypto: stablecoin,
          address: `0x${stablecoin}...`,
          balance: state.balances[stablecoin] || 0,
          available: true,
        });
      });
    }

    return methods;
  }, [state.wallets, state.balances, state.settings]);

  // Helper functions
  const loadWallets = async () => {
    // Simulate loading wallets
    return [
      {
        id: 'wallet_1',
        type: CRYPTO_TYPES.BITCOIN,
        name: 'Bitcoin Wallet',
        addresses: ['1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa'],
        balance: 0.5,
        created: Date.now() - 86400000,
        active: true,
      },
      {
        id: 'wallet_2',
        type: CRYPTO_TYPES.ETHEREUM,
        name: 'Ethereum Wallet',
        addresses: ['0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0'],
        balance: 2.5,
        created: Date.now() - 172800000,
        active: true,
      },
      {
        id: 'wallet_3',
        type: STABLECOIN_TYPES.USDT,
        name: 'USDT Wallet',
        addresses: ['0x1234567890123456789012345678901234567890'],
        balance: 1000,
        created: Date.now() - 2592000000,
        active: true,
      },
    ];
  };

  const loadBalances = async (wallets) => {
    // Simulate loading balances
    const balances = {};
    wallets.forEach(wallet => {
      balances[wallet.type] = wallet.balance;
    });
    return balances;
  };

  const loadTransactions = async () => {
    // Simulate loading transactions
    return [
      {
        id: 'tx_1',
        type: 'cryptocurrency',
        crypto: CRYPTO_TYPES.BITCOIN,
        amount: 0.1,
        usdValue: 5000,
        txHash: '0xabc123...',
        status: TRANSACTION_STATUS.COMPLETED,
        timestamp: Date.now() - 3600000,
        confirmations: 12,
        gasUsed: 0,
        blockNumber: 12345,
      },
      {
        id: 'tx_2',
        type: 'cryptocurrency',
        crypto: CRYPTO_TYPES.ETHEREUM,
        amount: 0.5,
        usdValue: 1000,
        txHash: '0xdef456...',
        status: TRANSACTION_STATUS.COMPLETED,
        timestamp: Date.now() - 7200000,
        confirmations: 25,
        gasUsed: 21000,
        blockNumber: 12344,
      },
    ];
  };

  const loadExchangeRates = async () => {
    // Simulate loading exchange rates
    return {
      'BTC_USD': 50000,
      'ETH_USD': 2000,
      'LTC_USD': 150,
      'XRP_USD': 0.5,
      'ADA_USD': 1.2,
      'DOT_USD': 25,
      'LINK_USD': 15,
      'XLM_USD': 0.3,
      'USDT_USD': 1,
      'USDC_USD': 1,
      'DAI_USD': 1,
      'BUSD_USD': 1,
    };
  };

  const validatePaymentData = async (paymentData) => {
    const required = ['crypto', 'amount', 'recipient'];
    const missing = required.filter(field => !paymentData[field]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }
    
    if (paymentData.amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }
    
    return paymentData;
  };

  const getBestRate = async (crypto, amount) => {
    const rates = await loadExchangeRates();
    const rate = rates[`${crypto}_USD`] || 1;
    
    return {
      crypto,
      amount,
      usdValue: amount * rate,
      rate,
      timestamp: Date.now(),
    };
  };

  const createCryptoTransaction = async (paymentData, rate) => {
    // Simulate transaction creation
    return {
      from: '0x1234567890123456789012345678901234567890',
      to: paymentData.recipient,
      value: paymentData.amount,
      gas: 21000,
      gasPrice: 20000000000,
      nonce: 123,
      data: '0x',
    };
  };

  const signCryptoTransaction = async (transaction) => {
    // Simulate transaction signing
    return {
      ...transaction,
      signature: '0xsignature...',
      signed: true,
    };
  };

  const broadcastTransaction = async (signedTransaction) => {
    // Simulate transaction broadcasting
    return {
      txHash: '0xabcdef1234567890',
      status: 'broadcasted',
      timestamp: Date.now(),
    };
  };

  const waitForConfirmation = async (txHash) => {
    // Simulate waiting for confirmation
    return {
      txHash,
      confirmations: 12,
      blockNumber: 12345,
      gasUsed: 21000,
      status: 'confirmed',
    };
  };

  const updateBalances = async (confirmation) => {
    // Simulate balance updates
    console.log('Balances updated for transaction:', confirmation.txHash);
  };

  const validateWalletData = async (walletData) => {
    const required = ['type', 'name'];
    const missing = required.filter(field => !walletData[field]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }
    
    return walletData;
  };

  const createCryptoWallet = async (walletData) => {
    // Simulate wallet creation
    return {
      ...walletData,
      privateKey: '0xprivatekey...',
      publicKey: '0xpublickey...',
      mnemonic: 'abandon ability able about above absent absorb abstract absurd abuse access',
    };
  };

  const generateAddresses = async (wallet) => {
    // Simulate address generation
    const addresses = [];
    for (let i = 0; i < 5; i++) {
      addresses.push(`0x${wallet.type.toLowerCase()}_address_${i}`);
    }
    return addresses;
  };

  const setupWalletMonitoring = async (wallet) => {
    // Simulate monitoring setup
    console.log('Monitoring setup for wallet:', wallet.id);
  };

  const getExchangeRate = async (fromCrypto, toCrypto) => {
    const rates = await loadExchangeRates();
    const fromRate = rates[`${fromCrypto}_USD`] || 1;
    const toRate = rates[`${toCrypto}_USD`] || 1;
    return fromRate / toRate;
  };

  const estimateConversionGas = async (fromCrypto, toCrypto, amount) => {
    // Simulate gas estimation
    return 50000;
  };

  // Update settings
  const updateSettings = useCallback((settings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
  }, []);

  // Select cryptocurrency
  const selectCrypto = useCallback((crypto) => {
    dispatch({ type: 'SET_SELECTED_CRYPTO', payload: crypto });
  }, []);

  // Initialize
  useEffect(() => {
    initializeCryptoPayments();
  }, [initializeCryptoPayments]);

  const value = {
    ...state,
    initializeCryptoPayments,
    processCryptoPayment,
    addCryptoWallet,
    convertCrypto,
    getPortfolioValue,
    getPaymentMethods,
    selectCrypto,
    updateSettings,
  };

  return (
    <CryptoPaymentContext.Provider value={value}>
      {children}
    </CryptoPaymentContext.Provider>
  );
};

// =============================================================================
// USE CRYPTOCURRENCY PAYMENT HOOK
// =============================================================================
export const useCryptoPayment = () => {
  const context = useContext(CryptoPaymentContext);
  if (!context) {
    throw new Error('useCryptoPayment must be used within a CryptoPaymentProvider');
  }
  return context;
};

// =============================================================================
// CRYPTOCURRENCY PAYMENT DASHBOARD COMPONENT
// =============================================================================
export const CryptoPaymentDashboard = ({ style }) => {
  const { 
    wallets, 
    balances, 
    transactions, 
    rates, 
    selectedCrypto,
    portfolioValue,
    isProcessing,
    processCryptoPayment,
    addCryptoWallet,
    convertCrypto,
    getPortfolioValue,
  } = useCryptoPayment();

  const [portfolio, setPortfolio] = useState(null);

  useEffect(() => {
    loadPortfolio();
  }, [balances, rates]);

  const loadPortfolio = async () => {
    const portfolioData = await getPortfolioValue();
    setPortfolio(portfolioData);
  };

  const handlePayment = async () => {
    try {
      const payment = await processCryptoPayment({
        crypto: selectedCrypto?.type || CRYPTO_TYPES.BITCOIN,
        amount: 0.01,
        recipient: '0x1234567890123456789012345678901234567890',
      });
      
      Alert.alert('Success', 'Payment processed successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to process payment');
    }
  };

  const handleAddWallet = async () => {
    try {
      const wallet = await addCryptoWallet({
        type: CRYPTO_TYPES.ETHEREUM,
        name: 'New Ethereum Wallet',
      });
      
      Alert.alert('Success', 'Wallet added successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to add wallet');
    }
  };

  const handleConvert = async () => {
    try {
      const conversion = await convertCrypto(
        CRYPTO_TYPES.BITCOIN,
        CRYPTO_TYPES.ETHEREUM,
        0.01
      );
      
      if (conversion) {
        Alert.alert(
          'Conversion Result',
          `0.01 BTC = ${conversion.convertedAmount.toFixed(6)} ETH\nRate: ${conversion.rate.toFixed(2)}`
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to convert crypto');
    }
  };

  return (
    <ScrollView style={[styles.dashboardContainer, style]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cryptocurrency Payments</Text>
        <View style={styles.statusBadge}>
          <Activity size={16} color={Colors.success} />
          <Text style={styles.statusText}>Active</Text>
        </View>
      </View>
      
      {portfolio && (
        <View style={styles.portfolioSection}>
          <Text style={styles.sectionTitle}>Portfolio Value</Text>
          <Text style={styles.totalValue}>${portfolio.totalValue.toLocaleString()}</Text>
          <Text style={styles.lastUpdated}>
            Updated: {new Date(portfolio.lastUpdated).toLocaleTimeString()}
          </Text>
          
          <View style={styles.portfolioChart}>
            {Object.entries(portfolio.portfolio).map(([crypto, data]) => (
              <View key={crypto} style={styles.portfolioItem}>
                <View style={styles.portfolioHeader}>
                  <Text style={styles.cryptoName}>{crypto}</Text>
                  <Text style={styles.cryptoPercentage}>
                    {data.percentage.toFixed(1)}%
                  </Text>
                </View>
                <Text style={styles.cryptoBalance}>
                  {data.balance} {crypto}
                </Text>
                <Text style={styles.cryptoValue}>
                  ${data.value.toLocaleString()}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
      
      <View style={styles.walletsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Wallets</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleAddWallet}>
            <Text style={styles.addButtonText}>+ Add</Text>
          </TouchableOpacity>
        </View>
        
        {wallets.map((wallet, index) => (
          <View key={index} style={styles.walletCard}>
            <View style={styles.walletHeader}>
              <Text style={styles.walletName}>{wallet.name}</Text>
              <Text style={[styles.walletStatus, wallet.active ? styles.active : styles.inactive]}>
                {wallet.active ? 'Active' : 'Inactive'}
              </Text>
            </View>
            
            <Text style={styles.walletType}>{wallet.type}</Text>
            <Text style={styles.walletAddress}>
              {wallet.addresses[0]?.slice(0, 10)}...{wallet.addresses[0]?.slice(-8)}
            </Text>
            
            <View style={styles.walletBalance}>
              <Text style={styles.balanceLabel}>Balance</Text>
              <Text style={styles.balanceValue}>
                {balances[wallet.type] || 0} {wallet.type}
              </Text>
              <Text style={styles.balanceUSD}>
                ${((balances[wallet.type] || 0) * (rates[`${wallet.type}_USD`] || 1)).toLocaleString()}
              </Text>
            </View>
          </View>
        ))}
      </View>
      
      <View style={styles.transactionsSection}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {transactions.slice(0, 5).map((transaction, index) => (
          <View key={index} style={styles.transactionCard}>
            <View style={styles.transactionHeader}>
              <Text style={styles.transactionCrypto}>{transaction.crypto}</Text>
              <View style={[styles.statusBadge, styles[transaction.status]]}>
                <Text style={styles.statusText}>{transaction.status}</Text>
              </View>
            </View>
            
            <Text style={styles.transactionAmount}>
              {transaction.amount} {transaction.crypto}
            </Text>
            <Text style={styles.transactionUSD}>
              ${transaction.usdValue.toLocaleString()}
            </Text>
            <Text style={styles.transactionHash}>
              {transaction.txHash?.slice(0, 10)}...{transaction.txHash?.slice(-8)}
            </Text>
            <Text style={styles.transactionTime}>
              {new Date(transaction.timestamp).toLocaleString()}
            </Text>
          </View>
        ))}
      </View>
      
      <View style={styles.actionsSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <TouchableOpacity style={styles.actionButton} onPress={handlePayment}>
          <Send size={20} color={Colors.white} />
          <Text style={styles.actionButtonText}>Make Payment</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.actionButton, styles.convertButton]} onPress={handleConvert}>
          <ArrowRight size={20} color={Colors.white} />
          <Text style={styles.actionButtonText}>Convert Crypto</Text>
        </TouchableOpacity>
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
  portfolioSection: {
    padding: 20,
    backgroundColor: Colors.gray50,
    margin: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalValue: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.info,
    marginBottom: 4,
  },
  lastUpdated: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 16,
  },
  portfolioChart: {
    gap: 12,
  },
  portfolioItem: {
    backgroundColor: Colors.white,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  portfolioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cryptoName: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.gray900,
  },
  cryptoPercentage: {
    fontSize: 12,
    color: Colors.gray700,
  },
  cryptoBalance: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 2,
  },
  cryptoValue: {
    fontSize: 14,
    color: Colors.info,
  },
  walletsSection: {
    padding: 16,
  },
  addButton: {
    backgroundColor: Colors.info,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  addButtonText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '500',
  },
  walletCard: {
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
  walletHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  walletName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
  },
  walletStatus: {
    fontSize: 12,
    fontWeight: '500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  active: {
    backgroundColor: Colors.success,
    color: Colors.white,
  },
  inactive: {
    backgroundColor: '#6B7280',
    color: Colors.white,
  },
  walletType: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 4,
  },
  walletAddress: {
    fontSize: 12,
    color: Colors.gray700,
    fontFamily: 'monospace',
    marginBottom: 8,
  },
  walletBalance: {
    gap: 4,
  },
  balanceLabel: {
    fontSize: 12,
    color: Colors.gray700,
  },
  balanceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
  },
  balanceUSD: {
    fontSize: 14,
    color: Colors.info,
  },
  transactionsSection: {
    padding: 16,
  },
  transactionCard: {
    backgroundColor: Colors.gray50,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionCrypto: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.gray900,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 2,
  },
  transactionUSD: {
    fontSize: 14,
    color: Colors.info,
    marginBottom: 2,
  },
  transactionHash: {
    fontSize: 10,
    color: Colors.gray700,
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  transactionTime: {
    fontSize: 10,
    color: Colors.gray400,
  },
  actionsSection: {
    padding: 16,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.info,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  convertButton: {
    backgroundColor: Colors.success,
  },
  actionButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  pending: {
    backgroundColor: Colors.warning,
  },
  processing: {
    backgroundColor: Colors.info,
  },
  confirmed: {
    backgroundColor: Colors.success,
  },
  completed: {
    backgroundColor: Colors.success,
  },
  failed: {
    backgroundColor: Colors.error,
  },
  cancelled: {
    backgroundColor: '#6B7280',
  },
  refunded: {
    backgroundColor: '#8B5CF6',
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

export default CryptoPaymentProvider;
