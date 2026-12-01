# How financing and commercial commitments connect the AI buildout

**Research cutoff: November 29, 2026**

The AI buildout connects a small number of model developers, cloud providers, chipmakers, data-center developers, and financial institutions through overlapping investments and commercial commitments. A company can finance a customer, supply its computing capacity, and hold a claim on its future revenue or equity. It can also buy services from a company that buys its hardware. These relationships link the fortunes of firms across the supply chain and complicate the task of tracing who ultimately finances infrastructure.

The evidence below brings together the cases collected in this folder. It distinguishes three questions for each relationship: who provided financial support, what the parties committed to buy or supply, and what the public record says has actually happened. A connection between two legs does not establish that a particular investment dollar paid a particular invoice. Dates, contractual conditions, and subsequent amendments matter.

## The network at a glance

The arrows describe disclosed relationships. They are grouped for readability and do not imply a single transaction or traceable flow of cash through the whole network.

```mermaid
flowchart LR
  AMZ["Amazon / AWS"] -->|"investment and cloud"| ANT["Anthropic"]
  AMZ -->|"investment and cloud"| OAI["OpenAI"]
  GOO["Google Cloud"] -->|"investment and cloud"| ANT
  MS["Microsoft / Azure"] -->|"investment and cloud"| OAI
  MS -->|"convertible bond and cloud"| MIS["Mistral"]
  NV["NVIDIA"] -->|"investment"| OAI
  NV -->|"investment and hardware"| CW["CoreWeave"]
  OAI -->|"cloud commitment"| CW
  CW -->|"shares issued"| OAI
  CS["Core Scientific"] -->|"colocation capacity"| CW
  NV -->|"equity, guarantee and cloud orders"| NS["Nscale"]
  ANT -->|"GPU services commitment"| NS
  NS -->|"reserved cloud capacity"| NV
  AMD["AMD"] -->|"conditional warrants"| OAI
  AMD -->|"conditional warrants"| META["Meta"]
  OAI -->|"loan and compute commitment"| CB["Cerebras"]
  CB -->|"customer warrants"| OAI
  CB -->|"customer warrants"| AMZ
  CB -->|"customer warrant"| G42["G42"]
  BC["Broadcom / financing entities"] -->|"equipment leases and conditional notes"| ANT
  ANT -->|"GPU services commitments"| LA["Lambda and SpaceXAI"]
  SB["SB Energy"] -->|"Ohio campus"| OAI
  NV -->|"lease guarantees"| SB
  OR["Oracle Cloud"] -->|"compute services"| OAI
```

The diagram combines investment, financing, equipment, and service relationships. It is a map of reported connections. The detailed terms and dates follow below.

## Two-sided arrangements between investors and their customers

### Amazon, Anthropic, and AWS

Amazon has supported Anthropic through several financing rounds while Anthropic has committed to buying AWS capacity and making its models available through AWS.

| Date or period | Financing and commercial terms | Reported status and qualification |
| --- | --- | --- |
| 2023–2024 | Amazon's initial investment reached $4 billion, followed by another announced $4 billion in November 2024. Anthropic identified AWS as its primary cloud and training partner. | These are successive financing rounds. Anthropic's later filing describes earlier funding through convertible notes and subsequent conversions. |
| April–May 2026 | Amazon announced a $5 billion investment and up to $20 billion in additional investment tied to milestones. Anthropic committed to spend more than $100 billion over ten years on AWS technologies and secure up to 5 GW of Trainium capacity. | Anthropic's later filing reports the $5 billion Series H investment in May 2026. It says that investment reduced the original 2026 financing facility to $15 billion available as of September 30, with no notes or non-voting shares issued under that remaining facility at that date. |
| September 30, 2026 | Earlier Amazon 2023 and 2024 rollover notes remained outstanding at $6.203 billion principal in aggregate. | The balance is an outstanding financing position. Some prior notes had already converted into preferred shares. |

