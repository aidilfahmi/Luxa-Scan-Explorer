# Changelog

All notable changes to **Scan Explorer** (`luxa-network/Scan-Explorer`) are documented in this file.

## [v0.3.0] — 2026-12-07

### Added
- **Dedicated Blockchain Pages:**
  - `/:chain/blocks` — Live blocks stream with height, block hash, tx count, average block time, and Newer/Older pagination.
  - `/:chain/transactions` — Recent transactions scanner across block windows with Newer/Older navigation and status badges.
  - `/:chain/assets` — Native, Factory, and IBC asset directory with supply totals, search filter, and denom copy.
  - `/:chain/parameters` — Live consensus parameters across `x/staking`, `x/slashing`, `x/mint`, `x/distribution`, and `x/gov`.
  - `/:chain/contracts` — CosmWasm smart contracts & Code IDs directory with search and interactive JSON Smart Query modal.
- **Spider Vault Wallet & Signing Support:**
  - Added `window.luxa` (LUXA Spider Vault) alongside `window.keplr` in `signingClient.js` and `keplr.jsx`, with a wallet selector in the Connect Wallet modal and reactive account-change listeners (`luxa#accountsChanged`, `keplr_keystorechange`).
- **Governance Proposal Submission:**
  - Added `+ New Proposal` form and `sendSubmitProposalTx` (`/cosmos.gov.v1.MsgSubmitProposal` with `v1beta1` fallback) directly on `/:chain/governance`.
- **Universal Topbar Search & Ordered Sub-Menus:**
  - Added compact Universal Search bar in the header (`/` keyboard shortcut) recognizing block heights, 64-char tx hashes, `prefix1...` accounts, `valoper1...` validators, validator monikers, and `#proposal` IDs.
  - Organized top navigation into clean dropdown sub-menus (**Home**, **Blockchain**, **Staking & Gov**, **Ecosystem**).
- **LUXA Video Ad Banner:**
  - Integrated the panoramic `1400x250` LUXA Partner Video Ad banner (`floating-ad-banner.mp4`) styled in LUXA theme colors with dismiss button.

## [v0.2.0] — 2026-12-06

### Added & Changed
- Rebranded explorer to **Scan Explorer** (`Scan Explorer v0.2.0`).
- Added automatic RPC/LCD endpoint failover and duplicate-chain validation checks (`scripts/validate_chains.py`).
- Added community validator endpoints and contributor profiles (`public/contributors.json`).

## [v0.1.0] — 2026-12-02

### Added
- Initial open-source zero-backend Cosmos SDK block explorer (`luxa-1`, Osmosis, Cosmos Hub, Celestia, Akash, Injective).
- Home dashboard, Block/Tx/Account/Validator/IBC/Chain Info views, Governance voting via Keplr, and TypeScript chain interfaces.
