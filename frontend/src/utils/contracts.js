import { ethers } from 'ethers';

// Contract addresses from your .env file
const TOKEN_ADDRESS = import.meta.env.VITE_TOKEN_ADDRESS;
const FAUCET_ADDRESS = import.meta.env.VITE_FAUCET_ADDRESS;

// The ABIs (Interface) for your contracts
const TOKEN_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)"
];

const FAUCET_ABI = [
  "function requestTokens() external",
  "function remainingAllowance(address user) view returns (uint256)",
  "function cooldownTime() view returns (uint256)",
  "function lastAccessTime(address user) view returns (uint256)"
];

// FIX: This must be a NAMED EXPORT
export const connectWallet = async () => {
  if (!window.ethereum) throw new Error("MetaMask is not installed");
  const provider = new ethers.BrowserProvider(window.ethereum);
  const accounts = await provider.send("eth_requestAccounts", []);
  return { address: accounts[0], provider };
};

// FIX: This must also be a NAMED EXPORT
export const getContractInstances = async () => {
  if (!window.ethereum) throw new Error("MetaMask is not installed");
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();

  return {
    tokenContract: new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, signer),
    faucetContract: new ethers.Contract(FAUCET_ADDRESS, FAUCET_ABI, signer)
  };
};