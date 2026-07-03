const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("ProjectToken", function () {
  async function deployTokenFixture() {
    const [owner, minter, user] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("ProjectToken");
    const token = await Token.deploy();
    await token.waitForDeployment();
    return { token, owner, minter, user };
  }

  it("Should set correct name and symbol", async function () {
    const { token } = await deployTokenFixture();
    expect(await token.name()).to.equal("ProjectToken");
    expect(await token.symbol()).to.equal("PTK");
  });

  it("Should set owner correctly", async function () {
    const { token, owner } = await deployTokenFixture();
    expect(await token.owner()).to.equal(owner.address);
  });

  it("Should allow owner to set minter", async function () {
    const { token, minter } = await deployTokenFixture();
    await token.setMinter(minter.address);
    expect(await token.minter()).to.equal(minter.address);
  });

  it("Should not allow non-owner to set minter", async function () {
    const { token, user } = await deployTokenFixture();
    await expect(token.connect(user).setMinter(user.address)).to.be.reverted;
  });

  it("Should allow minter to mint tokens", async function () {
    const { token, minter, user } = await deployTokenFixture();
    await token.setMinter(minter.address);
    await token.connect(minter).mint(user.address, ethers.parseUnits("100", 18));
    expect(await token.balanceOf(user.address)).to.equal(ethers.parseUnits("100", 18));
  });

  it("Should not allow non-minter to mint", async function () {
    const { token, user } = await deployTokenFixture();
    await expect(token.connect(user).mint(user.address, 100)).to.be.revertedWith("Only faucet can mint");
  });

  it("Should enforce max supply", async function () {
    const { token, owner, minter } = await deployTokenFixture();
    await token.setMinter(minter.address);
    const maxSupply = await token.MAX_SUPPLY();
    await expect(token.connect(minter).mint(owner.address, maxSupply + 1n)).to.be.revertedWith("Exceeds Max Supply");
  });
});

describe("TokenFaucet", function () {
  async function deployFaucetFixture() {
    const [admin, user1, user2] = await ethers.getSigners();
    const Token = await ethers.getContractFactory("ProjectToken");
    const token = await Token.deploy();
    await token.waitForDeployment();

    const Faucet = await ethers.getContractFactory("TokenFaucet");
    const faucet = await Faucet.deploy(await token.getAddress());
    await faucet.waitForDeployment();

    await token.setMinter(await faucet.getAddress());

    return { token, faucet, admin, user1, user2 };
  }

  it("Should set correct admin", async function () {
    const { faucet, admin } = await deployFaucetFixture();
    expect(await faucet.admin()).to.equal(admin.address);
  });

  it("Should initialize as not paused", async function () {
    const { faucet } = await deployFaucetFixture();
    expect(await faucet.paused()).to.equal(false);
  });

  it("Should allow claim when eligible", async function () {
    const { faucet, user1 } = await deployFaucetFixture();
    await faucet.connect(user1).requestTokens();
    expect(await faucet.totalClaimed(user1.address)).to.equal(ethers.parseUnits("10", 18));
  });

  it("Should enforce 24h cooldown", async function () {
    const { faucet, user1 } = await deployFaucetFixture();
    await faucet.connect(user1).requestTokens();
    await expect(faucet.connect(user1).requestTokens()).to.be.revertedWith("Cooldown active");
  });

  it("Should allow claim after cooldown", async function () {
    const { faucet, user1 } = await deployFaucetFixture();
    await faucet.connect(user1).requestTokens();
    await time.increase(86401);
    await faucet.connect(user1).requestTokens();
    expect(await faucet.totalClaimed(user1.address)).to.equal(ethers.parseUnits("20", 18));
  });

  it("Should enforce lifetime limit", async function () {
    const { faucet, user1 } = await deployFaucetFixture();
    for (let i = 0; i < 10; i++) {
      await faucet.connect(user1).requestTokens();
      await time.increase(86401);
    }
    await expect(faucet.connect(user1).requestTokens()).to.be.revertedWith("Limit reached");
  });

  it("Should reject claims when paused", async function () {
    const { faucet, admin, user1 } = await deployFaucetFixture();
    await faucet.connect(admin).setPaused(true);
    await expect(faucet.connect(user1).requestTokens()).to.be.revertedWith("Paused");
  });

  it("Should only allow admin to pause", async function () {
    const { faucet, user1 } = await deployFaucetFixture();
    await expect(faucet.connect(user1).setPaused(true)).to.be.revertedWith("Not admin");
  });

  it("canClaim should return correct values", async function () {
    const { faucet, admin, user1 } = await deployFaucetFixture();
    expect(await faucet.canClaim(user1.address)).to.equal(true);
    await faucet.connect(user1).requestTokens();
    expect(await faucet.canClaim(user1.address)).to.equal(false);
    await faucet.connect(admin).setPaused(true);
    expect(await faucet.canClaim(user1.address)).to.equal(false);
  });

  it("remainingAllowance should decrease after claims", async function () {
    const { faucet, user1 } = await deployFaucetFixture();
    const fullAllowance = await faucet.remainingAllowance(user1.address);
    expect(fullAllowance).to.equal(ethers.parseUnits("100", 18));
    await faucet.connect(user1).requestTokens();
    expect(await faucet.remainingAllowance(user1.address)).to.equal(ethers.parseUnits("90", 18));
  });
});
