# 🚰 Token Faucet DApp

A production-ready Web3 decentralized application (DApp) that implements an ERC-20 token faucet with on-chain enforced rate limiting, lifetime claim limits, and admin pause control.  
This project demonstrates end-to-end full-stack Web3 development including smart contracts, frontend integration, Dockerized deployment, and automated evaluation support.

---

## 📌 Project Overview

The Token Faucet DApp allows users to connect their Ethereum wallet and claim a fixed amount of ERC-20 tokens, subject to strict on-chain rules:

- ⏳ 24-hour cooldown between claims  
- 🔒 Lifetime maximum claim limit per wallet  
- ⛔ Admin-controlled pause / unpause  
- 🔐 All business rules enforced fully on-chain  
- 🧪 Automated evaluator support via `window.__EVAL__`

The application is Dockerized, evaluator-friendly, and deployed on the **Ethereum Sepolia testnet**.

---

## 🌐 Live Network Information

- **Network:** Ethereum Sepolia Testnet  
- **RPC Provider:** Alchemy  
- **RPC URL:**  
  https://eth-sepolia.g.alchemy.com/v2/ZrMsw1loJlVwib9ttiTLh

---

## 🏗️ Repository Structure

├── contracts/ # Solidity smart contracts (ERC20 + Faucet)
├── scripts/ # Deployment scripts
├── test/ # Smart contract tests
├── frontend/ # React + ethers.js frontend
├── screenshots/ # UI screenshots
├── docker-compose.yml # Docker orchestration
├── .env.example # Environment variable template
├── README.md # Documentation


---

## 🔧 Tech Stack

### Smart Contracts
- Solidity
- Hardhat
- OpenZeppelin
- Ethereum Sepolia Testnet

### Frontend
- React (Vite)
- ethers.js
- MetaMask

### DevOps & Tooling
- Docker & Docker Compose
- Alchemy RPC
- Etherscan

---

## 📜 Deployed Contracts (Live on Sepolia)

### 🪙 ERC-20 Token Contract
- **Address:**  
  `0xd4e5534dB5D908c24B0aAF26bc92e46eFa0A2D6c`
- **Etherscan Link:**  
  https://sepolia.etherscan.io/address/0xd4e5534dB5D908c24B0aAF26bc92e46eFa0A2D6c

---

### 🚰 Faucet Contract
- **Address:**  
  `0x701fC811a70ca551EF4ca0f4598b79E773F29Cba`
- **Etherscan Link:**  
  https://sepolia.etherscan.io/address/0x701fC811a70ca551EF4ca0f4598b79E773F29Cba

---

## ⚙️ Environment Variables

Create a `.env` file using the template below.

### `.env.example`

## VITE_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/ZrMsw1loJlVwib9ttiTLh
## VITE_TOKEN_ADDRESS=0xd4e5534dB5D908c24B0aAF26bc92e46eFa0A2D6c
## VITE_FAUCET_ADDRESS=0x701fC811a70ca551EF4ca0f4598b79E773F29Cba

##  Frontend: http://localhost:3000
## Health Check: http://localhost:3000/health

---

## 🔄 Application Flow

1. User connects wallet via MetaMask  
2. Frontend checks claim eligibility from Faucet contract  
3. User requests tokens  
4. Faucet contract validates:
   - cooldown  
   - lifetime limit  
   - paused state  
5. Tokens are transferred on-chain  
6. Frontend updates balance after transaction confirmation  

---

## 🧠 Architecture Diagram

```mermaid
graph TD
    A[User Wallet] --> B[React Frontend]
    B --> C[Faucet Smart Contract]
    C --> D[ERC20 Token Contract]

