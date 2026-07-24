'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/hooks/useUnifiedAuth';
import api from '@/services/api';
import type { AIProviderName } from '@/lib/ai/providers';
import { Settings, Save, RefreshCw, AlertTriangle, CheckCircle, Database, Shield, Globe } from 'lucide-react';

interface SystemSettings {
  platformName: string;
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  maxPropertiesPerHost: number;
  commissionRate: number;
  supportEmail: string;
  emergencyMode: boolean;
  apiRateLimit: number;
  sessionTimeout: number;
  aiProvider: AIProviderName;
  aiModel: string;
}

const defaultSettings: SystemSettings = {
  platformName: 'Hearth',
  maintenanceMode: false,
  registrationEnabled: true,
  maxPropertiesPerHost: 10,
  commissionRate: 15,
  supportEmail: 'support@hearth.app',
  emergencyMode: false,
  apiRateLimit: 1000,
  sessionTimeout: 24,
  aiProvider: 'openai',
  aiModel: '',
};

export default function SystemSettings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<SystemSettings>(defaultSettings);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      try {
        const [systemResult, aiResult] = await Promise.allSettled([
          api.get('/super-admin/system-settings'),
          fetch('/api/ai-provider').then(async (response) => {
            const data = await response.json();
            if (!response.ok) throw new Error(data?.error || 'Unable to load AI provider settings');
            return data;
          }),
        ]);

        if (systemResult.status === 'fulfilled') {
          setSettings((prev) => ({
            ...prev,
            ...systemResult.value.data.data,
          }));
        }

        if (aiResult.status === 'fulfilled') {
          setSettings((prev) => ({
            ...prev,
            aiProvider: aiResult.value.provider || 'openai',
            aiModel: aiResult.value.model || '',
          }));
        }
      } catch (err: any) {
        setMessage({ type: 'error', text: err?.message || 'Unable to load system settings' });
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const systemPayload = {
        platformName: settings.platformName,
        maintenanceMode: settings.maintenanceMode,
        registrationEnabled: settings.registrationEnabled,
        maxPropertiesPerHost: settings.maxPropertiesPerHost,
        commissionRate: settings.commissionRate,
        supportEmail: settings.supportEmail,
        emergencyMode: settings.emergencyMode,
        apiRateLimit: settings.apiRateLimit,
        sessionTimeout: settings.sessionTimeout,
      };

      const [systemResponse, aiResponse] = await Promise.all([
        api.put('/super-admin/system-settings', systemPayload),
        fetch('/api/ai-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: settings.aiProvider,
          model: settings.aiModel || undefined,
        }),
        }),
      ]);

      const data = await aiResponse.json();
      if (!aiResponse.ok) {
        throw new Error(data?.error || 'Failed to update AI provider settings');
      }

      setSettings((prev) => ({ ...prev, ...systemResponse.data.data }));
      setMessage({
        type: 'success',
        text: systemResponse.data.persisted
          ? 'System settings saved successfully.'
          : 'System settings accepted. Create the platform_settings table to persist them.',
      });
    } catch (error: any) {
      setMessage({ type: 'error', text: error?.message || 'Failed to update system settings' });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const systemPayload = {
        platformName: defaultSettings.platformName,
        maintenanceMode: defaultSettings.maintenanceMode,
        registrationEnabled: defaultSettings.registrationEnabled,
        maxPropertiesPerHost: defaultSettings.maxPropertiesPerHost,
        commissionRate: defaultSettings.commissionRate,
        supportEmail: defaultSettings.supportEmail,
        emergencyMode: defaultSettings.emergencyMode,
        apiRateLimit: defaultSettings.apiRateLimit,
        sessionTimeout: defaultSettings.sessionTimeout,
      };

      await Promise.all([
        api.put('/super-admin/system-settings', systemPayload),
        fetch('/api/ai-provider', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: defaultSettings.aiProvider,
            model: undefined,
          }),
        }),
      ]);

      setSettings(defaultSettings);

      setMessage({ type: 'success', text: 'Settings reset to defaults' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to reset settings' });
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-bnb-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-bnb-cream tracking-tight">System Configuration</h1>
          <p className="text-sm font-medium text-bnb-silver/40 mt-1">Platform-wide system settings (Super Admin only)</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handleReset}
            disabled={saving}
            className="h-10 px-6 border-error/20 text-error hover:bg-error/10"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset to Defaults
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary h-10 px-6 gap-2"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <Card className={message.type === 'success' ? 'border-success/20 bg-success/5' : 'border-error/20 bg-error/5'}>
          <div className="flex items-center gap-3 p-4">
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-success" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-error" />
            )}
            <span className={message.type === 'success' ? 'text-success' : 'text-error'}>
              {message.text}
            </span>
          </div>
        </Card>
      )}

      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Platform Settings */}
        <Card variant="glass" className="p-6">
          <h2 className="text-xl font-bold text-bnb-cream mb-6 flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Platform Settings
          </h2>

          <div className="space-y-6">
            <Input
              label="Platform Name"
              value={settings.platformName}
              onChange={(e) => setSettings(prev => ({ ...prev, platformName: e.target.value }))}
              placeholder="Enter platform name"
            />

            <Input
              label="Support Email"
              value={settings.supportEmail}
              onChange={(e) => setSettings(prev => ({ ...prev, supportEmail: e.target.value }))}
              type="email"
              placeholder="support@mira.app"
            />

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-bnb-cream">Maintenance Mode</label>
              <button
                onClick={() => setSettings(prev => ({ ...prev, maintenanceMode: !prev.maintenanceMode }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.maintenanceMode ? 'bg-error' : 'bg-bnb-silver/20'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.maintenanceMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-bnb-cream">Emergency Mode</label>
              <button
                onClick={() => setSettings(prev => ({ ...prev, emergencyMode: !prev.emergencyMode }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.emergencyMode ? 'bg-bnb-accent' : 'bg-bnb-silver/20'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.emergencyMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-bnb-cream">User Registration</label>
              <button
                onClick={() => setSettings(prev => ({ ...prev, registrationEnabled: !prev.registrationEnabled }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  settings.registrationEnabled ? 'bg-bnb-accent' : 'bg-bnb-silver/20'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    settings.registrationEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </Card>

        {/* Business Settings */}
        <Card variant="glass" className="p-6">
          <h2 className="text-xl font-bold text-bnb-cream mb-6">Business Rules</h2>

          <div className="space-y-6">
            <Input
              label="Max Properties per Host"
              value={settings.maxPropertiesPerHost.toString()}
              onChange={(e) => setSettings(prev => ({ ...prev, maxPropertiesPerHost: parseInt(e.target.value) || 0 }))}
              type="number"
              min="1"
              max="100"
            />

            <Input
              label="Commission Rate (%)"
              value={settings.commissionRate.toString()}
              onChange={(e) => setSettings(prev => ({ ...prev, commissionRate: parseFloat(e.target.value) || 0 }))}
              type="number"
              min="0"
              max="50"
              step="0.1"
            />
          </div>
        </Card>

        {/* Technical Settings */}
        <Card variant="glass" className="p-6">
          <h2 className="text-xl font-bold text-bnb-cream mb-6 flex items-center gap-2">
            <Database className="w-5 h-5" />
            Technical Settings
          </h2>

          <div className="space-y-6">
            <Input
              label="API Rate Limit (requests/hour)"
              value={settings.apiRateLimit.toString()}
              onChange={(e) => setSettings(prev => ({ ...prev, apiRateLimit: parseInt(e.target.value) || 0 }))}
              type="number"
              min="100"
              max="10000"
            />

            <Input
              label="Session Timeout (hours)"
              value={settings.sessionTimeout.toString()}
              onChange={(e) => setSettings(prev => ({ ...prev, sessionTimeout: parseInt(e.target.value) || 0 }))}
              type="number"
              min="1"
              max="168"
            />

            <div className="space-y-4">
              <label className="text-sm font-medium text-bnb-cream">AI Provider</label>
              <select
                value={settings.aiProvider}
                onChange={(e) => setSettings(prev => ({ ...prev, aiProvider: e.target.value as AIProviderName }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-bnb-cream outline-none focus:ring-1 focus:ring-bnb-accent/50"
              >
                <option value="openai">OpenAI</option>
                <option value="mistral">Mistral</option>
              </select>
            </div>

            <Input
              label="AI Model Override"
              value={settings.aiModel}
              onChange={(e) => setSettings(prev => ({ ...prev, aiModel: e.target.value }))}
              placeholder="Leave blank to use provider default"
            />
          </div>
        </Card>
      </div>

      {/* Warning Section */}
      <Card variant="glass" className="p-6 border-bnb-accent/20 bg-bnb-accent/5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-400 mt-0.5" />
          <div>
            <h3 className="font-bold text-orange-400 mb-2 flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Super Admin Access Only
            </h3>
            <p className="text-sm text-bnb-silver/60">
              These settings affect the entire platform and are only accessible to Super Administrators.
              Changes here impact all users, hosts, API behavior, and system functionality.
              Please review changes carefully before saving.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
