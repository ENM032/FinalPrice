# FinalPrice

A high-performance, responsive web app that deconstructs the actual total cost of purchases across auction houses, marketplaces, South African property acquisitions, and service platforms with zero hidden surprises, alongside after-tax salary calculators and an integrated finance calculator for vehicles, homes, and assets.

## Device Responsiveness & Demonstrations

FinalPrice is engineered to adapt fluidly across screen formats ranging from compact mobile screens to ultra-wide displays and 1080p/4K smart TVs:

### Smart TV & Ultra-Wide View (1920x1080 / 4K Displays)
Designed for 10-foot viewing distances in showrooms, auction houses, and office TVs with high-contrast typography and TV remote/keyboard focus accessibility:
![Smart TV View](docs/screenshots/responsive-tv.png)

### Tablet View (Portrait & Landscape iPads / Tablets)
Adaptive 2-column or fluid layouts tailored for touch interaction:
<p align="center">
  <img src="docs/screenshots/responsive-tablet.png" alt="Tablet View" width="550" />
</p>

### Mobile View with Sticky Summary Bar (Smartphones)
Optimized for one-handed thumb ergonomics with a sticky bottom summary bar, touch-friendly increment chips (44px min tap targets), and smooth tab navigation:
<p align="center">
  <img src="docs/screenshots/responsive-mobile.png" alt="Mobile View with Sticky Summary Bar" width="360" />
</p>

### Desktop View: South African After-Tax Salary Calculator
![South African Salary Calculator Desktop View](docs/screenshots/salary-desktop.png)

### Desktop View: South African Property Purchase Cost Calculator
![South African Property Purchase Calculator Desktop View](docs/screenshots/property-desktop.png)

### Desktop View: Platform Fee Calculator (Aucor Vehicle Auction)
![Aucor Auction Calculator Desktop View](docs/screenshots/aucor-desktop.png)

### Desktop View: Finance Calculator (Vehicle, Home Loan & Asset Installments)
![Finance Calculator Desktop View](docs/screenshots/finance-desktop.png)

## Supported Capabilities

### 1. Multi-Device Responsiveness
- **Mobile (< 640px)**: One-handed navigation with scrollable mode pills, 44px touch targets, and a sticky bottom summary bar that displays your real-time total with a 1-tap jump to your full receipt breakdown.
- **Tablet (640px - 1024px)**: Fluid card scaling and responsive forms for portrait and landscape tablet orientations.
- **Desktop (1024px - 1536px)**: Side-by-side split view with a sticky floating receipt breakdown that remains in view as you tweak parameters.
- **Smart TV & Ultra-Wide (1536px - 3840px / 4K)**: Container width expansions (`2xl:max-w-7xl`, `3xl:max-w-[1600px]`), enlarged 10-foot viewing typography, and full keyboard/TV remote D-pad focus indicators (`:focus-visible`).

### 2. South African After-Tax Salary Calculator
- **Monthly & Annual Conversion**: Seamlessly toggle between monthly remuneration and annual Cost to Company (CTC) views with live increment chips.
- **SARS PAYE Income Tax Brackets**: Full implementation of statutory South African individual income tax brackets (18%, 26%, 31%, 36%, 39%, 41%, and 45%).
- **Primary, Secondary & Tertiary Rebates**: Automatically calculates age-based tax rebates (Under 65: R17,235; Age 65 to 74: R26,679; Age 75+: R29,824).
- **Pension, Provident & RA Deductions (Section 11F)**: Pre-tax retirement contribution shield (capped at 27.5% of remuneration or R350,000/yr), highlighting monthly tax savings.
- **Medical Scheme Fees Tax Credits (Section 6A)**: Tax credits directly deducted from PAYE (R364/month each for the taxpayer and first dependant, plus R246/month for additional dependants).
- **Statutory UIF Deductions**: 1% employee contribution capped at R177.12 per month (R17,712 monthly remuneration ceiling).
- **Effective vs. Marginal Tax Rates**: Displays both your blended effective tax rate and your top marginal bracket.
- **Finance Synergy**: One-click action evaluates vehicle or bond affordability based on your net take-home salary.

