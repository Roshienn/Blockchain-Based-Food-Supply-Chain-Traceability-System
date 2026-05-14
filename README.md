# 🍃 Blockchain Food Supply Chain Tracker

A decentralized food supply chain tracking system that brings transparency and traceability to every handoff. The smart contract runs on Sepolia Testnet, while a React + Vite frontend lets users add, ship, receive, and inspect food items through the entire lifecycle.

## ✨ Features
- Add new food items to the chain
- Ship items between participants
- Receive items and confirm delivery
- View item details and lifecycle status
- Review transaction history per item
- MetaMask wallet connection
- Event-driven activity (FoodAdded, FoodShipped, FoodReceived)

## 🧰 Tech Stack
- **Smart Contract:** Solidity (Remix IDE)
- **Frontend:** React + Vite
- **Wallet:** MetaMask
- **Network:** Sepolia Testnet

## 📜 Smart Contract Overview
The smart contract manages the lifecycle of food items and emits events for each key action:
- `FoodAdded`
- `FoodShipped`
- `FoodReceived`

These events provide an immutable audit trail that improves transparency, traceability, and trust between supply chain participants.

## 🧭 Architecture & Workflow
1. **Add** — A producer registers a new food item on-chain.
2. **Ship** — The item is shipped to the next participant.
3. **Receive** — The receiver confirms delivery on-chain.
4. **Audit** — Anyone can inspect item history via event logs and transaction records.

The frontend reads the **contract ABI and address** from [frontend/src/utils/contract.js](frontend/src/utils/contract.js), then calls the deployed contract directly through MetaMask.

## 📁 Folder Structure
```
Contracts/FoodSupplyChain.sol
frontend/src/components/
frontend/src/hooks/
frontend/src/utils/contract.js
frontend/src/utils/txHelpers.js
```

## ✅ Installation
```bash
cd frontend
npm install
```

## ▶️ Run Frontend Locally
```bash
cd frontend
npm run dev
```

## 🦊 Connect MetaMask
1. Install the MetaMask browser extension.
2. Switch network to **Sepolia Testnet**.
3. Import or create a wallet account.
4. Ensure the account has Sepolia ETH (faucet).
5. Open the app and click **Connect Wallet**.

## 🚀 Deploy Smart Contract with Remix
1. Open [Remix IDE](https://remix.ethereum.org/).
2. Create a new file and paste `FoodSupplyChain.sol`.
3. Compile with the Solidity compiler.
4. Use **Injected Provider - MetaMask**.
5. Select **Sepolia Testnet** in MetaMask.
6. Deploy the contract and copy the address.
7. Update **contract address and ABI** in [frontend/src/utils/contract.js](frontend/src/utils/contract.js).

## 🖼️ Screenshots
- Home screen
- Add food item
- Item details
- Transaction history

## 🔭 Future Enhancements
- Role-based access control (producer, distributor, retailer)
- QR code scanning for item lookup
- IPFS metadata storage for rich product details
- Batch shipment support
- Analytics dashboard for supply chain insights

## 📄 License
MIT
