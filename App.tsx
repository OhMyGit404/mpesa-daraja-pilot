import React, { useState, useCallback, useMemo } from 'react';
import { DEFAULT_CONFIG, MOCK_CALLBACK_SUCCESS, MOCK_CALLBACK_CANCELLED, MOCK_CALLBACK_FAILED } from './constants';
import { DarajaConfig, TransactionDetails, LogEntry, NetworkStatus, SimulationResult } from './types';
import { Icons } from './components/Icons';
import { Logger } from './components/Logger';
import { CodeGenerator } from './components/CodeGenerator';
import { HelpModal } from './components/HelpModal';
import { explainError } from './services/geminiService';
import { format } from 'date-fns';

function App() {
  const [activeTab, setActiveTab] = useState<'simulator' | 'code'>('simulator');
  const [status, setStatus] = useState<NetworkStatus>(NetworkStatus.IDLE);
  const [config, setConfig] = useState<DarajaConfig>(DEFAULT_CONFIG);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [showHelp, setShowHelp] = useState(false);
  
  const [transaction, setTransaction] = useState<TransactionDetails>({
    phoneNumber: '254700000000',
    amount: 100,
    accountReference: 'INV-001',
    transactionDesc: 'Payment for Services'
  });

  const [simResultCode, setSimResultCode] = useState<'0' | '1032' | '1'>('0');
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);

  const addLog = (type: LogEntry['type'], message: string, payload?: any) => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      type,
      message,
      payload
    }]);
  };

  // Helper to generate the Password
  const generatePassword = useCallback(() => {
    const timestamp = format(new Date(), 'yyyyMMddHHmmss');
    const raw = `${config.shortcode}${config.passkey}${timestamp}`;
    // In browser we use btoa, in node Buffer.
    const password = btoa(raw);
    return { password, timestamp };
  }, [config.shortcode, config.passkey]);

  const handleSimulate = async () => {
    if (status === NetworkStatus.LOADING) return;

    setStatus(NetworkStatus.LOADING);
    setAiExplanation(null);
    addLog('info', 'Starting STK Push simulation...');

    // 1. Simulate Auth
    addLog('outgoing', 'Generating OAuth Token...', {
      url: 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      auth: `Basic ${btoa(config.consumerKey + ':' + config.consumerSecret)}`
    });
    
    await new Promise(r => setTimeout(r, 800));
    addLog('success', 'Token Generated', { access_token: "c9R4...Simulated...Token", expires_in: "3599" });

    // 2. Prepare Payload
    const { password, timestamp } = generatePassword();
    const payload = {
      BusinessShortCode: config.shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: config.type === 'Paybill' ? 'CustomerPayBillOnline' : 'CustomerBuyGoodsOnline',
      Amount: transaction.amount,
      PartyA: transaction.phoneNumber,
      PartyB: config.shortcode,
      PhoneNumber: transaction.phoneNumber,
      CallBackURL: "https://mydomain.com/path",
      AccountReference: transaction.accountReference,
      TransactionDesc: transaction.transactionDesc
    };

    addLog('outgoing', 'Sending STK Push Request', payload);
    
    await new Promise(r => setTimeout(r, 1200));

    // 3. Simulate Response
    const response: SimulationResult = {
      MerchantRequestID: "18944-6490332-1",
      CheckoutRequestID: "ws_CO_26022024162412852718903214",
      ResponseCode: "0",
      ResponseDescription: "Success. Request accepted for processing",
      CustomerMessage: "Success. Request accepted for processing"
    };
    
    addLog('success', 'STK Push Accepted', response);
    setStatus(NetworkStatus.SUCCESS);

    // 4. Simulate Callback (Simulated delay for user action)
    addLog('info', 'Waiting for user action on mobile...');
    
    await new Promise(r => setTimeout(r, 3000));

    let callbackData;
    if (simResultCode === '0') callbackData = MOCK_CALLBACK_SUCCESS;
    else if (simResultCode === '1032') callbackData = MOCK_CALLBACK_CANCELLED;
    else callbackData = MOCK_CALLBACK_FAILED;

    const resultCode = callbackData.Body.stkCallback.ResultCode;

    if (resultCode === 0) {
      addLog('incoming', 'Callback Received: Success', callbackData);
      setStatus(NetworkStatus.CALLBACK_RECEIVED);
    } else {
      addLog('error', `Callback Received: Failed (${resultCode})`, callbackData);
      setStatus(NetworkStatus.ERROR);
      
      // Trigger Gemini explanation for error
      const explanation = await explainError(
        resultCode.toString(), 
        callbackData.Body.stkCallback.ResultDesc
      );
      setAiExplanation(explanation);
    }
  };

  const { password, timestamp } = useMemo(() => generatePassword(), [generatePassword]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans">
      
      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />

      {/* Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="bg-mpesa p-1.5 rounded-lg">
            <Icons.Smartphone className="text-white" size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">Daraja<span className="text-mpesa">Pilot</span></h1>
          <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700 hidden sm:inline-block">Sandbox Simulator</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
             <button 
               onClick={() => setActiveTab('simulator')}
               className={`text-xs font-medium px-3 py-1.5 rounded transition-all ${activeTab === 'simulator' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
             >
               Simulator
             </button>
             <button 
               onClick={() => setActiveTab('code')}
               className={`text-xs font-medium px-3 py-1.5 rounded transition-all ${activeTab === 'code' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
             >
               Integration
             </button>
          </div>
          
          <div className="h-5 w-px bg-slate-800 hidden sm:block"></div>
          
          <button 
            onClick={() => setShowHelp(true)}
            className="text-slate-500 hover:text-white transition-colors flex items-center gap-2"
          >
            <Icons.HelpCircle size={20} />
          </button>

          <a 
            href="https://github.com/ohmygit404/mpesa-daraja-pilot" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-slate-500 hover:text-white transition-colors"
            title="View on GitHub"
          >
            <Icons.Github size={20} />
          </a>
        </div>
      </header>

      {/* Main Layout */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Configuration */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 space-y-4">
            <div className="flex items-center gap-2 text-white mb-2">
              <Icons.Settings size={18} className="text-mpesa" />
              <h2 className="font-semibold">Credentials</h2>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-500 font-medium block mb-1">Consumer Key</label>
                <div className="relative">
                  <input 
                    type="password"
                    value={config.consumerKey}
                    onChange={(e) => setConfig({...config, consumerKey: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-300 focus:border-mpesa outline-none font-mono"
                  />
                  <Icons.Key size={12} className="absolute right-3 top-2.5 text-slate-600" />
                </div>
              </div>
              <div>
                <label className="text-xs text-slate-500 font-medium block mb-1">Consumer Secret</label>
                <input 
                  type="password"
                  value={config.consumerSecret}
                  onChange={(e) => setConfig({...config, consumerSecret: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-300 focus:border-mpesa outline-none font-mono"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 font-medium block mb-1">Passkey</label>
                <input 
                  type="password"
                  value={config.passkey}
                  onChange={(e) => setConfig({...config, passkey: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-300 focus:border-mpesa outline-none font-mono"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 space-y-4">
            <div className="flex items-center gap-2 text-white mb-2">
              <Icons.Server size={18} className="text-mpesa" />
              <h2 className="font-semibold">Environment</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 font-medium block mb-1">Shortcode</label>
                <input 
                  type="text"
                  value={config.shortcode}
                  onChange={(e) => setConfig({...config, shortcode: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-300 focus:border-mpesa outline-none font-mono"
                />
              </div>
              <div>
                 <label className="text-xs text-slate-500 font-medium block mb-1">Type</label>
                 <select 
                   value={config.type}
                   onChange={(e) => setConfig({...config, type: e.target.value as any})}
                   className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-300 focus:border-mpesa outline-none"
                 >
                   <option>Paybill</option>
                   <option>Till</option>
                 </select>
              </div>
            </div>
          </div>
        </div>

        {/* Center & Right Column content depends on Tab */}
        {activeTab === 'simulator' ? (
          <>
            {/* Center Column: Transaction Form */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-mpesa via-mpesa-light to-mpesa"></div>
                
                <h2 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
                  <Icons.CreditCard className="text-mpesa" />
                  Initiate STK Push
                </h2>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-1">Phone Number</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-slate-500 text-sm font-mono">+</span>
                      <input 
                        type="text"
                        value={transaction.phoneNumber}
                        onChange={(e) => setTransaction({...transaction, phoneNumber: e.target.value})}
                        className="w-full pl-6 pr-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-1 focus:ring-mpesa focus:border-mpesa outline-none transition-all font-mono"
                        placeholder="2547..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Amount (KES)</label>
                      <input 
                        type="number"
                        value={transaction.amount}
                        onChange={(e) => setTransaction({...transaction, amount: Number(e.target.value)})}
                        className="w-full px-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-1 focus:ring-mpesa focus:border-mpesa outline-none transition-all font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Account Ref</label>
                      <input 
                        type="text"
                        value={transaction.accountReference}
                        onChange={(e) => setTransaction({...transaction, accountReference: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-1 focus:ring-mpesa focus:border-mpesa outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                     <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                     <input 
                        type="text"
                        value={transaction.transactionDesc}
                        onChange={(e) => setTransaction({...transaction, transactionDesc: e.target.value})}
                        className="w-full px-4 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white focus:ring-1 focus:ring-mpesa focus:border-mpesa outline-none transition-all"
                      />
                  </div>

                  {/* Simulation Controls */}
                  <div className="pt-4 border-t border-slate-800 mt-4">
                     <label className="block text-xs font-medium text-slate-500 mb-2 uppercase tracking-wide">Simulation Outcome</label>
                     <div className="flex gap-2">
                       <button 
                         onClick={() => setSimResultCode('0')}
                         className={`flex-1 py-1.5 text-xs rounded border ${simResultCode === '0' ? 'bg-green-500/20 border-green-500/50 text-green-400' : 'bg-slate-950 border-slate-800 text-slate-500'}`}
                       >
                         Success
                       </button>
                       <button 
                         onClick={() => setSimResultCode('1032')}
                         className={`flex-1 py-1.5 text-xs rounded border ${simResultCode === '1032' ? 'bg-orange-500/20 border-orange-500/50 text-orange-400' : 'bg-slate-950 border-slate-800 text-slate-500'}`}
                       >
                         Cancelled
                       </button>
                       <button 
                         onClick={() => setSimResultCode('1')}
                         className={`flex-1 py-1.5 text-xs rounded border ${simResultCode === '1' ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'bg-slate-950 border-slate-800 text-slate-500'}`}
                       >
                         Failed
                       </button>
                     </div>
                  </div>

                  <button 
                    onClick={handleSimulate}
                    disabled={status === NetworkStatus.LOADING}
                    className="w-full bg-mpesa hover:bg-mpesa-dark text-white font-semibold py-3 rounded-lg shadow-lg shadow-mpesa/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                  >
                    {status === NetworkStatus.LOADING ? (
                      <>
                        <Icons.Activity className="animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Icons.Play size={18} />
                        Simulate Request
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Live Preview */}
              <div className="bg-slate-900 rounded-xl border border-slate-800 p-4">
                 <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Generated Live Values</h3>
                 <div className="space-y-2">
                   <div className="bg-slate-950 p-2 rounded border border-slate-800 flex justify-between items-center group">
                      <div className="text-xs text-slate-500">Password</div>
                      <code className="text-xs text-blue-300 font-mono truncate max-w-[200px]">{password}</code>
                   </div>
                   <div className="bg-slate-950 p-2 rounded border border-slate-800 flex justify-between items-center group">
                      <div className="text-xs text-slate-500">Timestamp</div>
                      <code className="text-xs text-yellow-300 font-mono">{timestamp}</code>
                   </div>
                 </div>
              </div>
            </div>

            {/* Right Column: Logs & Analysis */}
            <div className="lg:col-span-5 flex flex-col gap-6 h-[600px] lg:h-auto">
              <Logger logs={logs} />
              
              {/* Error Explanation Area */}
              {aiExplanation && (
                <div className="bg-slate-900 border border-red-500/30 rounded-lg p-4 animate-fade-in shadow-lg shadow-red-900/10">
                  <div className="flex items-center gap-2 mb-2 text-red-400">
                    <Icons.AlertCircle size={16} />
                    <h3 className="font-semibold text-sm">AI Analysis</h3>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">{aiExplanation}</p>
                </div>
              )}
            </div>
          </>
        ) : (
          /* Code Generation View */
          <div className="lg:col-span-9 h-[600px] lg:h-auto">
            <CodeGenerator config={config} transaction={transaction} />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/50 py-6 mt-6">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>© {new Date().getFullYear()} M-Pesa Daraja Pilot. MIT License.</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="https://developer.safaricom.co.ke/docs" target="_blank" rel="noopener noreferrer" className="hover:text-mpesa flex items-center gap-1 transition-colors">
              Daraja Docs <Icons.ExternalLink size={12} />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;