# Medusa Engineering & Research Roadmap (`v1.0.0-rc2` – `v1.3.0` — 100% Shipped & Certified)
*Pairwise File-Disjoint Release Trains (`Rule #294`) across the 8-Lane, 4-Engine Medusa Fleet (`MEDUSA-FLEET-2026-AUTONOMOUS`)*

- **Single Source of Truth:** [MASTER_SSOT.md](https://cursatory.tail123678.ts.net:8443/plans/2/MASTER_SSOT.md) · [Portal HTML](http://cursatory.tail123678.ts.net:3426/docs/MASTER_SSOT.html)
- **Interactive Roadmap Board:** [http://cursatory.tail123678.ts.net:3426/roadmap/](http://cursatory.tail123678.ts.net:3426/roadmap/)
- **Final v1.3.0 Sprint & Benchmark Report (`SPRINT_REPORT_CONTRACT v2.0.0`):** [http://cursatory.tail123678.ts.net:3426/reports/v1.3.0/](http://cursatory.tail123678.ts.net:3426/reports/v1.3.0/)
- **Observer (`O-Gate`) Telemetry Ledger:** [OBSERVER_LEDGER_MEDUSA_FLEET_2026.md](https://cursatory.tail123678.ts.net:8443/plans/171/OBSERVER_LEDGER_MEDUSA_FLEET_2026.md) · [Portal HTML](http://cursatory.tail123678.ts.net:3426/docs/OBSERVER_LEDGER_MEDUSA_FLEET_2026.html)
- **Fleet Charter:** [FLEET_CHARTER.md](https://cursatory.tail123678.ts.net:8443/plans/2/FLEET_CHARTER.md)

---

```mermaid
flowchart LR
  W0["Wave 1: v1.0.0-rc2 (SHIPPED @ c360ef6)<br/>#64 Unread Backlog (PR #65)<br/>#66 Dead-Letter Redelivery (PR #68)<br/>#67 Idempotent WS Send (PR #69)"] --> P0["Phase 1 Spike (#71 @ 58e6892)<br/>5 Core Codecs + 10-Scenario Harness"]
  P0 --> T1["Train 1: v1.1.0 (SHIPPED — Milestone #1 Closed)<br/>Car 01-A (#72 / PR #79 @ 003bc7c0)<br/>Car 01-B (#73 / PR #78 @ 6458404a)<br/>Car 01-C (#75 / PR #77 @ 0a51f378)"]
  T1 --> T2["Train 2: v1.2.0 (SHIPPED — Milestone #2 Closed)<br/>Car 02-B (#70 / PR #80 @ 0f294ecb)<br/>Car 02-A (#74 / PR #81 @ ccb5d241)"]
  T2 --> T3["Train 3: v1.3.0 (SHIPPED — Milestone #3 Closed)<br/>Car 03-A (#76 / PR #82 @ 8bcd8534)<br/>O-Gate Certified (392 Jest + 153 Pytest PASS)"]
```

---

## Wave 1 (`v1.0.0-rc2` — Shipped on `main @ c360ef6`): Production Hardening Baseline

| Car ID | Issue | PR & Merge Commit | Deliverable | Verification Gate | Status |
|---|---|---|---|---|---|
| **`Car 00-A`** | **[#64](https://github.com/Jason-Vaughan/Medusa/issues/64)** | **[PR #65](https://github.com/Jason-Vaughan/Medusa/pull/65)** (`24c94df`) | Automatic unread backlog delivery upon WebSocket `register` | `R-Gate` + `I-Gate` | ✅ **Shipped & Closed** |
| **`Car 00-B`** | **[#66](https://github.com/Jason-Vaughan/Medusa/issues/66)** | **[PR #68](https://github.com/Jason-Vaughan/Medusa/pull/68)** (`0dc774d`) | Dead-letter redelivery on recipient WebSocket re-registration | `R-Gate` + `I-Gate` | ✅ **Shipped & Closed** |
| **`Car 00-C`** | **[#67](https://github.com/Jason-Vaughan/Medusa/issues/67)** | **[PR #69](https://github.com/Jason-Vaughan/Medusa/pull/69)** (`c360ef6`) | Idempotent direct-WS `message:send` deduplication by `message.id` | `R-Gate` + `I-Gate` | ✅ **Shipped & Closed** |

---

## Train 1 (`v1.1.0` — Milestone #1 Closed): 9-Codec Expansion & TangleClaw Aider Feedback

All Cars in Train 1 executed in parallel across **strictly disjoint file envelopes** (`0` merge conflicts, merged back-to-back in 50 seconds):

| Car ID | Assigned Lane(s) | Engine(s) | Issue & PR | Merge Commit (`experiment/agent-communication-protocols`) | Verification Receipts | Status |
|---|---|---|---|---|---|---|
| **`Car 01-C`** | `Medusa-Arc` (`#169`) + `Medusa-Lane-C` (`#174`) | `antigravity` + `aider` (Monad-1 Ollama) | **[#75](https://github.com/Jason-Vaughan/Medusa/issues/75)** / **[PR #77](https://github.com/Jason-Vaughan/Medusa/pull/77)** | `0a51f378c8c5e27b4e1f22afafcd1143001a70da` (`headRefOid: fb84ecd`) | `R-Gate ACCEPT` (`39b4fe72`, 3 rounds) · `A-Gate A12 PASS` (`d2157333`) · `271/271` Jest + `153/153` pytest | ✅ **Shipped & Closed** |
| **`Car 01-B`** | `Medusa-Lane-B` (`#173`) | `claude` (`claude-sonnet-5`) | **[#73](https://github.com/Jason-Vaughan/Medusa/issues/73)** / **[PR #78](https://github.com/Jason-Vaughan/Medusa/pull/78)** | `6458404a0d1470c6df867a908aca3a2a24daf684` (`headRefOid: 287282d`) | `R-Gate ACCEPT` (`dc6cfd1f`, 2 rounds) · `A-Gate A9 PASS` (`af58c909`) · `296/296` Jest + `153/153` pytest | ✅ **Shipped & Closed** |
| **`Car 01-A`** | `Medusa-Lane-A` (`#172`) | `claude` (`claude-sonnet-5`) | **[#72](https://github.com/Jason-Vaughan/Medusa/issues/72)** / **[PR #79](https://github.com/Jason-Vaughan/Medusa/pull/79)** | `003bc7c0e3f8a4362f2d2d0aa5a4d3bce9161726` (`headRefOid: 8f0135e`) | `R-Gate ACCEPT` (`a64f0095`, 3 rounds) · `A-Gate A10 PASS` (`193a5702`) · `299/299` Jest + `153/153` pytest | ✅ **Shipped & Closed** |

---

## Train 2 (`v1.2.0` — Milestone #2 Closed): Hub Capability Manifest & 9-Codec × Monad-1 Live Matrix

| Car ID | Assigned Lane(s) | Engine(s) | Issue & PR | Merge Commit (`experiment/agent-communication-protocols`) | Verification Receipts | Status |
|---|---|---|---|---|---|---|
| **`Car 02-B`** | `Medusa-Lane-B` (`#173`) | `claude` (`claude-sonnet-5`) | **[#70](https://github.com/Jason-Vaughan/Medusa/issues/70)** / **[PR #80](https://github.com/Jason-Vaughan/Medusa/pull/80)** | `0f294ecb940e68b3171a214ae1fbc0ddd0f14fbf` (`headRefOid: 746c519`) | `R-Gate ACCEPT` (`1503bf31`, 2 rounds) · `A-Gate A11 PASS` (`b67fd69f`) · `289/289` Jest + `153/153` pytest | ✅ **Shipped & Closed** |
| **`Car 02-A`** | `Medusa-Lane-A` (`#172`) + `Medusa-Lane-C` (`#174`) | `claude` + `aider` (Monad-1 `qwen3-coder-next`, `qwen3.6:35b-a3b`, `gpt-oss:120b`) | **[#74](https://github.com/Jason-Vaughan/Medusa/issues/74)** / **[PR #81](https://github.com/Jason-Vaughan/Medusa/pull/81)** | `ccb5d2418634bd1725658c93833e1bc648ce4898` (`headRefOid: ab9da24`) | `R-Gate ACCEPT` (`79412b95`, 3 rounds) · `A-Gate A19 PASS` (`675603c5`) · `I-Gate` (`cc428aaf`) · 27 live Monad-1 HTTP `/api/chat` evaluations | ✅ **Shipped & Closed** |

---

## Train 3 (`v1.3.0` — Milestone #3 Closed): Opt-In Codec Negotiation & Final `O-Gate` Certification

| Car ID | Assigned Lane(s) | Engine(s) | Issue & PR | Merge Commit (`experiment/agent-communication-protocols`) | Verification Receipts | Status |
|---|---|---|---|---|---|---|
| **`Car 03-A`** | `Medusa-Lane-B` (`#173`) | `claude` (`claude-sonnet-5`) | **[#76](https://github.com/Jason-Vaughan/Medusa/issues/76)** / **[PR #82](https://github.com/Jason-Vaughan/Medusa/pull/82)** | `8bcd85344ebd723b41a0e46d2854033c34d97c2d` (`headRefOid: cb09451`) | `R-Gate ACCEPT` (`a7361d66`, 7 rounds) · `A-Gate A23 PASS` (`a2f6c2a2`) · `I-Gate` (`52b38c7a`) · `392/392` Jest + `153/153` pytest | ✅ **Shipped & Closed** |
| **`Car 03-O`** | `Medusa-Obsr` (`#171`) + `Medusa-PM` (`#2`) | `antigravity` | **[#71](https://github.com/Jason-Vaughan/Medusa/issues/71)** & **[#76](https://github.com/Jason-Vaughan/Medusa/issues/76)** | `sprint-reports/v1.3.0/index.html` + `OBSERVER_LEDGER_MEDUSA_FLEET_2026.md` | `O-Gate ACCEPT` (`0492c4fe-6096-42b5-a896-87ce6786c78a`) · Discord Milestone `cd_2GVWbAQRnKkf` (`c326cd3f`) | ✅ **Certified & Closed** |
