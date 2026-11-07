"use client";

import React, { useState } from "react";

interface ConceptCard {
  id: string;
  title: string;
  icon: string;
  badge: string;
  definition: string;
  points: string[];
  examTip: string;
}

interface VisualTab {
  id: string;
  label: string;
  heading: string;
  blurb: string;
  cards?: ConceptCard[];
  panel?: "maslow" | "org" | "fourps" | "plc" | "breakeven" | "cash" | "accounts" | "cycle" | "fx";
}

interface SectionVisual {
  code: string;
  badge: string;
  title: string;
  icon: string;
  tabs: VisualTab[];
}

const SECTIONS: Record<string, SectionVisual> = {
  "2": {
    code: "2",
    badge: "Syllabus 2 · People in business",
    title: "How people are motivated, organised and heard",
    icon: "👥",
    tabs: [
      {
        id: "motivation",
        label: "Motivation",
        heading: "Three theories, then a method that fits the job",
        blurb: "Taylor, Maslow and Herzberg answer different questions. Use the theory, then name a financial or non-financial reward that follows from it.",
        panel: "maslow",
        cards: [
          {
            id: "taylor",
            title: "Taylor",
            icon: "⏱️",
            badge: "Money",
            definition: "Workers are motivated mainly by money. Study the job, set a target, and pay by output.",
            points: ["Piece rate raises speed", "Quality can fall if only output is paid", "Best where the task is repetitive and easy to measure"],
            examTip: "Do not say Taylor is the only correct theory. Say it fits work that can be measured, and that it ignores social needs.",
          },
          {
            id: "maslow",
            title: "Maslow",
            icon: "🔺",
            badge: "Needs in order",
            definition: "People move up a hierarchy. A need that is already met stops motivating.",
            points: ["Physical, then security, social, esteem, self-actualisation", "Pay meets lower needs", "Recognition and promotion meet higher needs"],
            examTip: "Name the level, then the reward that meets it. A bonus does not satisfy self-actualisation.",
          },
          {
            id: "herzberg",
            title: "Herzberg",
            icon: "⚖️",
            badge: "Two factors",
            definition: "Hygiene factors stop dissatisfaction. Motivators create satisfaction.",
            points: ["Hygiene: pay, conditions, supervision, company policy", "Motivators: achievement, recognition, responsibility, the work itself", "Raising pay alone may not motivate"],
            examTip: "A 6-mark answer needs both sides: hygiene prevents complaints; motivators raise effort.",
          },
          {
            id: "rewards",
            title: "Rewards",
            icon: "🎁",
            badge: "Choose the method",
            definition: "Match the reward to the worker and the job.",
            points: ["Financial: time-based pay, piece rate, salary, bonus, commission, profit sharing, fringe benefits", "Non-financial: job enrichment, job rotation, training, promotion, praise, employee of the month", "Piece rate can speed output. Enrichment adds responsibility"],
            examTip: "Recommend one method and say which benefit it gives this worker: output, attendance, staying, or accepting change.",
          },
        ],
      },
      {
        id: "structure",
        label: "Structure",
        heading: "Who decides, and how far the order travels",
        blurb: "A chart shows levels, span of control and the chain of command. Leadership is how the person at the top uses that chart.",
        panel: "org",
        cards: [
          {
            id: "tall",
            title: "Tall structure",
            icon: "🏢",
            badge: "Narrow span",
            definition: "Many levels. Each manager supervises few people.",
            points: ["Close control and a clear promotion path", "Slow decisions and a long chain of command", "Higher management cost"],
            examTip: "Link span of control to the number of levels. A narrow span makes the structure taller.",
          },
          {
            id: "flat",
            title: "Flat structure",
            icon: "↔️",
            badge: "Wide span",
            definition: "Few levels. Each manager supervises many people.",
            points: ["A short chain of command and faster messages", "A wide span: one manager supervises many people", "Delegation passes authority for a task. The manager still keeps responsibility"],
            examTip: "Read the chart: count the levels for tall or flat, and count the people under one manager for the span.",
          },
          {
            id: "leaders",
            title: "Leadership",
            icon: "🎯",
            badge: "How decisions are made",
            definition: "Autocratic, democratic and laissez-faire differ in who decides.",
            points: ["Autocratic: fast, little input, can demotivate", "Democratic: more ideas, slower", "Laissez-faire: experts decide; weak if skill is missing"],
            examTip: "Recommend a style for the case. A crisis often suits autocratic. Skilled designers often suit laissez-faire.",
          },
        ],
      },
      {
        id: "people-flow",
        label: "Hire & talk",
        heading: "From a vacancy to a message that is understood",
        blurb: "Recruitment fills the post. Communication makes sure the message is received and understood.",
        cards: [
          {
            id: "recruit",
            title: "Recruitment",
            icon: "📋",
            badge: "Internal or external",
            definition: "Job analysis produces a job description (duties) and a person specification (qualities).",
            points: ["Internal: cheap, known person, motivates staff, leaves a gap", "External: wider skills and new ideas, slower and costlier", "Selection: forms, interviews, tests, references"],
            examTip: "Dismissal means the worker is at fault. Redundancy means the job has gone.",
          },
          {
            id: "training",
            title: "Training",
            icon: "🎓",
            badge: "Three types",
            definition: "Induction settles a new worker in. On-the-job is at the workplace. Off-the-job is away from it.",
            points: ["On-the-job is cheap and specific; the trainer’s output falls", "Off-the-job uses specialists; it costs more", "Training cuts mistakes and labour turnover"],
            examTip: "Always give one advantage and one cost, then say which the case can afford.",
          },
          {
            id: "comms",
            title: "Communication",
            icon: "💬",
            badge: "Medium + feedback",
            definition: "Communication can be internal or external. The method has to suit the message and the receiver.",
            points: ["Methods include meetings, email, text, social media, phone calls, letters, posters and noticeboards", "A barrier means the message is not received or not understood", "Reduce a barrier by choosing a clearer method or checking the message arrived"],
            examTip: "Recommend one method from the list and say why it fits this message.",
          },
        ],
      },
    ],
  },
  "3": {
    code: "3",
    badge: "Syllabus 3 · Marketing",
    title: "Find the customer, then fit the four Ps",
    icon: "📣",
    tabs: [
      {
        id: "mix",
        label: "Four Ps",
        heading: "Product, price, place and promotion must agree",
        blurb: "A niche luxury product with a low price and a supermarket channel is a broken mix. Each P should suit the same customer.",
        panel: "fourps",
        cards: [
          {
            id: "product",
            title: "Product",
            icon: "📦",
            badge: "What is sold",
            definition: "The good or service, including brand, packaging and what makes it different.",
            points: ["Brand image builds loyalty and can support a higher price", "Packaging protects the product and carries the brand", "A new product can raise sales, but development costs money and can fail"],
            examTip: "Brand image and packaging are the syllabus points. Say what the brand does for loyalty, and what the packaging does for the product.",
          },
          {
            id: "price",
            title: "Price",
            icon: "🏷️",
            badge: "What is charged",
            definition: "The syllabus methods are cost-plus, competitive, penetration, skimming and dynamic.",
            points: ["Cost-plus adds a markup to the cost", "Competitive matches rival prices", "Penetration starts low to enter. Skimming starts high on a new product", "Dynamic pricing changes as demand changes"],
            examTip: "Name one of the five methods and give one advantage or disadvantage for this product.",
          },
          {
            id: "place",
            title: "Place",
            icon: "🚚",
            badge: "How it reaches the buyer",
            definition: "The channel from producer to consumer.",
            points: ["Direct to the customer: the firm keeps control", "Through a retailer, a wholesaler, or an agent: wider reach, less control", "Recommend the channel that suits the product and the customer"],
            examTip: "Name the channel and one reason it fits this product. Ecommerce is a separate part of the mix.",
          },
          {
            id: "promo",
            title: "Promotion",
            icon: "📢",
            badge: "Inform, persuade, remind",
            definition: "Promotion informs and persuades. The syllabus splits this into sales promotion and advertising.",
            points: ["Sales promotion: vouchers, reward schemes, competitions, special offers and discounts", "Advertising: social media, direct or targeted emails, leaflets, billboards", "Choose the method that reaches the target customer"],
            examTip: "Recommend either a sales promotion or an advert, and say which customers will see it.",
          },
          {
            id: "ecommerce",
            title: "Ecommerce",
            icon: "💻",
            badge: "Selling online",
            definition: "Buying and selling using the internet, such as online shopping, online ticketing, or phone and internet banking.",
            points: ["A business can reach customers without a shop, at any hour", "Costs include the website, delivery and returns", "Customers can compare prices, but they cannot try the product first"],
            examTip: "Give one effect on the business and one effect on the customer.",
          },
          {
            id: "strategy",
            title: "Strategy",
            icon: "🧭",
            badge: "The mix together",
            definition: "The four Ps have to fit the same customer. A firm can also enter a market in another country.",
            points: ["A new country can raise sales and spread risk", "Problems include culture, lack of knowledge and different laws", "Legal controls protect customers from misleading promotion and faulty goods"],
            examTip: "If you recommend a mix, make the product, price, place and promotion agree with each other.",
          },
        ],
      },
      {
        id: "life",
        label: "Life cycle",
        heading: "Sales rise, peak, then fall unless the firm acts",
        blurb: "The stage tells you the promotion and the price. Extension strategies try to delay decline.",
        panel: "plc",
        cards: [
          {
            id: "stages",
            title: "Four stages",
            icon: "📈",
            badge: "Introduction to decline",
            definition: "Introduction has low sales and heavy promotion. Growth is rising sales. Maturity is the peak. Decline is falling sales.",
            points: ["Introduction: sales are low and the product is new", "Growth: sales rise. Maturity: sales level off", "Decline: sales fall. The firm may use an extension strategy"],
            examTip: "Say which stage the case is in before you recommend a price or a promotion.",
          },
          {
            id: "extend",
            title: "Extension",
            icon: "🔁",
            badge: "Delay decline",
            definition: "A change that delays decline. The syllabus lists four strategies.",
            points: ["Sell in a new market, or find a new use", "Adapt the product or the packaging", "Increase advertising or sales promotion", "Each strategy has a cost, and it may only delay the fall"],
            examTip: "Name the stage from the diagram first, then recommend one of these four strategies for that product.",
          },
        ],
      },
      {
        id: "research",
        label: "Research",
        heading: "Find out what customers want before the firm spends",
        blurb: "Primary research is collected for this purpose. Secondary research already exists. A sample stands in for the whole market.",
        cards: [
          {
            id: "why-research",
            title: "Why research",
            icon: "🔎",
            badge: "Lower the risk",
            definition: "Market research finds customer needs, likely demand and what rivals are doing.",
            points: ["It helps decide the product, price, place and promotion", "Results can be wrong if the sample is too small or biased", "The firm still has to act on what it finds"],
            examTip: "Say what decision the research helps. Collecting data with no use earns little.",
          },
          {
            id: "primary",
            title: "Primary",
            icon: "🗣️",
            badge: "New data",
            definition: "Information collected for this investigation.",
            points: ["Questionnaires or surveys, interviews, focus groups, observation", "It is up to date and specific", "It is slower and costs more than secondary research"],
            examTip: "Name the method and one advantage and one disadvantage for this firm.",
          },
          {
            id: "secondary",
            title: "Secondary",
            icon: "📚",
            badge: "Existing data",
            definition: "Information that already exists.",
            points: ["Competitor websites, government sources, market reports, trade magazines", "It is quicker and often cheaper", "It may be old, or not quite about this product"],
            examTip: "Secondary is not worse. It is the right start when the firm needs a fast, low-cost picture.",
          },
          {
            id: "sample",
            title: "Sampling",
            icon: "🎯",
            badge: "A part of the market",
            definition: "A sample asks some people instead of everyone. It is useful because asking the whole market is too slow and costly.",
            points: ["The sample should represent the target customers", "A small or biased sample makes the result unreliable", "Market share = the firm’s sales ÷ total market sales × 100"],
            examTip: "If the data looks odd, question the sample before you trust the percentage.",
          },
        ],
      },
    ],
  },
  "4": {
    code: "4",
    badge: "Syllabus 4 · Operations",
    title: "How output is made, costed and located",
    icon: "🏭",
    tabs: [
      {
        id: "methods",
        label: "Methods",
        heading: "Job, batch or flow — then lean if waste is the problem",
        blurb: "The method follows the product. One-off work cannot use a flow line. Identical output can.",
        cards: [
          {
            id: "job",
            title: "Job",
            icon: "🛠️",
            badge: "One-off",
            definition: "A single product made to the customer’s order.",
            points: ["High price, skilled labour, flexible", "Slow and hard to gain economies of scale", "Examples: a wedding cake, a bridge"],
            examTip: "Job production has high unit cost because tools and workers are not specialised for one repeated task.",
          },
          {
            id: "batch",
            title: "Batch",
            icon: "📚",
            badge: "Groups",
            definition: "A quantity of one product, then the machines are reset for the next.",
            points: ["Some variety and some scale", "Time is lost in changeover", "Stock of each batch may build up"],
            examTip: "A bakery making 200 white loaves, then 200 brown, is batch, not flow.",
          },
          {
            id: "flow",
            title: "Flow",
            icon: "🔁",
            badge: "Continuous",
            definition: "Identical products move along a line without stopping.",
            points: ["Low unit cost and high output", "Boring work and huge setup cost", "One breakdown stops the line"],
            examTip: "Flow needs steady demand. If demand is seasonal or unique, the line sits idle.",
          },
          {
            id: "lean",
            title: "Lean",
            icon: "🍃",
            badge: "Less waste",
            definition: "Lean production cuts waste. On this syllabus the methods are just-in-time inventory and Kaizen.",
            points: ["JIT: inventory arrives as it is needed, so less is stored", "Kaizen: workers keep suggesting small improvements", "JIT fails if a supplier is late"],
            examTip: "JIT lowers storage cost and raises the risk of stopping production.",
          },
        ],
      },
      {
        id: "break",
        label: "Break-even",
        heading: "The output where total revenue equals total cost",
        blurb: "Below that output the firm makes a loss. Margin of safety is how far current output sits above break-even.",
        panel: "breakeven",
        cards: [
          {
            id: "costs",
            title: "Costs",
            icon: "🧮",
            badge: "Fixed and variable",
            definition: "Fixed costs do not change with output. Variable costs do. Total cost is both added.",
            points: ["Average cost = total cost ÷ output", "Contribution per unit = price − variable cost per unit", "Break-even output = fixed costs ÷ contribution per unit"],
            examTip: "A rise in rent (fixed) moves break-even to the right. A higher price moves it to the left.",
          },
          {
            id: "scale",
            title: "Scale",
            icon: "📉",
            badge: "Unit cost falls, then may rise",
            definition: "Economies of scale cut average cost as the firm grows. Diseconomies raise it.",
            points: ["Economies: purchasing, marketing, financial, managerial, technical", "Diseconomies: poor communication, weak coordination, lack of control, less loyalty", "Average cost = total cost ÷ output"],
            examTip: "Name the economy or diseconomy and say how it changes this firm’s cost.",
          },
        ],
      },
      {
        id: "quality",
        label: "Quality & site",
        heading: "Check the work, then choose where to do it",
        blurb: "Quality is checked at the end, at each stage, or by everyone. Location depends on whether the firm makes goods or serves customers.",
        cards: [
          {
            id: "qc",
            title: "Quality control",
            icon: "🔍",
            badge: "At the end",
            definition: "Inspect finished goods and reject faults.",
            points: ["Finds defects before the customer", "Waste has already been made", "Inspectors are a cost"],
            examTip: "Quality control finds faults. It does not stop them being made.",
          },
          {
            id: "qa",
            title: "Quality assurance",
            icon: "✅",
            badge: "At each stage",
            definition: "Checks during production so faults are prevented, not only found at the end.",
            points: ["Faults are caught before the product is finished", "Workers need to be trained to check their own work", "The choice is quality control or quality assurance"],
            examTip: "Recommend one method. Quality control finds faults at the end. Quality assurance tries to stop them being made.",
          },
          {
            id: "site",
            title: "Location",
            icon: "📍",
            badge: "Goods or services",
            definition: "Manufacturers weigh raw materials, labour, power, transport and rent. Services weigh customers.",
            points: ["Bulk-reducing industry sits near raw materials", "Shops and restaurants sit near customers", "Moving abroad can cut labour cost and raise transport and culture problems"],
            examTip: "List factors, then pick the one that matters most for this product.",
          },
        ],
      },
    ],
  },
  "5": {
    code: "5",
    badge: "Syllabus 5 · Finance",
    title: "Where money comes from, and what the accounts show",
    icon: "💹",
    tabs: [
      {
        id: "sources",
        label: "Sources",
        heading: "Internal cash the firm already has, or external cash it must ask for",
        blurb: "Match the source to the amount, how long it is needed, the interest, and whether owners keep control.",
        cards: [
          {
            id: "need",
            title: "The need",
            icon: "🎯",
            badge: "Short-term or long-term",
            definition: "Firms need finance to start, to grow, to replace non-current assets, to buy new technology, and for working capital.",
            points: ["Start-up capital and capital for expansion", "Replacing machinery, or investing in new technology", "Working capital pays day-to-day bills", "A short-term need and a long-term need use different sources"],
            examTip: "Name the purpose first. A cash gap is short-term. A new factory is long-term.",
          },
          {
            id: "internal",
            title: "Internal",
            icon: "🏦",
            badge: "No new lender",
            definition: "Money from inside the business.",
            points: ["Owners’ investment, retained profit, and selling unwanted assets", "Working capital can also be used, if current assets are turned into cash", "No new lender, but the amount is limited"],
            examTip: "Retained profit is only available if the firm has made a profit and kept it.",
          },
          {
            id: "external",
            title: "External",
            icon: "🤝",
            badge: "Someone else’s money",
            definition: "Finance from outside the firm.",
            points: ["Share capital, venture capital, crowdfunding and government grants", "Bank overdraft and bank loan", "Trade credit, leasing and hire purchase", "Choose using the amount, the time, the cost, the firm’s size and legal form, and loans it already has"],
            examTip: "Match the source to the purpose. A short-term cash gap suits an overdraft. A new machine suits a longer source.",
          },
        ],
      },
      {
        id: "cash",
        label: "Cash flow",
        heading: "Cash is not profit. A profitable firm can still run out of cash.",
        blurb: "Closing balance = opening balance + cash in − cash out. Working capital is current assets minus current liabilities.",
        panel: "cash",
        cards: [
          {
            id: "forecast",
            title: "Forecast",
            icon: "📅",
            badge: "Month by month",
            definition: "A plan of inflows and outflows so a shortage is seen before it arrives.",
            points: ["Net cash flow = inflows − outflows", "A negative closing balance means the firm cannot pay its bills", "The forecast is an estimate and can be wrong"],
            examTip: "Show the sum. Opening 2,000 + net cash flow −500 = closing 1,500.",
          },
          {
            id: "fix",
            title: "If cash is short",
            icon: "🛟",
            badge: "Remedies",
            definition: "Bring cash in sooner or push cash out later.",
            points: ["Arrange an overdraft", "Ask customers to pay more quickly", "Delay payments to suppliers", "Delay buying non-current assets"],
            examTip: "Each remedy has a cost. An overdraft charges interest. Delaying suppliers can damage that relationship.",
          },
        ],
      },
      {
        id: "accounts",
        label: "Accounts",
        heading: "Profit, the statement of financial position, then the ratios",
        blurb: "The statement of profit or loss covers a period of time. The statement of financial position is one date. Ratios compare them.",
        panel: "accounts",
        cards: [
          {
            id: "profit",
            title: "Profit or loss",
            icon: "📄",
            badge: "Gross profit, then profit",
            definition: "Revenue − cost of sales = gross profit. Gross profit − expenses = profit. Profit rewards risk, can be kept as finance, and shows success.",
            points: ["Gross profit margin = gross profit ÷ revenue × 100", "Profit margin = profit ÷ revenue × 100", "Users include owners, managers, employees, suppliers, government and lenders"],
            examTip: "A lower gross margin often means higher cost of sales or lower prices, not higher rent. Rent is an expense.",
          },
          {
            id: "sofp",
            title: "Financial position",
            icon: "🧱",
            badge: "What is owned and owed",
            definition: "Assets are what the firm owns. Liabilities are what it owes. Capital employed is the long-term finance.",
            points: ["Non-current assets last. Current assets are inventory, receivables and cash", "Current liabilities are due soon. Non-current liabilities are long-term loans", "Working capital = current assets − current liabilities"],
            examTip: "A building is a non-current asset. Inventory is a current asset. Do not swap them.",
          },
          {
            id: "ratios",
            title: "Ratios",
            icon: "📊",
            badge: "Profit and liquidity",
            definition: "Compare this year with last year, or with a rival. One number on its own says little.",
            points: ["Gross profit margin = gross profit ÷ revenue × 100", "Profit margin = profit ÷ revenue × 100", "ROCE = profit ÷ capital employed × 100", "Current ratio = current assets ÷ current liabilities. Acid test removes inventory first"],
            examTip: "Compare the ratio with last year or a rival, then say what a user, such as a bank or a manager, would decide. The accounts can be out of date.",
          },
        ],
      },
    ],
  },
  "6": {
    code: "6",
    badge: "Syllabus 6 · External influences",
    title: "The economy, ethics and the world outside the firm",
    icon: "🌍",
    tabs: [
      {
        id: "economy",
        label: "Economy",
        heading: "The business cycle, taxes, spending and interest rates",
        blurb: "Boom and recession change demand, costs and unemployment. The firm does not control them. It responds.",
        panel: "cycle",
        cards: [
          {
            id: "cycle",
            title: "The cycle",
            icon: "〰️",
            badge: "Growth, boom, recession, slump",
            definition: "The stages are growth, boom, recession and slump.",
            points: ["Growth: output and jobs rise", "Boom: demand is high, prices and wages often rise", "Recession: output falls. Slump: activity is at its lowest and unemployment is high"],
            examTip: "Name the stage, then one effect on this firm’s sales, costs or workers.",
          },
          {
            id: "policy",
            title: "Policy",
            icon: "🏛️",
            badge: "Tax, spending, interest",
            definition: "Government can change taxes, its own spending, and interest rates. Firms then respond.",
            points: ["A tax on profit leaves the firm less profit. A tax on income can cut customer spending", "More government spending can raise demand for some firms", "Higher interest rates raise the cost of loans and can cut spending", "A firm may change price, output or investment"],
            examTip: "Trace one chain: the policy changes, then say what happens to this firm’s costs or sales.",
          },
        ],
      },
      {
        id: "ethics",
        label: "Ethics",
        heading: "Costs the firm causes, and costs it chooses to avoid",
        blurb: "An external cost falls on people outside the firm. Acting ethically can raise cost and protect the brand.",
        cards: [
          {
            id: "externality",
            title: "Externalities",
            icon: "🌫️",
            badge: "Outside the price",
            definition: "An external cost, such as pollution, falls on people outside the firm. An external benefit, such as jobs created nearby, helps them.",
            points: ["Business activity can pollute or use up resources", "A firm may respond to protect its reputation or to raise sales", "Legal controls can change how, what and where a firm produces, and they can raise costs"],
            examTip: "Give the cost to the firm and the benefit. A one-sided “it is good to be green” answer stays in a low band.",
          },
          {
            id: "ethical",
            title: "Ethical choices",
            icon: "⚖️",
            badge: "Right versus cheap",
            definition: "Examples include child labour, fair wages, fair prices to suppliers, and suppliers who do not damage the environment.",
            points: ["Being ethical can raise costs", "It can also improve reputation and sales", "A pressure group can push the firm to change a decision"],
            examTip: "Use the case. If the brand is the firm’s main asset, reputation usually outweighs a small cost saving.",
          },
        ],
      },
      {
        id: "world",
        label: "World trade",
        heading: "Globalisation, barriers, and the exchange rate",
        blurb: "A stronger home currency makes imports cheaper and exports dearer. A weaker one does the opposite.",
        panel: "fx",
        cards: [
          {
            id: "global",
            title: "Globalisation",
            icon: "🌐",
            badge: "Wider market, wider rivals",
            definition: "Firms buy, sell and produce across more countries.",
            points: ["Causes include better transport, communication technology, free trade agreements and newly industrialised countries", "A host country may gain jobs, exports, choice and investment", "It may also face more competition, environmental damage, resource use, and profits sent home"],
            examTip: "For a host country, give one benefit and one cost of the multinational.",
          },
          {
            id: "trade",
            title: "Protection",
            icon: "🚧",
            badge: "Tariff and quota",
            definition: "An import tariff is a tax on imports. An import quota limits the quantity that can be imported.",
            points: ["A tariff makes imports dearer, so home firms may sell more", "A quota reduces the amount of the import available", "A firm that imports materials pays more if a tariff is added"],
            examTip: "Say whether this firm sells against imports or buys imports. The effect is not the same.",
          },
          {
            id: "fx",
            title: "Exchange rate",
            icon: "💱",
            badge: "Imports and exports",
            definition: "Appreciation means the currency buys more foreign currency. Depreciation means it buys less. No calculation is required.",
            points: ["An importer gains from a stronger home currency", "An exporter gains from a weaker home currency", "A firm that both imports materials and exports finished goods is pulled both ways"],
            examTip: "Start from what this firm buys and sells abroad, then apply the currency move.",
          },
        ],
      },
    ],
  },
};