### 3. South African Property Purchase Cost Calculator
- **Asking & Purchase Price**: Dynamic price input with fast increment buttons (+R50k, +R100k, +R250k, +R500k).
- **SARS Transfer Duty**: Full implementation of statutory South African transfer duty tax brackets (R0 tax on properties up to R1,100,000, 3% up to R1.5125m, 6% up to R2.1175m, 8% up to R2.7225m, 11% up to R12.1m, and 13% thereafter).
- **Developer Purchases**: One-click exemption toggle for new development purchases where VAT is inclusive and Transfer Duty is R0.
- **Conveyancing Attorney Fees**: Recommended Law Society of South Africa tariff guidelines based on property value tiers (+ 15% statutory VAT).
- **Deeds Office Property Registration Fees**: Statutory government Deeds Registry sliding scale.
- **Bond Registration Costs**: Calculates bond attorney conveyancer fees, Deeds Registry mortgage fees, bank electronic instructions, and the statutory NCA bank initiation fee cap (R6,037.50).
- **Upfront Cash Required**: Accurately computes total cash needed out-of-pocket (Deposit + Transfer Fees + Bond Fees).
- **Direct Bond Calculation**: One-click button sends the financed bond amount straight into the Home Loan Finance Calculator.

### 4. Platform Fee & Purchase Breakdown
- **Aucor Vehicle Auctions**: Calculates `(Bid Amount + 6% Buyer's Premium + R2,600 Documentation Fee) + 15% VAT`. Includes quick bid increments (+R1k, +R5k, +R10k, +R25k).
- **Yaga Marketplace**: Calculates `6.5% Buyer Protection Fee + R19.90 Base Fee + Courier/Delivery Fee + Item Listing Price`. Includes shipping presets (Pudo, PAXI, Courier Guy, PostNet, Free Collection).
- **Bob Shop (Bidorbuy)**: Calculates buyer guarantee and shipping options.
- **Custom Service**: Fully configurable formula pipeline (commission percentage, handling fee, delivery, and tax).
- **Target Budget Solver (Reverse Calculator)**: Enter your maximum total budget (e.g. R100,000) and FinalPrice solves for the maximum winning bid you can place without exceeding your bank balance.
- **Editable Fee Schedules**: Values are not hardcoded. Users can edit any fee rate or flat amount with instant persistence in `localStorage` and a 1-click restore to platform defaults.

### 5. Finance Calculator (Homes, Vehicles, Items)
- **Vehicle Finance**: Preconfigured with standard 36, 48, 60, and 72-month terms, prime lending rate, NCA bank fees, and optional residual / balloon payment percentages (0%, 15%, 25%, 35%).
- **Home Loan / Bond**: Calculates long-term mortgage amortizations over 10, 15, 20, 25, or 30 years with deposit percentages (0% to 20%) and statutory bank initiation fee caps.
- **General Items & Asset Finance**: Short and medium-term financing for retail assets, electronics, and equipment.
- **Annual Amortization Schedule**: Full yearly principal vs interest repayment breakdown table.
- **Seamless Flow**: Direct "Finance this Total" action in the fee receipt sends the calculated final price directly into the finance calculator.

### 6. SQLite Calculation History (Local & Secure)
- **Client-Side SQLite Engine**: Powered by sql.js (SQLite compiled to WebAssembly) running directly in the browser with persistent IndexedDB storage.
- **Save to History**: One-click "Save to History" action on any calculation receipt across Platform Fees, Property Purchase, Salary & PAYE, and Finance Loan modules.
- **Parameterized SQL Security**: Every SQL query uses prepared statements with parameterized bindings to guarantee safety and integrity.
- **Search & Filter**: Fast real-time querying across titles, categories, and notes, with filter pills for each calculator mode and starred favorites.
- **Instant Restore**: "Load into Calculator" button automatically restores past calculations and all input parameters.
- **Full Data Portability**: Export and import your complete SQLite database file (.db / .sqlite) to backup or transfer records between devices with 100% privacy and zero server dependencies.

## Tech Stack & Architecture

- **Framework**: [React 19](https://react.dev/) + [Vite](https://vite.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Database**: [sql.js](https://sql.js.org/) (SQLite WebAssembly) + IndexedDB persistence
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) with [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) & [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Testing**: [Vitest](https://vitest.dev/)
- **Deployments**: Configured for instant deployment on [Vercel](https://vercel.com/) and [Netlify](https://www.netlify.com/).

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
```bash
git clone https://github.com/ENM032/FinalPrice.git
cd FinalPrice
npm install
```

### Development Server
```bash
npm run dev
```

### Run Tests
```bash
npm test
```

### Production Build
```bash
npm run build
```

## Deployment

### Deploy to Vercel
Push your repository to GitHub, import it into Vercel, and click **Deploy**. The included `vercel.json` automatically configures SPA rewrites and security headers.

### Deploy to Netlify
Import your repository into Netlify. The included `netlify.toml` automatically configures build settings, SPA redirects, and security headers.

## Security & Privacy
- **100% Client-Side**: All calculations and reverse budget optimizations run locally on your device.
- **Zero Tracking**: No user financial bids or inputs are sent to any remote server or third-party service.
- **Strict Headers**: Hardened with standard CSP, `X-Frame-Options: DENY`, and `X-Content-Type-Options: nosniff`.
