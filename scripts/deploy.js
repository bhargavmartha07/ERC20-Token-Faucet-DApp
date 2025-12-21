const hre = require("hardhat");

async function main() {
  const token = await hre.ethers.deployContract("ProjectToken");
  await token.waitForDeployment();
  const tokenAddr = await token.getAddress();

  const faucet = await hre.ethers.deployContract("TokenFaucet", [tokenAddr]);
  await faucet.waitForDeployment();
  const faucetAddr = await faucet.getAddress();

  // CRITICAL: Grant minting rights to faucet
  await token.setMinter(faucetAddr);

  console.log(`Token: ${tokenAddr}`);
  console.log(`Faucet: ${faucetAddr}`);
}

main().catch((error) => { console.error(error); process.exit(1); });