function Panel({ kind }: { kind: NonNullable<VisualTab["panel"]> }) {
  if (kind === "maslow") {
    const levels = [
      ["1", "Physical", "pay enough to live"],
      ["2", "Security", "a contract, safe work"],
      ["3", "Social", "teams, belonging"],
      ["4", "Esteem", "praise, status, promotion"],
      ["5", "Self-actualisation", "achievement, challenge"],
    ];
    return (
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {levels.map(([step, name, hint]) => (
          <div key={name} className="rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3 text-center">
            <div className="text-[10px] font-mono font-bold text-[#0F2042] dark:text-[#38BDF8]">{step}</div>
            <div className="font-academic-serif font-bold text-sm text-[#0F2042] dark:text-white">{name}</div>
            <div className="text-[11px] text-[#57534E] dark:text-neutral-400 mt-1">{hint}</div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "org") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4">
          <div className="text-[11px] font-mono font-bold text-[#0F2042] dark:text-[#38BDF8] mb-3">TALL · narrow span</div>
          <div className="flex flex-col items-center gap-1.5 text-[11px] font-semibold text-[#0F2042] dark:text-white">
            {["Director", "Manager", "Supervisor", "Worker"].map((label) => (
              <div key={label} className="px-3 py-1.5 rounded-lg bg-[#0F2042] text-white dark:bg-[#38BDF8] dark:text-[#0F172A] w-28 text-center">{label}</div>
            ))}
          </div>
          <p className="text-[11px] text-[#57534E] dark:text-neutral-400 mt-3">Close control. Slow messages. Many levels.</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4">
          <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-300 mb-3">FLAT · wide span</div>
          <div className="flex flex-col items-center gap-2 text-[11px] font-semibold">
            <div className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white w-28 text-center">Director</div>
            <div className="flex gap-1.5">
              {["A", "B", "C", "D"].map((w) => (
                <div key={w} className="px-2 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">{w}</div>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-[#57534E] dark:text-neutral-400 mt-3">Faster decisions. The director supervises many people.</p>
        </div>
      </div>
    );
  }

  if (kind === "fourps") {
    const ps = [
      ["Product", "Brand image, packaging, life cycle"],
      ["Price", "Cost-plus, competitive, skim, penetrate, dynamic"],
      ["Place", "Direct, retailer, wholesaler, agent"],
      ["Promotion", "Advertising or sales promotion"],
    ];
    return (
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 text-center rounded-xl bg-[#0F2042] text-white px-4 py-3">
          <div className="font-academic-serif font-bold">One target customer</div>
          <div className="text-[11px] text-blue-100">All four Ps describe the same person</div>
        </div>
        {ps.map(([name, hint]) => (
          <div key={name} className="rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3">
            <div className="font-academic-serif font-bold text-[#0F2042] dark:text-white">{name}</div>
            <div className="text-[11px] text-[#57534E] dark:text-neutral-400">{hint}</div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "plc") {
    return (
      <div className="bg-white dark:bg-neutral-900 rounded-xl border border-slate-200 dark:border-neutral-800 p-4">
        <svg viewBox="0 0 640 220" className="w-full h-auto">
          <line x1="40" y1="180" x2="610" y2="180" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="40" y1="20" x2="40" y2="180" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M 50 170 C 120 168, 150 80, 250 60 C 340 44, 400 70, 470 120 C 530 165, 580 175, 600 178" fill="none" stroke="#0F2042" strokeWidth="3" />
          {[
            [90, "Introduction"],
            [230, "Growth"],
            [370, "Maturity"],
            [530, "Decline"],
          ].map(([x, label]) => (
            <text key={label as string} x={x as number} y="205" textAnchor="middle" className="fill-[#57534E] dark:fill-neutral-400" fontSize="12">{label as string}</text>
          ))}
          <text x="16" y="24" className="fill-[#57534E] dark:fill-neutral-400" fontSize="11">Sales</text>
        </svg>
      </div>
    );
  }

  if (kind === "breakeven") {
    return (
      <div className="bg-white dark:bg-neutral-900 rounded-xl border border-slate-200 dark:border-neutral-800 p-4">
        <svg viewBox="0 0 640 240" className="w-full h-auto">
          <line x1="50" y1="200" x2="610" y2="200" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="50" y1="20" x2="50" y2="200" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="50" y1="140" x2="600" y2="140" stroke="#D97706" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="50" y1="140" x2="600" y2="40" stroke="#0F2042" strokeWidth="2.5" />
          <line x1="50" y1="200" x2="600" y2="30" stroke="#059669" strokeWidth="2.5" />
          <circle cx="250" cy="118" r="5" fill="#B91C1C" />
          <text x="262" y="112" fontSize="12" className="fill-[#B91C1C]">Break-even</text>
          <text x="430" y="156" fontSize="12" className="fill-[#D97706]">Fixed cost</text>
          <text x="470" y="78" fontSize="12" className="fill-[#0F2042] dark:fill-sky-300">Total cost</text>
          <text x="500" y="48" fontSize="12" className="fill-[#059669]">Revenue</text>
          <text x="300" y="222" fontSize="12" className="fill-[#57534E] dark:fill-neutral-400">Output →</text>
          <text x="250" y="192" fontSize="11" className="fill-[#57534E] dark:fill-neutral-400">Margin of safety sits to the right of this point</text>
        </svg>
        <p className="text-[11px] font-mono text-[#0F2042] dark:text-[#38BDF8] mt-1">Break-even output = fixed costs ÷ (price − variable cost per unit)</p>
      </div>
    );
  }

  if (kind === "cash") {
    const steps = [
      ["Opening", "Cash at the start of the month"],
      ["+ Inflows", "Sales receipts, loans, owner’s capital"],
      ["− Outflows", "Materials, wages, rent, tax, new assets"],
      ["= Closing", "Opening + net cash flow"],
    ];
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {steps.map(([name, hint]) => (
          <div key={name} className="rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3">
            <div className="font-mono font-bold text-sm text-[#0F2042] dark:text-[#38BDF8]">{name}</div>
            <div className="text-[11px] text-[#57534E] dark:text-neutral-400 mt-1">{hint}</div>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "accounts") {
    const rows = [
      ["Revenue", "sales"],
      ["− Cost of sales", "materials used in the goods sold"],
      ["= Gross profit", "revenue − cost of sales"],
      ["− Expenses", "rent, wages, marketing"],
      ["= Profit", "gross profit − expenses"],
    ];
    return (
      <div className="space-y-1.5">
        {rows.map(([name, hint]) => (
          <div key={name} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-3 py-2">
            <span className="font-mono text-xs font-bold text-[#0F2042] dark:text-white">{name}</span>
            <span className="text-[11px] text-[#57534E] dark:text-neutral-400 text-right">{hint}</span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === "cycle") {
    const stages = [
      ["Growth", "Output and jobs rise"],
      ["Boom", "Demand is high"],
      ["Recession", "Output starts to fall"],
      ["Slump", "Activity is at its lowest"],
    ];
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {stages.map(([name, hint], i) => (
          <div key={name} className="rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-3">
            <div className="text-[10px] font-mono text-[#78716C]">{i + 1}</div>
            <div className="font-academic-serif font-bold text-[#0F2042] dark:text-white">{name}</div>
            <div className="text-[11px] text-[#57534E] dark:text-neutral-400">{hint}</div>
          </div>
        ))}
      </div>
    );
  }

  const sides = [
    ["Appreciation", "Imports cheaper", "Exports dearer", "Helps a firm that buys from abroad"],
    ["Depreciation", "Imports dearer", "Exports cheaper", "Helps a firm that sells abroad"],
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {sides.map(([title, a, b, who]) => (
        <div key={title} className="rounded-xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4">
          <div className="font-academic-serif font-bold text-[#0F2042] dark:text-white">{title}</div>
          <div className="text-sm text-[#1C1917] dark:text-neutral-200 mt-1">{a}</div>
          <div className="text-sm text-[#1C1917] dark:text-neutral-200">{b}</div>
          <div className="text-[11px] text-[#57534E] dark:text-neutral-400 mt-2">{who}</div>
        </div>
      ))}
    </div>
  );
}

interface SectionConceptDiagramProps {
  sectionCode: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export function SectionConceptDiagram({ sectionCode, isOpen, onClose }: SectionConceptDiagramProps) {
  const section = SECTIONS[sectionCode];
  const [tabId, setTabId] = useState(section?.tabs[0]?.id ?? "");
  const [cardId, setCardId] = useState(section?.tabs[0]?.cards?.[0]?.id ?? "");

  if (isOpen !== undefined && !isOpen) return null;
  if (!section) return null;

  const activeTab = section.tabs.find((tab) => tab.id === tabId) ?? section.tabs[0];
  const activeCard = activeTab.cards?.find((card) => card.id === cardId) ?? activeTab.cards?.[0];

  const selectTab = (id: string) => {
    const next = section.tabs.find((tab) => tab.id === id) ?? section.tabs[0];
    setTabId(next.id);
    setCardId(next.cards?.[0]?.id ?? "");
  };

  const body = (
    <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-xl overflow-hidden">
      <div className="bg-[#0F2042] dark:bg-black text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-blue-900/50">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white/10 border border-white/15 text-2xl">{section.icon}</div>
          <div>
            <span className="px-2 py-0.5 rounded bg-amber-400 text-[#0F172A] text-[10px] font-mono font-bold uppercase tracking-wider">
              {section.badge}
            </span>
            <h2 className="font-academic-serif text-xl sm:text-2xl font-bold text-white mt-1">{section.title}</h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex flex-wrap items-center p-1 rounded-lg bg-white/10 text-xs font-medium">
            {section.tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                  activeTab.id === tab.id ? "bg-white text-[#0F2042] font-bold shadow-xs" : "text-blue-100 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {onClose && (
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer" title="Close">
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6 max-h-[80vh] overflow-y-auto space-y-5">
        <div>
          <h3 className="font-academic-serif text-xl font-bold text-[#0F2042] dark:text-white">{activeTab.heading}</h3>
          <p className="text-xs text-[#57534E] dark:text-neutral-400 mt-1 max-w-3xl leading-relaxed">{activeTab.blurb}</p>
        </div>

        {activeTab.panel && <Panel kind={activeTab.panel} />}

        {activeTab.cards && activeCard && (
          <>
            <div className={`grid gap-3 ${activeTab.cards.length > 3 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-1 sm:grid-cols-3"}`}>
              {activeTab.cards.map((card) => {
                const selected = card.id === activeCard.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setCardId(card.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                      selected
                        ? "border-[#0F2042] dark:border-[#38BDF8] bg-slate-50 dark:bg-neutral-800 ring-2 ring-[#0F2042]/20 dark:ring-[#38BDF8]/40"
                        : "border-slate-200 dark:border-neutral-800 bg-[#FAF9F6] dark:bg-black hover:border-slate-400"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xl">{card.icon}</span>
                      <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700 text-[#0F2042] dark:text-[#38BDF8]">
                        {card.badge}
                      </span>
                    </div>
                    <div className="font-academic-serif font-bold text-[#0F2042] dark:text-white">{card.title}</div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 space-y-3">
                <div className="p-4 rounded-xl bg-white dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-500 block mb-1">In one line</span>
                  <p className="font-academic-serif text-sm text-[#1C1917] dark:text-neutral-100 leading-relaxed">{activeCard.definition}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeCard.points.map((point) => (
                    <div key={point} className="flex items-start gap-2 p-2.5 rounded-lg bg-white dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 text-xs text-[#44403C] dark:text-neutral-300">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs">
                <div className="font-bold text-amber-900 dark:text-amber-200 mb-1">How to use this in an answer</div>
                <p className="text-amber-900/90 dark:text-amber-300 leading-relaxed">{activeCard.examTip}</p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl my-auto">{body}</div>
    </div>
  );
}

export const SECTION_VISUAL_LABELS: Record<string, string> = {
  "2": "People picture",
  "3": "Marketing picture",
  "4": "Operations picture",
  "5": "Finance picture",
  "6": "External picture",
};
