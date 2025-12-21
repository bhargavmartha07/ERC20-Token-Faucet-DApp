// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./Token.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract TokenFaucet is ReentrancyGuard {
    ProjectToken public token;
    address public admin;
    bool public paused;

    uint256 public constant FAUCET_AMOUNT = 10 * 10**18;
    uint256 public constant COOLDOWN_TIME = 24 hours;
    uint256 public constant MAX_LIFETIME_LIMIT = 100 * 10**18;

    mapping(address => uint256) public lastClaimAt;
    mapping(address => uint256) public totalClaimed;

    event TokensClaimed(address indexed user, uint256 amount, uint256 timestamp);
    event FaucetPaused(bool paused);

    constructor(address _tokenAddress) {
        token = ProjectToken(_tokenAddress);
        admin = msg.sender;
    }

    function requestTokens() external nonReentrant {
        require(!paused, "Paused");
        require(block.timestamp >= lastClaimAt[msg.sender] + COOLDOWN_TIME, "Cooldown active");
        require(totalClaimed[msg.sender] + FAUCET_AMOUNT <= MAX_LIFETIME_LIMIT, "Limit reached");

        lastClaimAt[msg.sender] = block.timestamp;
        totalClaimed[msg.sender] += FAUCET_AMOUNT;
        
        token.mint(msg.sender, FAUCET_AMOUNT);
        emit TokensClaimed(msg.sender, FAUCET_AMOUNT, block.timestamp);
    }

    function canClaim(address user) public view returns (bool) {
        if (paused) return false;
        if (totalClaimed[user] + FAUCET_AMOUNT > MAX_LIFETIME_LIMIT) return false;
        return (block.timestamp >= lastClaimAt[user] + COOLDOWN_TIME);
    }

    function remainingAllowance(address user) public view returns (uint256) {
        return MAX_LIFETIME_LIMIT - totalClaimed[user];
    }

    function setPaused(bool _paused) external {
        require(msg.sender == admin, "Not admin");
        paused = _paused;
        emit FaucetPaused(_paused);
    }
}