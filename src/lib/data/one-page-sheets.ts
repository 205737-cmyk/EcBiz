export interface SheetBlock {
  code: string;
  title: string;
  lines: string[];
}

export interface OnePageSheet {
  code: string;
  title: string;
  strap: string;
  blocks: SheetBlock[];
}

/** One A4 revision sheet per Cambridge 0264 / 0450 section. */
export const ONE_PAGE_SHEETS: OnePageSheet[] = [
  {
    code: "1",
    title: "Understanding business activity",
    strap: "Purpose of business, sectors, enterprise, legal forms, objectives and stakeholders.",
    blocks: [
      {
        code: "1.1",
        title: "Business activity",
        lines: [
          "Need = essential to survive. Want = not essential. Unlimited wants + limited resources = scarcity, so choices must be made.",
          "Opportunity cost = the next best alternative given up when a choice is made.",
          "Factors of production: land (rent), labour (wages), capital (interest), enterprise (profit). Specialisation raises output but can cause boredom and dependence.",
          "Added value = selling price − cost of bought-in materials. Raise it by quality, branding, packaging, convenience or a USP.",
        ],
      },
      {
        code: "1.2",
        title: "Classification of businesses",
        lines: [
          "Primary: extract natural resources. Secondary: manufacture. Tertiary: services. The chain of production links all three.",
          "De-industrialisation: the secondary sector shrinks and tertiary grows as a country develops.",
          "Private sector is owned by individuals and aims at profit. Public sector is owned by government and aims at service. A mixed economy uses both.",
        ],
      },
      {
        code: "1.3",
        title: "Enterprise, growth and size",
        lines: [
          "Entrepreneur: risk-taker, innovative, organised, decisive. A business plan covers summary, objectives, market, marketing, finance, people and operations. It wins finance and keeps the firm focused.",
          "Governments support start-ups (jobs, competition, new ideas) with grants, advice, cheap loans and training.",
          "Measure size by employees, value or volume of output/sales, or capital employed. Profit is not a measure of size. Different methods can rank the same firm differently.",
          "Grow internally (new products or markets) or externally: merger (agreed) or takeover. Horizontal = same stage. Vertical forward or backward = another stage. Conglomerate = unrelated businesses.",
          "Why grow: profit, market share, economies of scale. Why stay small: a niche, the owner’s choice, a small market, or lack of finance. Failure: weak management, no finance, a poor product, falling demand, competition, or the economy.",
        ],
      },
      {
        code: "1.4",
        title: "Types of business organisation",
        lines: [
          "Unlimited liability: personal assets can be taken to pay debts. Limited liability: owners lose only what they invested. Companies have a separate legal identity and continuity.",
          "Sole trader: easy to start, keeps all profit, full control; unlimited liability, hard to raise finance, no continuity.",
          "Partnership: more capital and skills; unlimited liability, disputes, shared profit. A deed of partnership sets the rules.",
          "Private limited company (Ltd): limited liability, shares sold privately. Accounts are partly public and shares are harder to sell.",
          "Public limited company (plc): can sell shares to the public and raise large capital. Owners can lose control, accounts are public, and ownership is separated from control.",
          "Franchise: the franchisee gets a known brand and support but pays fees and follows rules. The franchisor expands fast but risks the brand’s reputation.",
          "Joint venture: firms share cost, risk and knowledge for one project; conflict is possible. A social enterprise trades in order to meet a social aim.",
        ],
      },
      {
        code: "1.5",
        title: "Objectives and stakeholders",
        lines: [
          "Objectives: survival, profit, growth, market share, and service to the community. They set direction, motivate people and let success be measured. They change with size, competition and the economy.",
          "Internal stakeholders: owners, shareholders, managers, employees. External: customers, suppliers, lenders, government, the local community.",
          "Each group wants something different: owners want profit, employees want pay and security, customers want low prices and quality, the community wants jobs and less pollution.",
          "Conflicts: higher wages cut profit; growth can pollute; lower prices squeeze suppliers; managers may want growth while owners want dividends.",
        ],
      },
    ],
  },
  {
    code: "2",
    title: "People in business",
    strap: "Motivation, organisation, leadership, recruitment, training and communication.",
    blocks: [
      {
        code: "2.1",
        title: "Motivating employees",
        lines: [
          "A motivated workforce raises output and quality and cuts absenteeism and labour turnover.",
          "Taylor: money is the main motivator, so use piece rate. Maslow: needs rise from physical, to security, social, esteem, then self-actualisation. A need that is already met no longer motivates.",
          "Herzberg: hygiene factors (pay, conditions, supervision) stop dissatisfaction but do not motivate. Motivators (achievement, recognition, responsibility, the work itself) do.",
          "Financial rewards: time rate, piece rate, salary, commission, bonus, profit sharing, fringe benefits. Piece rate speeds output but can hurt quality.",
          "Non-financial: job rotation, job enlargement, job enrichment, teamworking, praise, and a chance of promotion. Match the method to the worker and the job.",
        ],
      },
      {
        code: "2.2",
        title: "Organisation and management",
        lines: [
          "Hierarchy = levels of authority. Chain of command = the route orders take. Span of control = how many people one manager directly supervises.",
          "A tall structure has a narrow span and many levels: close control, slow decisions. A flat structure has a wide span and few levels: faster decisions, more delegation.",
          "Delayering removes levels. It is cheaper and faster, but managers can be overloaded and staff may feel insecure.",
          "Delegation: a manager passes authority for a task but keeps responsibility. It develops staff. It fails if the task or the person is wrong.",
          "Autocratic leaders decide alone: fast, but it can demotivate. Democratic leaders involve workers: slower, with more ideas. Laissez-faire leaves decisions to workers: good for experts, weak if skill is missing.",
          "Trade unions bargain on pay, conditions and job security. They can raise wages, or cause strikes and higher costs.",
        ],
      },
      {
        code: "2.3",
        title: "Recruitment, selection and training",
        lines: [
          "Job analysis produces a job description (the duties) and a person specification (the qualities needed). Then the firm advertises, receives applications, selects and appoints.",
          "Internal recruitment is cheap and the person is known, and it motivates staff, but the choice is small and a gap is left behind. External recruitment brings a wider range of skills and new ideas, but it is slower and costlier.",
          "Selection uses application forms, CVs, interviews, tests and references. Interviews show communication skills but can be biased.",
          "Induction settles a new worker in. On-the-job training is cheap and specific, but the trainer’s output falls. Off-the-job training uses specialist courses, but it costs more and is less specific.",
          "Dismissal means the worker is at fault. Redundancy means the job no longer exists. Employment law covers contracts, discrimination, health and safety, and unfair dismissal.",
          "A workforce may shrink because demand has fallen, machines replace people, the firm relocates, or a merger removes duplicate jobs.",
        ],
      },
      {
        code: "2.4",
        title: "Internal and external communication",
        lines: [
          "Communication works when the message is sent, received and understood. One-way has no reply. Two-way allows questions and feedback. Internal stays inside the firm. External reaches customers, suppliers, banks and government.",
          "Verbal (meetings, phone) is fast and has feedback, but there is no record. Written (email, letter, report) is a record that can be re-read, but it is slower. Visual (charts, video) makes data clear, but it can oversimplify.",
          "Barriers: jargon, language, noise, a long chain of command, the wrong medium, no feedback, attitude. Reduce them with short messages, the right medium, feedback, and fewer layers.",
        ],
      },
    ],
  },
  {
    code: "3",
    title: "Marketing",
    strap: "Customers, research, the four Ps, and a legal marketing strategy.",
    blocks: [
      {
        code: "3.1",
        title: "Marketing, competition and the customer",
        lines: [
          "Marketing finds customer needs and meets them at a profit. A market-oriented firm starts from the customer. A product-oriented firm starts from the product.",
          "Market share = the firm’s sales ÷ total market sales × 100.",
          "Mass marketing sells one product to the whole market: high sales, high cost, heavy competition. Niche marketing targets a small segment: less competition and a higher price, but the market is small.",
          "Segment by age, gender, income, location or lifestyle so the mix fits the target customer.",
        ],
      },
      {
        code: "3.2",
        title: "Market research",
        lines: [
          "Research cuts the risk of launching a product nobody wants. Primary research (questionnaires, interviews, focus groups, observation) is up to date and specific, but slow and costly. Secondary research (internal records, government statistics, reports, the internet) is cheap and fast, but it may be old or not exact.",
          "Quantitative data is numbers. Qualitative data is opinions and reasons. A sample must be large enough and representative, or the result is biased.",
        ],
      },
      {
        code: "3.3",
        title: "Product",
        lines: [
          "A USP is what makes the product different. Branding builds loyalty and can support a higher price. Packaging protects the product, informs the buyer and promotes the brand.",
          "Product life cycle: introduction (low sales, heavy promotion), growth (sales rise), maturity (sales peak, competition), decline (sales fall).",
          "Extension strategies delay decline: new markets, new uses, an updated design, more promotion, or a lower price.",
          "Boston Matrix: Star (high growth, high share — invest), Cash cow (low growth, high share — provides cash), Problem child (high growth, low share — decide), Dog (low growth, low share — often drop).",
        ],
      },
      {
        code: "3.4",
        title: "Price",
        lines: [
          "Cost-plus adds a markup to cost and covers costs, but ignores demand. Penetration starts low to enter a market. Skimming starts high on a new product, then falls. Competitive pricing matches rivals. Promotional pricing is a short-term cut. Dynamic pricing changes with demand.",
          "Price elasticity of demand = % change in quantity demanded ÷ % change in price. Elastic (greater than 1): a price rise cuts revenue. Inelastic (less than 1): a price rise raises revenue.",
        ],
      },
      {
        code: "3.5",
        title: "Place",
        lines: [
          "Channels: producer straight to the consumer; or through a retailer; or wholesaler then retailer; or an agent. More stages mean a wider reach, less control, and a smaller share of the selling price.",
          "E-commerce is open all hours, needs less rent and reaches a wide market. Costs include delivery, the website, no chance to try the product, and more competition.",
        ],
      },
      {
        code: "3.6",
        title: "Promotion",
        lines: [
          "Promotion informs, persuades and reminds. Above-the-line advertising (TV, radio, newspapers, online) has a wide reach and a high cost. Below-the-line methods (BOGOF, coupons, point of sale, public relations, sponsorship, direct mail) are more targeted.",
          "Choose a method that reaches the target customer at a cost the firm can afford, and that matches the brand.",
        ],
      },
      {
        code: "3.7",
        title: "Marketing strategy",
        lines: [
          "The four Ps must work together for the chosen segment, and they should change as the product, rivals and the economy change.",
          "A foreign market may have a different income level, culture, law and set of rivals, so the product, price, place and promotion may all need to change.",
          "Legal controls protect consumers: honest descriptions, safe products, no misleading ads, correct weights, and a right to a refund. Breaking them brings fines and a damaged brand.",
        ],
      },
    ],
  },
  {
    code: "4",
    title: "Operations management",
    strap: "How goods are made, what they cost, how quality is kept, and where to locate.",
    blocks: [
      {
        code: "4.1",
        title: "Production of goods and services",
        lines: [
          "Productivity is output per worker (or per hour). Raise it with training, better machines, motivation and better methods.",
          "Job production makes a one-off item: skilled, high price, slow. Batch production makes a group of the same item, then switches. Flow (mass) production runs continuously: low unit cost, high setup cost, little variety.",
          "Automation raises speed and consistency and cuts labour cost. It is expensive and can cause redundancy.",
          "Lean production cuts waste. Kaizen means small continuous improvements suggested by workers. Just-in-time means stock arrives as it is needed: less cash tied up, but no buffer if a supplier fails. In cell production a team makes a whole part of the product.",
        ],
      },
      {
        code: "4.2",
        title: "Costs, scale of production and break-even",
        lines: [
          "Fixed costs do not change with output (rent). Variable costs do (materials). Total cost = fixed costs + variable costs. Average cost = total cost ÷ output.",
          "Economies of scale: average cost falls as the firm grows. Purchasing (bulk discounts), technical (better machines), financial (cheaper loans), managerial (specialist managers). Diseconomies: average cost rises because communication is poor, decisions are slow, or morale falls.",
          "Contribution = selling price − variable cost per unit. Break-even output = fixed costs ÷ contribution. Margin of safety = current output − break-even output.",
          "Revenue = price × quantity. Profit = revenue − total cost. A higher price or lower costs move the break-even point down. Break-even assumes one product, and that all output is sold at one price.",
        ],
      },
      {
        code: "4.3",
        title: "Achieving quality production",
        lines: [
          "Quality means meeting what the customer expects. Poor quality causes returns, complaints, a bad reputation and wasted materials.",
          "Quality control inspects at the end. Faults are found late, some faulty goods still get through, and inspectors add cost.",
          "Quality assurance checks at every stage, including suppliers. Faults are caught earlier, and workers are responsible for their own quality.",
          "Total Quality Management means quality is everyone’s job, all the time, aiming at zero defects. It cuts waste, but it needs training and commitment.",
        ],
      },
      {
        code: "4.4",
        title: "Location decisions",
        lines: [
          "A factory looks at raw materials, transport, labour cost and skill, rent, power, government grants, and how near the market is.",
          "A service looks at customers passing by, parking, nearby rivals, rent, and whether the work can be done online.",
          "Moving abroad can mean cheaper labour, a new market and grants. It can also mean language and culture problems, higher transport cost, legal risk, and a longer supply chain.",
          "Planning permission and pollution rules can block a site or raise its cost.",
        ],
      },
    ],
  },
  {
    code: "5",
    title: "Financial information and decisions",
    strap: "Where money comes from, cash versus profit, the accounts, and ratios.",
    blocks: [
      {
        code: "5.1",
        title: "Business finance: needs and sources",
        lines: [
          "Start-up capital launches the firm. Expansion capital grows it. Capital expenditure buys non-current assets. Revenue expenditure is the day-to-day cost of running the business.",
          "Internal sources: retained profit (no interest, but it may be too small), sale of surplus assets, owners’ savings. External sources: bank overdraft, trade credit, bank loan, leasing, hire purchase, share issue, debentures, venture capital, government grants.",
          "Choose a source by the amount, how long it is needed, interest and fees, whether security is required, and whether the owners lose control. Selling shares dilutes control. A loan does not.",
          "Limited companies can sell shares. Sole traders and partnerships cannot. A brand-new firm usually has no retained profit yet.",
        ],
      },
      {
        code: "5.2",
        title: "Cash-flow forecasting and working capital",
        lines: [
          "Cash is money available now. Profit is revenue minus costs over a period. A firm can be profitable and still run out of cash.",
          "Net cash flow = cash in − cash out. Closing balance = opening balance + net cash flow. A cash-flow forecast shows a future shortage early enough to act.",
          "Working capital = current assets − current liabilities. It pays the day-to-day bills. Too little leads to insolvency. Too much means cash is sitting in stock or unpaid invoices.",
          "If cash is short: arrange an overdraft, chase receivables, delay payables, cut stock, factor debts, postpone buying assets, or put in more owner funds.",
        ],
      },
      {
        code: "5.3",
        title: "Income statements",
        lines: [
          "Revenue − cost of sales = gross profit. Gross profit − expenses = profit for the year. Some of that profit is kept as retained profit. The rest may be paid as drawings or dividends.",
          "Stakeholders use the income statement to see if the firm is profitable and if profit is rising. It does not show the cash balance or the value of assets.",
        ],
      },
      {
        code: "5.4",
        title: "Statement of financial position",
        lines: [
          "This is a snapshot on one date. Assets = liabilities + equity.",
          "Non-current assets are kept for more than a year (premises, machines, and intangibles such as a brand). Current assets are inventory, trade receivables and cash.",
          "Current liabilities are due within a year (trade payables, bank overdraft). Non-current liabilities are longer loans. Equity is share capital plus retained profit.",
          "Capital employed is the long-term capital in the business (equity + non-current liabilities). Working capital is current assets minus current liabilities.",
        ],
      },
      {
        code: "5.5",
        title: "Analysis of accounts",
        lines: [
          "Gross profit margin = gross profit ÷ revenue × 100. Profit margin = profit for the year ÷ revenue × 100. ROCE = profit for the year ÷ capital employed × 100. These measure profitability.",
          "Current ratio = current assets ÷ current liabilities. Acid test = (current assets − inventory) ÷ current liabilities. These measure liquidity. Below 1, current liabilities are larger than the assets that can pay them.",
          "Compare a ratio with last year and with similar firms. One ratio does not explain the cause.",
          "Limits: the figures are historical, they can be presented to look better than they are, they ignore things that are not numbers, and firms do not all use the same accounting rules.",
        ],
      },
    ],
  },
  {
    code: "6",
    title: "External influences on business activity",
    strap: "The economy, ethics and the environment, and trade across borders.",
    blocks: [
      {
        code: "6.1",
        title: "Economic issues",
        lines: [
          "The business cycle moves through growth, boom, recession and slump, then recovery. In a boom, sales rise and unemployment is low, but costs may rise. In a recession, demand and profit fall, and firms may cut output and jobs.",
          "Inflation is a general rise in prices. Costs rise, and exporting gets harder if home prices rise faster than prices abroad. Unemployment can hold wages down, but it also cuts demand for many products. Economic growth (a rising GDP) usually means higher sales.",
          "Fiscal policy changes tax and government spending. Higher income tax cuts consumer spending. Higher corporation tax leaves less profit to reinvest. Extra government spending can raise demand.",
          "Monetary policy changes interest rates. A rise makes borrowing dearer, so firms invest less and consumers with loans spend less. A cut does the opposite.",
          "Supply-side policies, such as training and more competition, aim to raise how much the economy can produce.",
        ],
      },
      {
        code: "6.2",
        title: "Environmental and ethical issues",
        lines: [
          "An externality is an effect on someone outside the business. External costs include pollution and congestion. External benefits include jobs and training that others did not pay for.",
          "Pressure groups and boycotts can push a firm to act more cleanly or more fairly. Ignoring them risks lost sales and new laws.",
          "Ethical issues include child labour, low wages, unsafe conditions, animal testing, misleading advertising and waste. Acting ethically can raise costs now and protect the brand later.",
          "Sustainable development meets today’s needs without stopping future generations from meeting theirs. Firms may recycle, use renewable energy, or cut packaging. Weigh that cost against reputation, new customers, and legal penalties.",
          "Social responsibility means thinking about employees, customers, suppliers and the community, not only the owners’ profit.",
        ],
      },
      {
        code: "6.3",
        title: "Business and the international economy",
        lines: [
          "Globalisation means firms buy, make and sell in more countries, helped by freer trade, cheaper transport and the internet. Opportunities: a larger market, cheaper supplies, new ideas. Threats: more competition, and dependence on foreign economies.",
          "A multinational produces in more than one country. The host country may gain jobs, tax, skills and exports. It may also see profits sent home, local firms squeezed, or pollution.",
          "Free trade has no barriers. Protection limits imports: a tariff is a tax on imports, a quota is a limit on quantity, and a subsidy helps home firms. Barriers can protect jobs at home, but they raise prices and other countries may retaliate.",
          "If the currency appreciates (gets stronger), imports become cheaper and exports become dearer. If it depreciates, the opposite happens. Remember SPICED: a Stronger currency means Imports Cheaper and Exports Dearer.",
        ],
      },
    ],
  },
];