The AWS purchase commitment covers multiple years and services. The 5 GW is an upper capacity figure. The parties' sources do not establish that the full capacity was operating or that a particular financing tranche paid for a particular AWS purchase. [Amazon–Anthropic announcement](https://www.aboutamazon.com/news/company-news/amazon-invests-additional-5-billion-anthropic-ai) · [Anthropic amended S-1, Note 9 and contractual obligations](https://www.sec.gov/Archives/edgar/data/2130357/000162828026068676/anthropicpbc-sx1ax1.htm)

### Google, Anthropic, and Broadcom

Google has financed Anthropic through convertible notes and equity while supplying compute and distributing Anthropic models. Anthropic's registration statement says Google issued $2 billion in notes across three tranches in 2023–2025. These had converted by January 2026. A separate approximately $1.3 billion 2024 note converted in 2025. Google then invested $10 billion in Anthropic's Series H financing in May 2026, reducing the capacity under a separate conditional 2026 agreement from $30 billion to $20 billion. The filing reports no securities issued under the remaining facility as of September 30, 2026. Its conditions include third-party compute agreements and revenue targets. [Anthropic amended S-1, Note 9 and Google 2026 agreement](https://www.sec.gov/Archives/edgar/data/2130357/000162828026068676/anthropicpbc-sx1ax1.htm)

On the hardware side, Anthropic described five-year TPU-based equipment leases involving Broadcom and financing entities, with approximately $161.2 billion in aggregate rent excluding interest. Anthropic could issue up to $42 billion of conditional notes to Broadcom or an eligible financial partner solely to finance certain lease rent. No notes under that facility were outstanding as of September 30, 2026. Broadcom assigned portions of the lease arrangements to financing entities. Part of the capacity came online during 2026, according to the filing. The $42 billion financing capacity overlaps the lease obligation it could help fund. [Anthropic amended S-1, infrastructure equipment leases and infrastructure partner notes](https://www.sec.gov/Archives/edgar/data/2130357/000162828026068676/anthropicpbc-sx1ax1.htm)

This connects Google's investment and compute role to a broader infrastructure chain involving Broadcom and financial counterparties. The reviewed disclosures identify the instruments and partners, while the precise allocation of financed hardware and payments across individual facilities remains to be established.

### Amazon and OpenAI

In February 2026, Amazon and OpenAI announced a $50 billion investment by Amazon, starting with $15 billion and followed by $35 billion when conditions are met. They also described an existing $38 billion multi-year AWS agreement expanded by $100 billion over eight years. The relationship includes OpenAI's planned use of 2 GW of Trainium capacity through AWS, model distribution, and customized models for Amazon. The investment and cloud commitment have different durations and conditions. The announcement leaves subsequent closing, invoice, and delivery status to be verified. [OpenAI–Amazon partnership](https://openai.com/index/amazon-partnership/)

### Microsoft, OpenAI, and Mistral

Microsoft has been an OpenAI investor and cloud provider. In October 2025, Microsoft valued its OpenAI investment at approximately $135 billion and described it as roughly 27% on an as-converted diluted basis after recapitalization. Its FY2026 annual report later reported an approximately 25% as-converted interest. These are dated ownership and valuation snapshots. Microsoft's April 2026 amendment kept it as OpenAI's primary cloud partner, subject to specified terms, and continued OpenAI's revenue share to Microsoft through 2030 subject to a cap. Microsoft no longer pays OpenAI a revenue share under that amendment. [Microsoft October 2025 agreement](https://blogs.microsoft.com/blog/2025/10/28/the-next-chapter-of-the-microsoft-openai-partnership/) · [Microsoft April 2026 amendment](https://blogs.microsoft.com/blog/2026/04/27/the-next-phase-of-the-microsoft-openai-partnership/) · [Microsoft FY2026 annual report](https://www.microsoft.com/investor/reports/ar26/index.html)

The UK Competition and Markets Authority also documented Microsoft's €15 million investment in convertible bonds issued by Mistral AI, alongside Mistral's Azure compute commitment and model distribution. The public decision redacts the amount and duration of the compute commitment. The bond's later conversion requires verification. [CMA decision, paragraph 4](https://assets.publishing.service.gov.uk/media/664c6cfd993111924d9d389f/Full_text_decision.pdf)

## Hardware suppliers, cloud operators, and model developers

### NVIDIA, OpenAI, CoreWeave, and Core Scientific

OpenAI announced a February 2026 funding round that included $30 billion from NVIDIA. The same announcement described expanded use of dedicated NVIDIA inference and training capacity. It did not establish the completion of every financing tranche or deployment. NVIDIA also reported a $2 billion investment in CoreWeave in January 2026 and described expanding CoreWeave's use of NVIDIA infrastructure. [OpenAI funding announcement](https://openai.com/index/scaling-ai-for-everyone/) · [NVIDIA–CoreWeave announcement](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000044/ex991pressrelease_final.htm)

OpenAI committed to buy up to $11.9 billion of CoreWeave cloud services through October 2030 under an agreement subject to delivery and availability. CoreWeave issued 8.75 million shares to OpenAI in connection with that agreement, valued at $350 million at the IPO price. CoreWeave reported receiving no proceeds from the share issuance. A subsequent agreement disclosed in May 2025 added an OpenAI commitment of up to $4 billion through April 2029, also subject to delivery and availability. These agreements form commercial and equity links between an AI lab and a cloud provider that has NVIDIA as an investor and supplier. They do not establish a traceable return of a particular NVIDIA investment dollar through the chain. [CoreWeave Q1 2025 10-Q, strategic customer agreement and subsequent events](https://www.sec.gov/Archives/edgar/data/1769628/000176962825000014/crwv-20250331.htm)

Physical delivery depends partly on colocation suppliers. Core Scientific reported 590 MW of customer power capacity leased to CoreWeave as of September 30, 2026, of which 485 MW was billable and 105 MW was under construction or commissioning. It identified CoreWeave as its sole colocation customer and said that customer accounted for 93% of total company revenue in Q3 2026. It also reported $1.5 billion of company-wide capex for the nine months through September, including $180.9 million funded by CoreWeave. The funded portion is inside the company-wide capex figure. [Core Scientific Q3 2026 10-Q](https://www.sec.gov/Archives/edgar/data/1839341/000183934126000030/core-20260930.htm)

CoreWeave also disclosed a $2.6 billion delayed-draw financing facility in August 2026 for customer-related infrastructure capex. Facility availability is a financing commitment. Its allocation and drawdown for any particular customer's deployment require separate evidence. [CoreWeave August 2026 8-K](https://www.sec.gov/Archives/edgar/data/1769628/000176962826000357/crwv-20260807.htm)

### NVIDIA, Nscale, Anthropic, and Microsoft

Nscale reported that its July 2025 NVIDIA agreement and related orders covered $1.2 billion of reserved GPU cloud capacity in Iceland, the UK, and Norway. NVIDIA also held Nscale warrants, supported a Ward County, Texas lease guarantee of up to $860.34 million, converted a $300 million SAFE into preferred shares, and subscribed for approximately $477.4 million of additional preferred shares. Nscale's November 2026 filing describes the warrants as consideration connected to the guarantee and reports transaction-date fair values. An earlier filing uses purchase wording, so the record requires reconciliation before treating the warrant value as cash paid. [Nscale November 2026 prospectus](https://www.sec.gov/Archives/edgar/data/2110365/000119312526458722/ck0002110365-20261112.htm) · [Earlier Nscale filing](https://www.sec.gov/Archives/edgar/data/2110365/000119312526345235/filename1.htm)

Nscale separately agreed to provide Anthropic up to approximately $44.6 billion of GPU infrastructure services at Monarch, subject to delivery and service availability. The plan involves NVIDIA Vera Rubin systems in four tranches. Nscale said in its November 2026 filing that it had no binding commitments for the financing required to perform those agreements at that date. Anthropic also reported approximately $41.3 billion of Lambda GPU service agreements, with fees accruing as capacity is delivered and accepted. These supplier commitments connect customer demand to future infrastructure finance. [Nscale November 2026 prospectus](https://www.sec.gov/Archives/edgar/data/2110365/000119312526458722/ck0002110365-20261112.htm) · [Anthropic amended S-1, contractual obligations](https://www.sec.gov/Archives/edgar/data/2130357/000162828026068676/anthropicpbc-sx1ax1.htm)

Nscale reported Microsoft statements of work entered between September 2025 and April 2026 for up to approximately $43.8 billion through December 2033, subject to delivery and availability. It later reported termination of a $3.22 billion Loughton, UK statement of work after a local power provider withdrew the scheduled connection date and allocation. The treatment of that termination in any later aggregate should be checked before subtracting it from the earlier amount. This case links a customer commitment to a physical power constraint. [Nscale November 2026 prospectus, customers and risk factors](https://www.sec.gov/Archives/edgar/data/2110365/000119312526458722/ck0002110365-20261112.htm)

### NVIDIA's broader cloud commitments and the Ohio campus

NVIDIA's July 2026 quarterly filing describes a model in which selected cloud partners buy NVIDIA infrastructure and NVIDIA commits to cloud services. It reported $36 billion of aggregate commitments at the reporting date. Those commitments decrease as capacity is used by third-party customers or NVIDIA, and NVIDIA may share in third-party revenue when specified criteria are met. This is an aggregate disclosure with an incomplete public counterparty breakdown. [NVIDIA FY2027 Q2 10-Q, commitments and guarantees](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm)

The same filing describes August 2026 NVIDIA guarantees with SB Energy for land, power, and shell buildout at the PORTS Technology Campus in Ohio. Initial support covers leases for approximately 4.25 GW of IT load, with an option for approximately 3.8 GW of additional support. The filing says the campus will host NVIDIA compute under leases to OpenAI, subject to its stated conditions. This connects a supplier guarantee, a data-center developer, and a model customer's leases. The guarantee's financial exposure and the campus's actual delivery require continued tracking. [NVIDIA FY2027 Q2 10-Q, subsequent commitments](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm)

### AMD, OpenAI, and Meta

AMD issued customer warrants alongside GPU purchase arrangements with both OpenAI and Meta. The OpenAI warrant covers up to 160 million AMD shares at $0.01 per share, subject to GPU purchase milestones, stock-price tests, and other conditions. The related plan describes 6 GW of AMD GPU deployment. AMD's Q3 2026 filing says neither the OpenAI nor Meta customer warrant had vested or become exercisable as of September 26, 2026. A planned deployment and the maximum warrant share count are future contingent measures. [AMD FY2025 10-K](https://www.sec.gov/Archives/edgar/data/2488/000000248826000021/amd-20251227.htm) · [AMD Q3 2026 10-Q](https://www.sec.gov/Archives/edgar/data/2488/000000248826000191/amd-20260926.htm)

Meta's February 2026 arrangement included an initial binding purchase commitment of 1 GW equivalent of AMD Instinct products, with a broader intent for up to 6 GW. AMD also issued Meta a warrant for up to 160 million shares subject to its conditions. AMD reported accounting effects across the OpenAI and Meta warrants together, so those effects cannot be allocated to either customer from the cited combined disclosure alone. [AMD February 2026 8-K](https://www.sec.gov/Archives/edgar/data/2488/000000248826000045/amd-20260223.htm) · [AMD Q3 2026 10-Q, warrant accounting](https://www.sec.gov/Archives/edgar/data/2488/000000248826000191/amd-20260926.htm)

### Cerebras, OpenAI, AWS, and G42

Cerebras's OpenAI agreement combines a 750 MW committed inference capacity purchase, an approximately $1 billion secured working-capital loan funded by OpenAI in January 2026, and a customer warrant. OpenAI has an option for a further 1.25 GW. Cerebras reported $175.5 million in cumulative noncash billings offsetting the loan by September 30, 2026 and no cash repayments at that date. It reported $72.4 million of revenue from the arrangement in Q3 2026, net of warrant amortization. The loan, noncash repayment, customer equity, and revenue each capture a different part of the arrangement. [Cerebras Q3 2026 10-Q, Notes 3, 10, and 12](https://www.sec.gov/Archives/edgar/data/2021728/000162828026073494/cbrs-20260930.htm)

Cerebras's warrant to OpenAI covers up to 33,445,026 Class N shares, with vesting conditions. The company reported that 10,033,508 vested shares had been exercised as of September 30, 2026. It also issued an AWS-related warrant for up to 2,696,678 shares, mostly vesting based on AWS payments, and a G42 warrant for up to 1,655,975 shares that it reported as vested and exercised in April 2026. These arrangements can give customers equity exposure alongside their commercial relationships with a hardware and compute supplier. [Cerebras Q3 2026 10-Q, Note 12](https://www.sec.gov/Archives/edgar/data/2021728/000162828026073494/cbrs-20260930.htm)

## Oracle and customer-financed capacity

Oracle's FY2027 Q1 filing reported $11.4 billion of customer prepayments with a significant financing component and $28.5 billion of cash capital expenditures for the quarter ended August 31, 2026. The prepayments were included in its $23.1 billion operating cash inflow. Oracle reported $664 billion of remaining performance obligations at quarter end. Its disclosure does not allocate the prepayments in that passage to a named customer or establish which projects received those funds. [Oracle FY2027 Q1 10-Q](https://www.sec.gov/Archives/edgar/data/1341439/000119312526389274/orcl-20260831.htm)

Oracle has identified OpenAI, NVIDIA, AMD, Meta, xAI, and other firms among major cloud customers in its 2026 funding announcement. Those named relationships warrant further transaction-level investigation. Their presence in a customer list does not assign any particular prepayment or financing arrangement to them. [Oracle February 2026 funding announcement](https://www.sec.gov/Archives/edgar/data/1341439/000119312526032650/d36096dfwp.htm)

## What the network can and cannot establish

The cases show several ways in which a firm's investment and operating interests intersect.

- **Investor and supplier.** Amazon and Google support Anthropic financially while providing cloud services. Amazon and Microsoft have corresponding financial and commercial links with OpenAI.
- **Supplier and equity holder.** NVIDIA invested in CoreWeave and Nscale, both of which deploy NVIDIA infrastructure. Nscale also supplies cloud services to NVIDIA.
- **Customer and financier.** OpenAI funded a Cerebras working-capital loan and committed to buy its compute. OpenAI also received CoreWeave shares alongside a cloud agreement.
- **Sales-linked equity incentives.** AMD and Cerebras granted customers warrants with conditions tied to purchases, deployment, or other milestones.
- **Credit support for physical assets.** NVIDIA guarantees and other financing facilities help support infrastructure commitments whose delivery depends on power, construction, equipment, and customer acceptance.

These structures can make a company's revenue, a partner's financing, and infrastructure delivery responsive to the same underlying demand assumptions. They can also support capacity expansion and secure scarce inputs. Whether any particular deal creates a material loss, accounting issue, market concentration, or systemic exposure requires additional evidence about contract terms, realized flows, financial statements, and external demand. The Bank for International Settlements and the IMF discuss the broader network and its potential implications. [BIS Bulletin 137](https://www.bis.org/publications/bulletin-137-circular-relationships-among-ai-firms) · [IMF, The AI Ecosystem](https://www.imf.org/-/media/files/publications/tnm/2026/english/tnmea2026013.pdf)

## Reading and extending the evidence

The findings are a documented starting point, with a research cutoff of November 29, 2026. Some contracts are private or redacted, and later amendments may change the terms or status. The collected evidence does not establish a complete inventory of every arrangement.

For each future update, preserve the parties, instrument, direction, signing and source dates, effective period, amount and unit, conditions, delivery status, and source locator. Track changes over time. Separate financing available from financing drawn, commitments from delivered services, and warrant maxima from vested or exercised shares. Identify overlapping commitments before calculating totals.

The accompanying [transaction register](transactions.json) contains 44 selected structured records. The detailed evidence and further sources are in [lab and cloud agreements](lab-cloud-deals.md), [chipmaker agreements](chipmaker-deals.md), [infrastructure financing](infrastructure-financing.md), and [case studies](case-studies.md). The register does not yet contain every relationship described in these files.
