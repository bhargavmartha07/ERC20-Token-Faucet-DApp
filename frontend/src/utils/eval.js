import { connectWallet, getContractInstances } from './contracts';

export const setupEvalInterface = () => {
  window.__EVAL__ = {
    getContractAddresses: () => ({
      token: import.meta.env.VITE_TOKEN_ADDRESS,
      faucet: import.meta.env.VITE_FAUCET_ADDRESS
    }),
    connectWallet: async () => {
      const { address } = await connectWallet();
      return address;
    },
    canClaim: async (address) => {
      const { faucetContract } = await getContractInstances();
      const allowance = await faucetContract.remainingAllowance(address);
      return allowance > 0;
    },
    requestTokens: async () => {
      const { faucetContract } = await getContractInstances();
      const tx = await faucetContract.requestTokens();
      return tx.hash;
    }
  };
  console.log("✅ Evaluation interface initialized.");
};