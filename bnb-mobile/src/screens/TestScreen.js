import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { runIntegrationTests, quickHealthCheck } from '../utils/integrationTest';import { Colors } from '../constants/colors';


const TestScreen = () => {
  const [testResults, setTestResults] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [healthStatus, setHealthStatus] = useState('unknown');

  useEffect(() => {
    // Run quick health check on component mount
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const isHealthy = await quickHealthCheck();
      setHealthStatus(isHealthy ? 'healthy' : 'unhealthy');
    } catch (error) {
      setHealthStatus('error');
    }
  };

  const runTests = async () => {
    setIsRunning(true);
    setTestResults(null);
    
    try {
      const results = await runIntegrationTests();
      setTestResults(results);
      
      // Show alert with results
      const message = results.overall 
        ? '🎉 Integration tests PASSED!' 
        : '❌ Some tests failed. Check console for details.';
      
      Alert.alert('Test Results', message);
    } catch (error) {
      Alert.alert('Error', 'Tests failed to run');
      console.error('Test error:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const getHealthColor = () => {
    switch (healthStatus) {
      case 'healthy': return '#4CAF50';
      case 'unhealthy': return '#F44336';
      case 'error': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  const getResultColor = (result) => {
    return result ? '#4CAF50' : '#F44336';
  };

  return (
    <ScrollView style={{ flex: 1, padding: 20, backgroundColor: Colors.gray100 }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20 }}>
        🧪 Integration Testing
      </Text>
      
      {/* Health Status */}
      <View style={{ 
        backgroundColor: 'white', 
        padding: 15, 
        borderRadius: 8, 
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: getHealthColor()
      }}>
        <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 5 }}>
          Backend Health
        </Text>
        <Text style={{ color: getHealthColor(), fontWeight: '500' }}>
          Status: {healthStatus.toUpperCase()}
        </Text>
      </View>

      {/* Test Results */}
      {testResults && (
        <View style={{ backgroundColor: 'white', padding: 15, borderRadius: 8, marginBottom: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
            Test Results
          </Text>
          
          <View style={{ marginBottom: 10 }}>
            <Text style={{ color: getResultColor(testResults.backend) }}>
              {testResults.backend ? '✅' : '❌'} Backend Connectivity
            </Text>
          </View>
          
          <View style={{ marginBottom: 10 }}>
            <Text style={{ color: getResultColor(testResults.authentication) }}>
              {testResults.authentication ? '✅' : '❌'} Authentication
            </Text>
          </View>
          
          <View style={{ marginBottom: 10 }}>
            <Text style={{ color: getResultColor(testResults.phoneAuth) }}>
              {testResults.phoneAuth ? '✅' : '❌'} Phone Authentication
            </Text>
          </View>
          
          <View style={{ marginBottom: 10 }}>
            <Text style={{ color: getResultColor(testResults.properties) }}>
              {testResults.properties ? '✅' : '❌'} Properties API
            </Text>
          </View>
          
          <View style={{ marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#eee' }}>
            <Text style={{ 
              fontSize: 16, 
              fontWeight: 'bold', 
              color: getResultColor(testResults.overall) 
            }}>
              Overall: {testResults.overall ? 'PASSED' : 'FAILED'}
            </Text>
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <TouchableOpacity
        style={{
          backgroundColor: isRunning ? '#ccc' : '#2196F3',
          padding: 15,
          borderRadius: 8,
          alignItems: 'center',
          marginBottom: 10
        }}
        onPress={runTests}
        disabled={isRunning}
      >
        <Text style={{ color: 'white', fontSize: 16, fontWeight: 'bold' }}>
          {isRunning ? 'Running Tests...' : '🚀 Run Integration Tests'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={{
          backgroundColor: '#4CAF50',
          padding: 15,
          borderRadius: 8,
          alignItems: 'center'
        }}
        onPress={checkHealth}
      >
        <Text style={{ color: 'white', fontSize: 16, fontWeight: 'bold' }}>
          🔄 Check Health
        </Text>
      </TouchableOpacity>

      {/* Instructions */}
      <View style={{ backgroundColor: '#fff3cd', padding: 15, borderRadius: 8, marginTop: 20 }}>
        <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 5 }}>
          📋 Instructions
        </Text>
        <Text style={{ fontSize: 14, lineHeight: 20 }}>
          1. Ensure the backend server is running on localhost:5000{'\n'}
          2. Tap &quot;Run Integration Tests&quot; to test all endpoints{'\n'}
          3. Check results for each component{'\n'}
          4. Use &quot;Check Health&quot; for quick connectivity test
        </Text>
      </View>
    </ScrollView>
  );
};

export default TestScreen;
