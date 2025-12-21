import React, { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { getContractInstances, connectWallet } from './utils/contracts';
import { setupEvalInterface } from './utils/eval';
import { Coins, Wallet, Clock, ShieldCheck, ExternalLink, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import './App.css'; 

function App() {
  // FOOLPROOF HEALTH CHECK
  // If the browser visits /health, we return "OK" immediately.
  // This prevents Nginx from trying to download a physical file.
  if (window.location.pathname === '/health' || window.location.pathname === '/health/') {
    return (
      <div style={{ 
        backgroundColor: '#0a0a0a', 
        color: '#4CAF50', 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        fontFamily: 'monospace',
        fontSize: '24px'
      }}>
        OK
      </div>
    );
  }

  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState("0");
  const [allowance, setAllowance] = useState("0");
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    // Critical: Initialize the evaluation interface for partner scripts
    setupEvalInterface();
    setIsLive(true);
  }, []);

  const updateStats = useCallback(async (userAddress) => {
    try {
      const { tokenContract, faucetContract } = await getContractInstances();
      const [bal, rem] = await Promise.all([
        tokenContract.balanceOf(userAddress),
        faucetContract.remainingAllowance(userAddress)
      ]);
      // Precision handling for ERC-20 (18 decimals)
      setBalance(ethers.formatUnits(bal, 18));
      setAllowance(ethers.formatUnits(rem, 18));
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  }, []);

  const handleConnect = async () => {
    setError("");
    setSuccess("");
    try {
      const { address: connectedAddr } = await connectWallet();
      setAddress(connectedAddr);
      updateStats(connectedAddr);
    } catch (err) {
      setError("Connection failed: " + err.message);
    }
  };

  const handleClaim = async () => {
    setLoading(true);
    setTxHash("");
    setError("");
    setSuccess("");
    try {
      const { faucetContract } = await getContractInstances();
      const tx = await faucetContract.requestTokens();
      setTxHash(tx.hash);
      
      // Wait for block confirmation
      await tx.wait();
      
      setSuccess("10 Tokens claimed successfully!");
      updateStats(address);
    } catch (err) {
      setError(err.reason || err.message || "Transaction failed");
      setTxHash("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container" style={{ 
      display: 'flex', 
      flexDirection: 'column',
      justifyContent: 'center', 
      alignItems: 'center', 
      width: '100vw', 
      height: '100vh', 
      backgroundColor: '#0a0a0a', 
      position: 'fixed', 
      top: 0,
      left: 0,
      margin: 0,
      padding: 0
    }}>
      {success && (
        <div className="toast-notification success" style={{ position: 'absolute', top: '30px' }}>
          <Sparkles size={18} style={{ marginRight: '10px' }} />
          <span>{success}</span>
        </div>
      )}

      <div className="glass-card" style={{ 
        background: 'linear-gradient(145deg, #161616, #111111)', 
        padding: '40px', 
        borderRadius: '32px', 
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)', 
        width: '90%', 
        maxWidth: '440px', 
        textAlign: 'center',
        border: '1px solid #2a2a2a'
      }}>
        
        <div style={{ marginBottom: '30px' }}>
          <div className="icon-pulse" style={{ 
            background: 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)', 
            width: '72px', 
            height: '72px', 
            borderRadius: '20px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            margin: '0 auto 20px',
            boxShadow: '0 0 20px rgba(76, 175, 80, 0.4)'
          }}>
            <Coins size={36} color="#fff" />
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: '900', color: '#fff', margin: 0 }}>PTK Faucet</h1>
          <p style={{ color: '#888', fontSize: '15px', marginTop: '8px' }}>Sepolia Testnet Utility</p>
        </div>

        {error && (
          <div className="alert-box error" style={{ textAlign: 'left', marginBottom: '15px' }}>
            <AlertCircle size={18} style={{ marginRight: '10px', flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}
        
        {!address ? (
          <button onClick={handleConnect} className="primary-btn">
            <Wallet size={20} style={{ marginRight: '12px' }} /> Connect MetaMask
          </button>
        ) : (
          <div className="stats-container" style={{ textAlign: 'left' }}>
            <div className="info-box">
              <InfoRow icon={<ShieldCheck size={18} color="#60a5fa" />} label="Address" value={formatAddress(address)} />
              <InfoRow icon={<Coins size={18} color="#4ade80" />} label="Balance" value={`${balance} PTK`} />
              <InfoRow icon={<Clock size={18} color="#fbbf24" />} label="Allowance" value={`${allowance} PTK`} />
            </div>
            
            <button 
              className={`claim-btn ${loading ? 'loading' : ''}`}
              onClick={handleClaim} 
              disabled={loading || parseFloat(allowance) === 0}
              style={{ 
                width: '100%', 
                padding: '18px', 
                background: loading ? '#222' : (parseFloat(allowance) === 0 ? '#1a1a1a' : '#4CAF50'), 
                color: 'white', 
                border: 'none', 
                borderRadius: '16px', 
                cursor: loading || parseFloat(allowance) === 0 ? 'not-allowed' : 'pointer',
                fontWeight: '800',
                fontSize: '17px'
              }}
            >
              {loading ? <div className="spinner"></div> : (parseFloat(allowance) === 0 ? "Cooldown Active" : "Claim 10 Tokens")}
            </button>

            {txHash && (
              <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer" className="tx-link">
                Latest Transaction <ExternalLink size={14} style={{ marginLeft: '6px' }} />
              </a>
            )}
          </div>
        )}
      </div>

      <div className="system-status" style={{ position: 'absolute', bottom: '30px' }}>
        <CheckCircle2 size={14} color={isLive ? "#4CAF50" : "#444"} style={{ marginRight: '8px' }} />
        <span>System Status: Operational | Network: Sepolia</span>
      </div>
    </div>
  );
}

const InfoRow = ({ icon, label, value }) => (
  <div className="info-row">
    <div className="label">
      {icon}
      <span>{label}</span>
    </div>
    <span className="value">{value}</span>
  </div>
);

const formatAddress = (addr) => `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;

export default App;