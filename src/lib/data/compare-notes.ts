export interface CompareNote {
  id: string;
  section: "1" | "2" | "3" | "4" | "5" | "6";
  topic: string;
  name: string;
  purpose: string[];
  advantages: string[];
  disadvantages: string[];
}

function n(
  section: CompareNote["section"],
  topic: string,
  name: string,
  purpose: string[],
  advantages: string[],
  disadvantages: string[],
): CompareNote {
  const id = `${topic}-${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return { id, section, topic, name, purpose, advantages, disadvantages };
}

export const COMPARE_SECTION_LABELS: Record<CompareNote["section"], string> = {
  "1": "Understanding business activity",
  "2": "People in business",
  "3": "Marketing",
  "4": "Operations management",
  "5": "Financial information and decisions",
  "6": "External influences on business activity",
};

export const COMPARE_NOTES: CompareNote[] = [
  // ——— 1.1 ———
  n(
    "1",
    "1.1",
    "Specialisation and division of labour",
    [
      "Split work so each person or machine repeats a **narrow task**.",
      "Raise **output** and make better use of **skills** and equipment.",
    ],
    [
      "Workers become **faster** and more accurate, so **productivity** rises.",
      "Less time is lost moving between tasks, and **training** can be shorter.",
      "Specialist machinery can be used, which can lower **unit cost**.",
    ],
    [
      "Work can become **boring**, so motivation and quality may fall.",
      "Absence of one specialist can **stop the whole process**.",
      "Workers may find it harder to move jobs if their skill is **too narrow**.",
    ],
  ),
  n(
    "1",
    "1.1",
    "Adding value",
    [
      "Increase the gap between the **price** charged and the **cost of bought-in materials**.",
      "Create a product customers will pay more for, so the business can earn **profit**.",
    ],
    [
      "A higher selling price can raise **profit** on each unit.",
      "Branding, design, quality, or convenience can build **customer loyalty**.",
      "The business is less forced to compete only by cutting **price**.",
    ],
    [
      "Extra features, packaging, or service **cost money** to provide.",
      "Customers may refuse to pay the higher price if rivals offer similar **value**.",
      "Value added is not the same as **profit**, because other costs still have to be paid.",
    ],
  ),

  // ——— 1.2 ———
  n(
    "1",
    "1.2",
    "Private sector business",
    [
      "Owned by **private individuals**, not the government.",
      "Usually aims to earn **profit** by selling goods or services.",
    ],
    [
      "Owners keep the **profit** and can make decisions quickly.",
      "Competition can push firms to cut **waste** and improve products.",
      "Owners have a direct reason to control **costs**.",
    ],
    [
      "Services that are **unprofitable** may not be provided.",
      "Owners may ignore **social costs** such as pollution.",
      "A failed private firm can leave workers and customers without support.",
    ],
  ),
  n(
    "1",
    "1.2",
    "Public sector organisation",
    [
      "Owned or controlled by **government**.",
      "Often supplies services the community needs, such as health, education, or transport.",
    ],
    [
      "Can provide **essential services** even when they do not make a profit.",
      "Government can set prices or standards to protect **consumers**.",
      "Large public projects can create **jobs** and infrastructure.",
    ],
    [
      "May be **less efficient** if there is little competition.",
      "Decisions can be slow and influenced by **politics**.",
      "Losses are often paid by **taxpayers**.",
    ],
  ),

  // ——— 1.3 ———
  n(
    "1",
    "1.3",
    "Business plan",
    [
      "Set out **objectives**, the market, costs, and how the business will be financed.",
      "Show lenders and investors that the idea has been thought through.",
    ],
    [
      "Helps the owner spot **risks** before money is spent.",
      "Banks are more willing to lend if forecasts and a **cash-flow** plan are clear.",
      "Gives **targets** that later results can be checked against.",
    ],
    [
      "Takes **time** and may need paid advice to prepare well.",
      "Forecasts of sales and costs can turn out **wrong**.",
      "A plan that is never updated stops being useful once trading starts.",
    ],
  ),
  n(
    "1",
    "1.3",
    "Internal growth",
    [
      "Expand using the business’s **own resources**, such as opening new outlets or launching new products.",
      "Grow while the **existing owners** keep control.",
    ],
    [
      "Owners do not have to share control with another firm.",
      "Growth can be **steady**, so managers and workers can adapt.",
      "The business keeps its own **culture** and way of working.",
    ],
    [
      "Growth is often **slower** than buying another business.",
      "It depends on having enough **profit** or finance.",
      "The firm may miss a chance if a rival expands faster.",
    ],
  ),
  n(
    "1",
    "1.3",
    "External growth by merger or takeover",
    [
      "Join with, or buy, **another business** to become larger quickly.",
      "A **merger** is an agreed join. A **takeover** is when one firm buys control of another.",
    ],
    [
      "Market share, assets, and customers can increase **immediately**.",
      "The combined firm may gain **economies of scale**.",
      "Buying a firm in another market spreads **risk**.",
    ],
    [
      "The purchase price can be very **high** and may need borrowed money.",
      "Managers and systems may **clash**, so the join fails to raise profit.",
      "Workers may be made **redundant** where jobs overlap.",
    ],
  ),
  n(
    "1",
    "1.3",
    "Horizontal integration",
    [
      "Join with a business at the **same stage** of production in the same industry.",
      "Example: one bakery chain buys another bakery chain.",
    ],
    [
      "The firm gains a larger **market share** and more power over suppliers.",
      "Duplicate depots, managers, or advertising can be cut.",
      "Knowledge of the industry is already there, so the join is easier to run.",
    ],
    [
      "Competition authorities may block the deal if it reduces **choice**.",
      "The two firms may have different **cultures**.",
      "The business is still exposed to a **downturn in one industry**.",
    ],
  ),
  n(
    "1",
    "1.3",
    "Forward vertical integration",
    [
      "Take over a business **closer to the customer**, such as a manufacturer buying a retailer.",
      "Control how the product is **sold**.",
    ],
    [
      "The firm can secure **outlets** and display its own products.",
      "It learns more about **customer** demand.",
      "Profit that used to go to the retailer can be kept.",
    ],
    [
      "Retailing may be a **different skill** from making the product.",
      "Other retailers may stop stocking the product if they now see the firm as a **rival**.",
      "Buying shops ties up a large amount of **capital**.",
    ],
  ),
  n(
    "1",
    "1.3",
    "Backward vertical integration",
    [
      "Take over a **supplier**, closer to the raw materials.",
      "Control the **cost**, quality, and supply of inputs.",
    ],
    [
      "Supply is more **reliable** and harder for rivals to block.",
      "The supplier’s profit can be absorbed, which may cut **unit cost**.",
      "Quality of materials can be controlled directly.",
    ],
    [
      "The supplier’s industry may need **different expertise**.",
      "The firm may be forced to use its own supplier even if an outside one is **cheaper**.",
      "A large payment is needed to buy the supplier.",
    ],
  ),
  n(
    "1",
    "1.3",
    "Conglomerate integration",
    [
      "Join with a business in a **different industry**.",
      "Spread risk across **unrelated markets**.",
    ],
    [
      "A fall in one market can be offset by sales in **another**.",
      "Ideas and spare cash can be moved to the activity with the best **return**.",
      "The firm may find new uses for its **brand** or distribution.",
    ],
    [
      "Managers may not understand the **new industry**.",
      "There may be few shared **economies of scale**.",
      "The business can lose focus on its **original** product.",
    ],
  ),
  n(
    "1",
    "1.3",
    "Remaining a small business",
    [
      "Stay small so the owner can keep close **control** and personal contact with customers.",
      "Suit a **niche** market that does not need mass production.",
    ],
    [
      "Decisions are **fast** and the owner knows staff and customers.",
      "Overheads stay lower and the firm can offer a **personal service**.",
      "The owner may prefer independence to the stress of managing a large firm.",
    ],
    [
      "Unit costs may stay **high** because economies of scale are missed.",
      "It is harder to raise large amounts of **finance**.",
      "A larger rival may undercut on **price** or outspend on advertising.",
    ],
  ),

  // ——— 1.4 ———
  n(
    "1",
    "1.4",
    "Sole trader",
    [
      "One person **owns and controls** the business.",
      "A simple way to start trading with few legal steps.",
    ],
    [
      "The owner keeps all the **profit** and makes decisions alone.",
      "Accounts can stay **private**, apart from tax records.",
      "It is easy and cheap to **set up** and to close.",
    ],
    [
      "The owner has **unlimited liability**, so personal assets are at risk.",
      "Raising finance is hard because there is only **one owner**.",
      "Holidays and illness stop the business, and there is nobody to share the **workload**.",
    ],
  ),
  n(
    "1",
    "1.4",
    "Partnership",
    [
      "Two or more people own the business together and usually sign a **deed of partnership**.",
      "Share **capital**, work, and profit.",
    ],
    [
      "More owners bring extra **capital** and a wider range of **skills**.",
      "Losses and workload are **shared**.",
      "Accounts normally stay **private**.",
    ],
    [
      "Partners usually have **unlimited liability**.",
      "Disagreements slow decisions, and one partner’s mistakes bind the **others**.",
      "Profit is **shared**, and the partnership may end if a partner leaves or dies.",
    ],
  ),
  n(
    "1",
    "1.4",
    "Private limited company",
    [
      "A separate legal business owned by **shareholders**, with shares sold privately.",
      "Give owners **limited liability** while keeping control among invited investors.",
    ],
    [
      "Shareholders can lose only the money they **invested**.",
      "Selling shares raises more **capital** than a sole trader usually can.",
      "The company continues even if an owner **dies**, and accounts need not be as public as a plc.",
    ],
    [
      "Setting up costs more and needs legal documents such as a **memorandum** and **articles**.",
      "Shares cannot be sold freely on a **stock exchange**, so some investors are put off.",
      "Profit is shared as **dividends**, and accounts must still be filed.",
    ],
  ),
  n(
    "1",
    "1.4",
    "Public limited company",
    [
      "Sell **shares to the public**, often through a stock exchange.",
      "Raise very large amounts of **capital**.",
    ],
    [
      "Access to shareholder funds can finance **major expansion**.",
      "Limited liability encourages people to **invest**.",
      "A public listing can raise the firm’s **status** with banks and customers.",
    ],
    [
      "Setting up and issuing shares is **expensive**.",
      "Accounts and much of the business are **public**, and original owners can lose **control**.",
      "Directors may focus on short-term **share price** rather than long-term plans.",
    ],
  ),
  n(
    "1",
    "1.4",
    "Buying a franchise",
    [
      "Trade using an existing firm’s **brand**, products, and methods in return for fees.",
      "Start a business with a **proven** idea.",
    ],
    [
      "The brand is already **known**, so sales may start faster.",
      "The franchisor often provides **training**, supplies, and advertising.",
      "Banks may lend more readily because the failure rate can be **lower**.",
    ],
    [
      "An initial fee and ongoing **royalties** or a share of sales must be paid.",
      "The franchisee has **less freedom** over products, prices, and layout.",
      "A bad decision by the franchisor, or a weak outlet nearby, can damage **sales**.",
    ],
  ),
  n(
    "1",
    "1.4",
    "Selling franchises",
    [
      "Expand the brand by letting other people operate outlets.",
      "Grow without the franchisor paying for every new **shop**.",
    ],
    [
      "Expansion is **faster** and much of the outlet cost is paid by franchisees.",
      "Fees and a share of revenue give a steady **income**.",
      "Franchisees work hard because they own their **profit**.",
    ],
    [
      "A poor franchisee can harm the **brand**.",
      "The franchisor keeps less of each outlet’s **profit** than if it owned the shop.",
      "Controlling quality across many outlets takes **management time**.",
    ],
  ),
  n(
    "1",
    "1.4",
    "Joint venture",
    [
      "Two or more firms set up a **shared project** while remaining separate businesses.",
      "Share the **cost**, risk, and knowledge of a new activity.",
    ],
    [
      "Each firm brings **capital** or expertise it lacks alone.",
      "Risk and losses are **shared**.",
      "It can be an easier way into a **foreign market** where a local partner is useful.",
    ],
    [
      "Profit is **shared**.",
      "Partners may disagree on decisions or on how much each should **invest**.",
      "Methods, secrets, or customers may leak to the **partner**.",
    ],
  ),
  n(
    "1",
    "1.4",
    "Limited liability",
    [
      "Protect owners so they can lose only the amount they **invested** in the company.",
      "Separate the business’s debts from the owners’ **personal assets**.",
    ],
    [
      "People are more willing to **invest** or start a company.",
      "Personal houses and savings are safer if the company **fails**.",
      "The business can raise larger amounts of **share capital**.",
    ],
    [
      "Lenders may still demand a **personal guarantee** from directors.",
      "Company law, filings, and audits cost **time and money**.",
      "Limited liability does not protect the owners from losses of the money already **put in**.",
    ],
  ),
  n(
    "1",
    "1.4",
    "Unlimited liability",
    [
      "Make the owner personally responsible for all **business debts**.",
      "Applies to most **sole traders** and **partnerships**.",
    ],
    [
      "The business is simpler and cheaper to **run**, with fewer formal rules.",
      "Suppliers and banks may trust an owner whose **personal assets** stand behind the debt.",
      "The owner keeps full **control** and privacy.",
    ],
    [
      "Personal possessions can be sold to pay **business debts**.",
      "The risk discourages people from investing large sums.",
      "One partner’s debts can put the **other partners** at risk.",
    ],
  ),

  // ——— 1.5 ———
  n(
    "1",
    "1.5",
    "Survival as an objective",
    [
      "Keep the business **trading**, especially when it is new or during a recession.",
      "Cover **cash outflows** so bills and wages can be paid.",
    ],
    [
      "Focuses managers on **cash** and costs when profit is not yet possible.",
      "Avoids collapse, which would wipe out the owners’ **investment**.",
      "Gives the firm time to build **customers**.",
    ],
    [
      "Prices may be set too low, so **profit** is missed.",
      "Little money is left for **new products** or training.",
      "If survival lasts too long, owners and lenders may withdraw support.",
    ],
  ),
  n(
    "1",
    "1.5",
    "Profit as an objective",
    [
      "Earn a surplus of **revenue over costs** to reward owners and finance the future.",
      "A return is needed to pay **dividends** or to reinvest.",
    ],
    [
      "Profit can be kept as **retained profit**, a cheap source of finance.",
      "Owners and investors stay willing to put in **capital**.",
      "Profit can pay for better products, staff, and equipment.",
    ],
    [
      "Chasing short-term profit can damage **quality** or staff morale.",
      "High prices may drive **customers** to rivals.",
      "Profit does not guarantee **cash** in the bank.",
    ],
  ),
  n(
    "1",
    "1.5",
    "Growth as an objective",
    [
      "Increase **sales**, output, outlets, or the size of the workforce.",
      "Gain **economies of scale** and a stronger market position.",
    ],
    [
      "Larger output can lower **average cost**.",
      "A bigger firm may have more power over **suppliers** and be harder for rivals to beat.",
      "Growth creates **promotion** chances for staff.",
    ],
    [
      "Fast growth can cause **cash-flow** problems.",
      "Control and communication get harder, leading to **diseconomies of scale**.",
      "Managers may grow the firm for status even when **profit** falls.",
    ],
  ),
  n(
    "1",
    "1.5",
    "Market share as an objective",
    [
      "Raise the business’s **percentage of total market sales**.",
      "Become the **market leader** or defend that position.",
    ],
    [
      "A larger share can mean more **influence** over price.",
      "The brand becomes better **known**.",
      "Higher sales can spread fixed costs and raise **profit**.",
    ],
    [
      "Share is often gained by lower prices or heavy **advertising**, which cuts profit at first.",
      "The figure is useless if the whole **market** is shrinking.",
      "Measuring rivals’ sales accurately is **difficult**.",
    ],
  ),
  n(
    "1",
    "1.5",
    "Social and ethical objectives",
    [
      "Run the business so it also benefits **workers, customers, and the community**.",
      "Reduce harm such as **pollution**, unsafe goods, or unfair pay.",
    ],
    [
      "A responsible image can increase **customer loyalty** and sales.",
      "It can attract workers and investors who care about **ethics**.",
      "Fewer legal fines and less pressure from **pressure groups**.",
    ],
    [
      "Cleaner methods, fair wages, or charity support raise **costs**.",
      "Prices may have to rise, and some customers will not pay extra.",
      "Owners seeking maximum **profit** may resist the spending.",
    ],
  ),
  n(
    "1",
    "1.5",
    "Balancing stakeholder objectives",
    [
      "Recognise that owners, workers, customers, suppliers, lenders, government, and the local community want **different things**.",
      "Reduce **conflict** so the business can keep operating.",
    ],
    [
      "Fair pay and safe work can raise **motivation** and lower labour turnover.",
      "Reliable dealing with suppliers protects **deliveries**.",
      "Satisfied customers **return** and recommend the firm.",
    ],
    [
      "Paying higher wages or lower prices reduces **profit** for owners.",
      "A decision cannot please every group at the **same time**.",
      "Powerful stakeholders, such as a large lender, may force a choice the others dislike.",
    ],
  ),

  // ——— 2.1 ———
  n(
    "2",
    "2.1",
    "Time-rate wages",
    [
      "Pay workers for the **hours** they work, often as an hourly wage.",
      "Reward attendance and time spent, not the number of units made.",
    ],
    [
      "Pay is easy to **calculate** and workers know what they will earn.",
      "Staff are not pushed to rush, so **quality** can be protected.",
      "It suits work where output is hard to **measure**, such as serving customers.",
    ],
    [
      "There is little reward for working **faster** or better.",
      "The wage is paid even when output is **low**.",
      "Supervisors must still check that time is used productively.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Piece rate",
    [
      "Pay a fixed amount for each **unit** produced.",
      "Link pay directly to **output**.",
    ],
    [
      "Faster workers earn **more**, so output often rises.",
      "Labour cost per unit is easier to **predict**.",
      "Less supervision may be needed to keep people working.",
    ],
    [
      "Quality can fall as workers **rush**.",
      "Pay is uncertain if machinery breaks or materials run out.",
      "It is hard to use where output cannot be counted, and it may ignore **safety**.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Salary",
    [
      "Pay a **fixed annual** amount, usually monthly, often to office and professional staff.",
      "Give income security that does not change week by week with output.",
    ],
    [
      "Employees can plan their **spending**, and the firm can budget the wage bill.",
      "It fits jobs judged on **responsibility**, not on units made.",
      "Staff may accept extra duties without renegotiating an hourly rate.",
    ],
    [
      "Extra effort is not rewarded unless a **bonus** is added.",
      "The full salary is a **fixed cost** even in a quiet month.",
      "Staff may feel pay is unfair if workloads differ but salaries do not.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Commission",
    [
      "Pay staff a **percentage of the sales** they achieve, often on top of a basic wage.",
      "Encourage selling.",
    ],
    [
      "Sales staff have a direct reason to increase **revenue**.",
      "The firm pays more only when **sales** are made.",
      "High performers can earn well, which helps **recruit** strong sellers.",
    ],
    [
      "Staff may pressure customers or ignore **after-sales** service.",
      "Income swings, so workers may feel insecure in a **quiet** period.",
      "Teamwork suffers if people compete for the same **customers**.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Bonus",
    [
      "Pay an extra sum when a **target** is met, such as output, profit, or punctuality.",
      "Reward performance above the normal wage.",
    ],
    [
      "Targets give staff a clear **goal**.",
      "The extra pay is only due if the result is **achieved**.",
      "It can be aimed at quality, safety, or attendance, not only speed.",
    ],
    [
      "Unrealistic targets **demotivate**.",
      "Staff may ignore anything that is **not measured**.",
      "Arguments arise if people think the bonus was **unfair**.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Profit sharing",
    [
      "Give employees a **share of profit**, in cash or shares.",
      "Connect workers’ rewards to the **whole business** result.",
    ],
    [
      "Staff may cut waste and support decisions that raise **profit**.",
      "It can build loyalty and reduce **labour turnover**.",
      "The payment falls when profit falls, so it is less rigid than a permanent wage rise.",
    ],
    [
      "An individual worker has little effect on total **profit**.",
      "Profit can fall for reasons outside the workers’ control, such as a **recession**.",
      "Owners keep less profit, and the scheme costs money to **administer**.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Fringe benefits",
    [
      "Offer rewards other than money, such as a **company car**, health care, discounts, or free meals.",
      "Make the job more attractive.",
    ],
    [
      "They help **recruit** and keep staff when cash wages are similar to rivals.",
      "Some benefits are valued highly but cost the firm less than the same amount in **wages**.",
      "Discounts can also promote the firm’s **own products**.",
    ],
    [
      "Benefits still **cost** the business.",
      "Workers who cannot use a benefit, such as a car, may see pay as **unfair**.",
      "Tax rules can make some benefits less valuable than they appear.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Job rotation",
    [
      "Move workers between **tasks of a similar level**.",
      "Reduce boredom and teach more than one job.",
    ],
    [
      "Work is more **varied**, which can lift motivation.",
      "Absence is easier to cover because staff are **multi-skilled**.",
      "Workers understand more of the **whole process**.",
    ],
    [
      "Training costs rise because several jobs must be **learned**.",
      "Output may fall while someone is still **learning** a new task.",
      "The work may still feel basic if none of the jobs is more **responsible**.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Job enlargement",
    [
      "Add more tasks at the **same level** of difficulty.",
      "Make the job wider rather than harder.",
    ],
    [
      "Variety can reduce **boredom**.",
      "The worker sees more of how their tasks **fit together**.",
      "It needs less restructuring than full **enrichment**.",
    ],
    [
      "Staff may feel they are doing **more work** for the same pay.",
      "The extra tasks can be just as **repetitive**.",
      "Errors rise if the job becomes too **wide**.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Job enrichment",
    [
      "Add **responsibility**, decision making, or more difficult tasks.",
      "Let workers use more of their **ability**.",
    ],
    [
      "Greater responsibility can satisfy needs for **achievement** and recognition.",
      "Less checking may be needed if skilled staff control their **own quality**.",
      "It prepares people for **promotion**.",
    ],
    [
      "Not everyone wants extra **responsibility**.",
      "Training and higher pay may be needed.",
      "Managers must be willing to **give up** some control.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Teamworking",
    [
      "Organise staff into groups who plan and complete a **whole piece of work** together.",
      "Use group responsibility instead of only individual tasks.",
    ],
    [
      "Members can share **ideas** and cover each other’s weaknesses.",
      "Social needs are met, which can raise **motivation**.",
      "A team can often solve production problems faster than isolated workers.",
    ],
    [
      "Some people do less and rely on **others**.",
      "Disagreements inside the team slow **output**.",
      "Teams need time for meetings, and pay systems based only on individual output fit poorly.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Taylor’s scientific management",
    [
      "Treat pay as the main motivator and find the **one best way** to do each task.",
      "Raise output by specialisation, targets, and **piece-rate** pay.",
    ],
    [
      "Clear methods and targets can increase **productivity**.",
      "Output is easier to **measure** and supervise.",
      "It can work for simple, repetitive **factory** tasks.",
    ],
    [
      "It ignores social and esteem needs, so work feels **mechanical**.",
      "Workers may resist being watched and told there is only **one** method.",
      "Quality and ideas from staff are easy to **overlook**.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Maslow’s hierarchy of needs",
    [
      "Explain motivation as a climb from **physical** needs up to safety, social, esteem, and self-actualisation.",
      "Help managers choose rewards that match the need a worker is trying to meet.",
    ],
    [
      "It reminds managers that **money** is not the only motivator.",
      "Different rewards can be matched to different **workers**.",
      "It supports training, teamwork, and promotion as well as pay.",
    ],
    [
      "People do not always move up the levels in a **fixed order**.",
      "Needs are hard to **measure**, so the theory is difficult to apply exactly.",
      "A pay rise will not motivate someone whose real need is **recognition** or a different job.",
    ],
  ),
  n(
    "2",
    "2.1",
    "Herzberg’s two-factor theory",
    [
      "Separate **hygiene** factors, which prevent dissatisfaction, from **motivators**, which create satisfaction.",
      "Hygiene includes pay, conditions, and supervision. Motivators include achievement, recognition, and the work itself.",
    ],
    [
      "It shows that fixing pay or conditions alone may only stop **complaints**.",
      "Enrichment, recognition, and achievement can raise real **motivation**.",
      "Managers look at job design, not only at **wages**.",
    ],
    [
      "Some workers are motivated mainly by **pay**, so the split does not fit everyone.",
      "What counts as hygiene or a motivator varies between **people**.",
      "Redesigning jobs takes **time** and willing managers.",
    ],
  ),

  // ——— 2.2 ———
  n(
    "2",
    "2.2",
    "Tall organisational structure",
    [
      "Use many **levels** of management and a long chain of command.",
      "Keep each manager’s **span of control** fairly narrow.",
    ],
    [
      "Managers supervise fewer people, so control can be **closer**.",
      "There are more **promotion** steps.",
      "Roles and authority are clearly **defined**.",
    ],
    [
      "Messages pass through many levels and become **slow** or distorted.",
      "More managers mean higher **wage costs**.",
      "Junior staff may have little chance to make **decisions**.",
    ],
  ),
  n(
    "2",
    "2.2",
    "Flat organisational structure",
    [
      "Use few levels between the top and the shop floor.",
      "Give managers a **wider span of control**.",
    ],
    [
      "Communication is **faster** because the chain of command is short.",
      "Fewer managers reduces **overhead** cost.",
      "Staff often have more **responsibility**.",
    ],
    [
      "A manager may have too many people to **supervise** well.",
      "There are fewer **promotion** posts.",
      "Control can weaken if subordinates are inexperienced.",
    ],
  ),
  n(
    "2",
    "2.2",
    "Delegation",
    [
      "Pass **authority** for a task to a subordinate while the manager keeps overall responsibility.",
      "Free managers for more important decisions and develop junior staff.",
    ],
    [
      "Managers have time for **planning** and bigger decisions.",
      "Workers gain **skills** and may feel trusted.",
      "Decisions can be made by people **closer to the work**.",
    ],
    [
      "The manager is still **accountable** if the task is done badly.",
      "Some managers fear losing **control** or status.",
      "Staff need **training**, and poor delegation causes mistakes.",
    ],
  ),
  n(
    "2",
    "2.2",
    "Delayering",
    [
      "Remove one or more **levels of management**.",
      "Make the structure flatter and cut management cost.",
    ],
    [
      "Wage costs fall and communication can be **quicker**.",
      "Remaining staff may receive more **authority**.",
      "The business can respond faster to **customers**.",
    ],
    [
      "Made-redundant managers may leave with useful **experience**.",
      "Spans of control become **too wide**.",
      "Workload and fear of further job cuts can lower **morale**.",
    ],
  ),
  n(
    "2",
    "2.2",
    "Centralised decisions",
    [
      "Keep important decisions at **head office** or with senior managers.",
      "Apply one policy across the whole business.",
    ],
    [
      "Policies, quality, and prices stay **consistent**.",
      "Senior managers see the **whole business**, not one branch.",
      "Bulk buying and shared services are easier to organise.",
    ],
    [
      "Local managers cannot react quickly to **local** customers.",
      "Head office may be **out of touch**.",
      "Branch staff feel less trusted, which can reduce **motivation**.",
    ],
  ),
  n(
    "2",
    "2.2",
    "Decentralised decisions",
    [
      "Give branch or department managers authority to decide **locally**.",
      "Speed up decisions that depend on local knowledge.",
    ],
    [
      "Local needs and **competition** can be met faster.",
      "Junior managers develop **decision-making** skills.",
      "Senior managers are freed from routine branch issues.",
    ],
    [
      "Branches may offer different prices or quality, which confuses the **brand**.",
      "Some local decisions may hurt the **whole** business.",
      "Duplicated managers and services can raise **costs**.",
    ],
  ),
  n(
    "2",
    "2.2",
    "Autocratic leadership",
    [
      "The leader makes decisions **alone** and expects them to be carried out.",
      "Use clear orders when speed or strict control matters.",
    ],
    [
      "Decisions are **fast**, which helps in a crisis.",
      "Workers know exactly **what** to do.",
      "It can keep control of unskilled or new staff.",
    ],
    [
      "Staff are not asked for **ideas**, so motivation may fall.",
      "The leader carries all the **workload** of deciding.",
      "If the leader is away or wrong, there is no one used to deciding.",
    ],
  ),
  n(
    "2",
    "2.2",
    "Democratic leadership",
    [
      "Involve workers in **discussion** before a decision.",
      "Use two-way communication and shared ideas.",
    ],
    [
      "Staff feel valued, so **motivation** often rises.",
      "Decisions can be better because more **information** is heard.",
      "Workers are more willing to accept a change they helped **shape**.",
    ],
    [
      "Consultation makes decisions **slower**.",
      "It is unsuitable when an instant order is needed.",
      "Some workers prefer simply to be **told** what to do.",
    ],
  ),
  n(
    "2",
    "2.2",
    "Laissez-faire leadership",
    [
      "Give staff wide **freedom** to decide how to do the work.",
      "Suit skilled, trusted specialists who need little direction.",
    ],
    [
      "Creative staff can use their **own ideas**.",
      "Highly skilled workers often feel **trusted**.",
      "Managers spend less time on day-to-day instructions.",
    ],
    [
      "Lack of direction can cause **inconsistent** work.",
      "Some staff lose focus if nobody sets **deadlines**.",
      "Responsibility for mistakes is unclear.",
    ],
  ),
  n(
    "2",
    "2.2",
    "Trade union membership",
    [
      "Give workers a group that bargains on **pay**, conditions, and grievances.",
      "Provide strength that one employee does not have alone.",
    ],
    [
      "Collective bargaining can improve **wages** and safety.",
      "Members get advice and representation in a **dispute**.",
      "Talking to one union can be simpler for an employer than facing many individuals.",
    ],
    [
      "Members pay **subscriptions**.",
      "Industrial action such as a **strike** can stop production and cut pay.",
      "Negotiations can be slow, and a union may resist changes the business needs.",
    ],
  ),

  // ——— 2.3 ———
  n(
    "2",
    "2.3",
    "Internal recruitment",
    [
      "Fill a vacancy with someone **already employed**.",
      "Promote or transfer existing staff.",
    ],
    [
      "The person’s **reliability** and skills are already known.",
      "It is quicker and **cheaper** than outside advertising.",
      "A promotion chance can **motivate** other employees.",
    ],
    [
      "No **new ideas** come in from outside.",
      "The best person in the firm may still be weaker than an **external** candidate.",
      "Another vacancy is created, and jealous colleagues may resent the choice.",
    ],
  ),
  n(
    "2",
    "2.3",
    "External recruitment",
    [
      "Hire someone from **outside** the business.",
      "Bring in skills or experience the firm does not already have.",
    ],
    [
      "A **wider choice** of applicants is available.",
      "New staff can bring fresh **ideas** and knowledge of rivals.",
      "It avoids leaving a gap that an internal move would create.",
    ],
    [
      "Advertising, agencies, and induction cost **more** and take longer.",
      "The new person’s real ability is **less certain**.",
      "Existing staff may feel passed over and lose **motivation**.",
    ],
  ),
  n(
    "2",
    "2.3",
    "Part-time employees",
    [
      "Employ people for fewer than the normal full **weekly hours**.",
      "Match staffing to busy periods.",
    ],
    [
      "Hours can be **flexible**, which helps at peak times.",
      "Wage costs are lower when the business is **quiet**.",
      "The arrangement attracts people who cannot work **full time**.",
    ],
    [
      "Part-time staff may be less **committed** or harder to contact.",
      "Training and communication must be repeated for more people.",
      "They may be less likely to want **promotion** or extra responsibility.",
    ],
  ),
  n(
    "2",
    "2.3",
    "Full-time employees",
    [
      "Employ people for the normal full working **week**.",
      "Build a stable core workforce.",
    ],
    [
      "Staff are available throughout the day and learn the business more **deeply**.",
      "Communication and training are simpler with a stable **team**.",
      "Full-time work often brings stronger **loyalty**.",
    ],
    [
      "Wages are a **fixed** cost even when sales fall.",
      "The firm is less flexible if demand is **seasonal**.",
      "Recruiting a full-time specialist costs more if only a few hours of that skill are needed.",
    ],
  ),
  n(
    "2",
    "2.3",
    "Induction training",
    [
      "Introduce a new employee to the **workplace**, rules, colleagues, and their job.",
      "Help the person become useful and safe as quickly as possible.",
    ],
    [
      "New staff settle **faster** and make fewer early mistakes.",
      "Health and safety rules are learned before an **accident**.",
      "It can reduce the number who **leave** in the first weeks.",
    ],
    [
      "Output is lost while the new person and the trainer are not doing normal **work**.",
      "A poor induction wastes the cost of **recruitment**.",
      "Too much information on day one is quickly **forgotten**.",
    ],
  ),
  n(
    "2",
    "2.3",
    "On-the-job training",
    [
      "Teach skills **at the workplace**, often by watching an experienced worker.",
      "Train someone to do the firm’s actual tasks and machines.",
    ],
    [
      "It is usually **cheaper** than sending people away.",
      "The worker produces some **output** while learning.",
      "Training matches the firm’s own **equipment** and methods.",
    ],
    [
      "The trainer’s own output **falls**.",
      "Bad habits of the existing worker are **copied**.",
      "Training is disrupted by the pressure of normal **production**.",
    ],
  ),
  n(
    "2",
    "2.3",
    "Off-the-job training",
    [
      "Teach skills **away from** the normal workplace, such as at a college or training centre.",
      "Use specialist teachers or courses.",
    ],
    [
      "Experts can teach a **wider** or more up-to-date skill.",
      "Employees are not interrupted by the day’s **production** problems.",
      "A recognised qualification can motivate staff and help **recruitment**.",
    ],
    [
      "Course fees, travel, and lost working time make it **expensive**.",
      "The content may not match the firm’s exact **methods**.",
      "A newly qualified worker may leave for a **better-paid** job elsewhere.",
    ],
  ),
  n(
    "2",
    "2.3",
    "Selection interview",
    [
      "Meet shortlisted applicants to judge **suitability** beyond the application form.",
      "Let the candidate learn about the **job** as well.",
    ],
    [
      "Personality, communication, and interest can be judged **face to face**.",
      "Answers can be followed up, unlike a fixed **form**.",
      "The candidate can ask questions, which helps both sides decide.",
    ],
    [
      "Interviews take managers’ **time**.",
      "A confident talker may impress more than a better **worker**.",
      "Unstructured interviews lead to **unfair** or inconsistent decisions.",
    ],
  ),

  // ——— 2.4 ———
  n(
    "2",
    "2.4",
    "One-way communication",
    [
      "Send a message with **no reply** expected, such as a notice or instruction.",
      "Pass on orders or information quickly.",
    ],
    [
      "It is **fast** and simple.",
      "The same message can go to **many** people.",
      "It suits rules and announcements that are not open to debate.",
    ],
    [
      "The sender does not know if the message was **understood**.",
      "Staff cannot correct **mistakes** or add ideas.",
      "People may feel ignored, which harms **motivation**.",
    ],
  ),
  n(
    "2",
    "2.4",
    "Two-way communication",
    [
      "Allow the receiver to **reply**, ask questions, or discuss.",
      "Check that the message was understood.",
    ],
    [
      "Misunderstandings can be cleared up **immediately**.",
      "Ideas from staff can improve the **decision**.",
      "People feel involved, which supports **motivation**.",
    ],
    [
      "Discussion takes **longer**.",
      "Meetings can wander if they are not **chaired**.",
      "It is harder to use when hundreds of staff must be told the same fact at once.",
    ],
  ),
  n(
    "2",
    "2.4",
    "Verbal communication",
    [
      "Speak the message, face to face or by **phone** or video.",
      "Use talk when speed and questions matter.",
    ],
    [
      "It is **quick**, and tone of voice helps meaning.",
      "Questions can be answered at **once**.",
      "Face to face also uses expression and **body language**.",
    ],
    [
      "There is often **no record** of what was said.",
      "A long or detailed message is easily **forgotten** or altered.",
      "It works poorly if people speak different **languages** or the workplace is noisy.",
    ],
  ),
  n(
    "2",
    "2.4",
    "Written communication",
    [
      "Put the message in **letters, reports, forms, notices, or messages** that can be kept.",
      "Provide a record and reach people who are not present.",
    ],
    [
      "There is a **record** that can be reread and used as evidence.",
      "The same wording can go to **many** people.",
      "Complex details, such as a contract or price list, are clearer in writing.",
    ],
    [
      "Writing and distributing it takes **time**.",
      "Feedback is **slower** unless a reply is invited.",
      "A badly written message can be **misunderstood**, and some staff may not read it.",
    ],
  ),
  n(
    "2",
    "2.4",
    "Visual communication",
    [
      "Use **charts, diagrams, videos, posters, or demonstrations**.",
      "Show information that is hard to explain in words alone.",
    ],
    [
      "Pictures can be understood **quickly**, even when language skills differ.",
      "Charts make trends in **sales** or costs easier to see.",
      "Posters can keep a safety or quality message in view.",
    ],
    [
      "A diagram without explanation can be **misread**.",
      "Producing videos or displays **costs** money.",
      "Too many charts overload the message instead of clarifying it.",
    ],
  ),
  n(
    "2",
    "2.4",
    "Electronic communication",
    [
      "Send information by **email, messaging, intranet, or video call**.",
      "Reach people quickly inside and outside the building.",
    ],
    [
      "Messages arrive **fast** and can include files and data.",
      "Email creates a **written record** at low cost.",
      "Video calls cut **travel** for meetings.",
    ],
    [
      "Important messages are lost among too many **emails**.",
      "Systems fail when the **network** is down, and security can be breached.",
      "Tone is easily misunderstood, and not every worker has easy **access**.",
    ],
  ),
  n(
    "2",
    "2.4",
    "Meetings",
    [
      "Bring people together to **share information** and decide.",
      "Use two-way communication for a group.",
    ],
    [
      "Several views are heard before a **decision**.",
      "Questions are settled in one place rather than in many separate messages.",
      "A written minute can record **who** agreed to do what.",
    ],
    [
      "Wages are paid while people are **not producing**.",
      "A poorly run meeting wastes time and may reach **no** decision.",
      "Louder people can dominate quieter staff who have better **information**.",
    ],
  ),

  // ——— 3.1 ———
  n(
    "3",
    "3.1",
    "Market orientation",
    [
      "Find out what **customers want** before the product is designed and made.",
      "Base the marketing mix on **demand**.",
    ],
    [
      "Products are more likely to **sell** because they match needs.",
      "Fewer goods are left **unsold**.",
      "Customer research can reveal a gap rivals have **missed**.",
    ],
    [
      "Market research **costs** money and can be wrong.",
      "Tastes change, so a product designed for today’s demand may date **quickly**.",
      "Constant changes to please customers can raise **production** costs.",
    ],
  ),
  n(
    "3",
    "3.1",
    "Product orientation",
    [
      "Design and make a product based on what the firm **can produce** or wants to invent.",
      "Then try to persuade customers to buy it.",
    ],
    [
      "The firm can focus on a high-quality or **new** product.",
      "Less is spent on research before **production** starts.",
      "A genuine invention can create its **own** market.",
    ],
    [
      "Customers may simply **not want** the product.",
      "Money is wasted on stock that does not **sell**.",
      "Rivals who listen to the market may win the **customers**.",
    ],
  ),
  n(
    "3",
    "3.1",
    "Mass marketing",
    [
      "Aim one marketing mix at the **whole market**.",
      "Sell large quantities of a fairly standard product.",
    ],
    [
      "High sales can bring **economies of scale** and lower unit cost.",
      "One national campaign can be simpler than many niche campaigns.",
      "The brand can become widely **recognised**.",
    ],
    [
      "Competition is often intense, so **advertising** costs are high.",
      "The product may not fit any group **perfectly**.",
      "A change in mass taste hits **sales** hard.",
    ],
  ),
  n(
    "3",
    "3.1",
    "Niche marketing",
    [
      "Aim at a **small, specialist** segment of the market.",
      "Design the product and promotion for that group’s particular needs.",
    ],
    [
      "Less competition lets the firm charge a **higher price**.",
      "Small firms can succeed without matching the spending of **large** rivals.",
      "Customers often stay **loyal** if the product fits them closely.",
    ],
    [
      "The total market is **small**, so sales are limited.",
      "Specialist products may not gain **economies of scale**.",
      "If the niche shrinks or goes out of fashion, there are few other **customers**.",
    ],
  ),
  n(
    "3",
    "3.1",
    "Market segmentation",
    [
      "Split a market into groups with similar **needs**, such as age, income, gender, location, or lifestyle.",
      "Choose a target and shape the **marketing mix** for it.",
    ],
    [
      "Products and adverts fit the chosen group more **closely**.",
      "Marketing spending is not wasted on people unlikely to **buy**.",
      "Gaps in the market are easier to **see**.",
    ],
    [
      "Researching segments **costs** money.",
      "Too many segments make production and stock **complicated**.",
      "Customers do not always behave as their **segment** predicts.",
    ],
  ),

  // ——— 3.2 ———
  n(
    "3",
    "3.2",
    "Questionnaires",
    [
      "Collect **primary** data by asking a set of written or online questions.",
      "Find opinions, buying habits, or reactions to a new product.",
    ],
    [
      "Many people can be asked, so results can be turned into **percentages**.",
      "The same questions make answers easier to **compare**.",
      "Online forms are relatively **cheap** to send out widely.",
    ],
    [
      "Questions can be **biased** or misunderstood.",
      "Many people do not reply, and those who do may not represent **everyone**.",
      "What people say they will do is not always what they **buy**.",
    ],
  ),
  n(
    "3",
    "3.2",
    "Interviews",
    [
      "Ask questions **face to face** or by phone and follow up the answers.",
      "Collect detailed primary information.",
    ],
    [
      "The interviewer can **explain** a question and probe interesting answers.",
      "More detail is gathered than from a tick-box form.",
      "The response rate is often higher than for posted **questionnaires**.",
    ],
    [
      "Interviews are **slow** and expensive per person.",
      "The interviewer’s tone can **lead** the answer.",
      "A small number of interviews may not represent the **market**.",
    ],
  ),
  n(
    "3",
    "3.2",
    "Focus groups",
    [
      "Discuss a product or advert with a **small group** of target customers.",
      "Hear reasons and feelings, not only yes or no answers.",
    ],
    [
      "Group talk reveals **why** people like or dislike an idea.",
      "One comment sparks further points the firm had not **asked** about.",
      "Samples, packaging, or adverts can be shown and discussed.",
    ],
    [
      "A few strong personalities can **dominate** the group.",
      "The sample is too **small** to represent the whole market.",
      "Running and recording groups is **costly**.",
    ],
  ),
  n(
    "3",
    "3.2",
    "Observation",
    [
      "Watch what customers **actually do**, such as which shelf they stop at.",
      "Collect behaviour rather than opinions.",
    ],
    [
      "It records **real** behaviour, not what people claim.",
      "Customers need not be interrupted, so behaviour stays more **natural**.",
      "It can show how a shop layout or website is **used**.",
    ],
    [
      "It does not explain **why** people acted that way.",
      "Watching people raises **privacy** concerns.",
      "The time of day or a one-off event can make the result **untypical**.",
    ],
  ),
  n(
    "3",
    "3.2",
    "Secondary research",
    [
      "Use data that **already exists**, such as sales records, government statistics, or published reports.",
      "Get background on market size and trends without a new survey.",
    ],
    [
      "It is usually **cheaper** and faster than primary research.",
      "Government and industry sources can cover a **large** population.",
      "Internal sales data shows what the firm’s own customers already **buy**.",
    ],
    [
      "The data may be **out of date**.",
      "It was collected for another **purpose**, so it may not answer the firm’s question.",
      "Published reports can be **expensive**, and rivals can read the same ones.",
    ],
  ),
  n(
    "3",
    "3.2",
    "Random sampling",
    [
      "Give every member of the population an **equal chance** of being chosen.",
      "Try to make the sample represent the whole market.",
    ],
    [
      "Results are less biased by the researcher **picking** favourite people.",
      "A large random sample can represent the market **fairly**.",
      "Findings are easier to defend as **unbiased**.",
    ],
    [
      "A full list of the population is often **unavailable**.",
      "By chance the sample may still be **untypical**.",
      "Contacting people scattered across a country is **expensive**.",
    ],
  ),
  n(
    "3",
    "3.2",
    "Quota sampling",
    [
      "Choose people so the sample matches known **proportions**, such as age or gender groups.",
      "Make sure important segments are included.",
    ],
    [
      "It is **faster** and cheaper than finding a pure random sample.",
      "No complete list of the population is needed.",
      "Each segment the firm cares about is **represented**.",
    ],
    [
      "Interviewers choose who to stop, so **bias** can enter.",
      "People who are easy to find may not think like the rest of their **group**.",
      "The quotas are wrong if the population data used to set them is **out of date**.",
    ],
  ),

  // ——— 3.3 ———
  n(
    "3",
    "3.3",
    "Branding",
    [
      "Give a product a **name, logo, and image** that customers recognise.",
      "Distinguish it from rivals and build **loyalty**.",
    ],
    [
      "Customers may repeat-buy without comparing every **price**.",
      "A strong brand can support a **higher** price.",
      "New products launched under the same brand are easier to **introduce**.",
    ],
    [
      "Creating and advertising a brand is **expensive**.",
      "One faulty or unethical product can damage the **whole** brand.",
      "Branding alone fails if quality does not match the **image**.",
    ],
  ),
  n(
    "3",
    "3.3",
    "Packaging",
    [
      "Protect the product and carry information such as **ingredients** and how to use it.",
      "Attract attention and reinforce the **brand**.",
    ],
    [
      "Protection cuts **damage** in transport and on the shelf.",
      "Design can make the product stand out and encourage a **trial** purchase.",
      "Legal and safety information can be printed where buyers will **see** it.",
    ],
    [
      "Packaging raises **cost**.",
      "Excess packaging creates **waste** and can attract criticism.",
      "A cheap look, or packaging that is hard to open, puts buyers **off**.",
    ],
  ),
  n(
    "3",
    "3.3",
    "Using the product life cycle",
    [
      "Track a product through **introduction, growth, maturity, and decline**.",
      "Decide how price, promotion, and place should change at each **stage**.",
    ],
    [
      "Managers can plan **cash** needs at launch and promotion later on.",
      "It warns them to prepare an **extension strategy** or a replacement before decline.",
      "A mix of products at different stages balances **risk** and cash.",
    ],
    [
      "The stage a product is in is hard to know until **afterwards**.",
      "Not every product follows the same **shape** or length of cycle.",
      "A forecast of decline might be wrong, so a product is withdrawn too **soon**.",
    ],
  ),
  n(
    "3",
    "3.3",
    "Extension strategies",
    [
      "Prolong sales when a product is in **maturity** or near **decline**.",
      "Examples include a new version, a new use, a new market, changed packaging, or a fresh advert.",
    ],
    [
      "Sales and **cash inflows** can continue without a completely new product.",
      "The cost is often lower than developing something from **scratch**.",
      "The existing **brand** and machines can still be used.",
    ],
    [
      "It may only delay **decline** for a short time.",
      "Updating packaging or advertising still **costs** money.",
      "A refreshed old product can take sales from the firm’s **newer** one.",
    ],
  ),
  n(
    "3",
    "3.3",
    "Boston Matrix: Star",
    [
      "A product with a **high market share** in a **fast-growing** market.",
      "Show where the firm should keep investing to hold its position.",
    ],
    [
      "High share in a growing market can become a major future **profit** earner.",
      "The product strengthens the firm’s **reputation**.",
      "Success can support the launch of related products.",
    ],
    [
      "It often needs heavy spending on **promotion** and capacity to keep up with growth.",
      "Cash earned may all be **spent** defending share, so profit is not taken out yet.",
      "If growth slows and share is lost, the star becomes a weaker product.",
    ],
  ),
  n(
    "3",
    "3.3",
    "Boston Matrix: Cash cow",
    [
      "A product with a **high share** of a **slow-growing** market.",
      "Generate cash that can fund stars and new products.",
    ],
    [
      "Sales are steady and **promotion** costs are often lower.",
      "The cash can finance **problem children** or stars.",
      "The product is usually well known, so the brand is an **asset**.",
    ],
    [
      "The market is not **growing**, so future sales are limited.",
      "Managers may over-milk it and let quality **slip**.",
      "A new rival can still take share if the product is neglected.",
    ],
  ),
  n(
    "3",
    "3.3",
    "Boston Matrix: Problem child",
    [
      "A product with a **low share** of a **fast-growing** market. Also called a question mark.",
      "Force a choice: invest to build share, or stop spending.",
    ],
    [
      "The growing market means the product **could** become a star.",
      "It keeps the firm present in a market that may matter **later**.",
      "The matrix makes the risk of that spending **visible**.",
    ],
    [
      "Building share needs large spending on **marketing** and may still fail.",
      "Cash is absorbed with **no** guarantee of profit.",
      "Too many problem children drain money from **cash cows**.",
    ],
  ),
  n(
    "3",
    "3.3",
    "Boston Matrix: Dog",
    [
      "A product with a **low share** of a **slow-growing** market.",
      "Identify products that may be dropped or sold.",
    ],
    [
      "Stopping a dog frees **cash**, shelf space, and management time.",
      "The firm can concentrate on stars and **cash cows**.",
      "Even a small remaining sale might be kept if it supports a **range** customers expect.",
    ],
    [
      "The product may still make a little **profit** that would be lost if it is dropped at once.",
      "Closing it can harm the **image** of a full range.",
      "Market data used to label it a dog may be **wrong**.",
    ],
  ),

  // ——— 3.4 ———
  n(
    "3",
    "3.4",
    "Cost-plus pricing",
    [
      "Set price by adding a **percentage markup** to the unit cost.",
      "Make sure each unit covers its cost and contributes to **profit**.",
    ],
    [
      "The method is **simple** and each sale should cover its cost.",
      "Different markups can be used if costs **change**.",
      "A target profit margin is easy to **explain**.",
    ],
    [
      "It ignores what **competitors** charge.",
      "It ignores what customers are **willing** to pay.",
      "If the cost figure is wrong, the price and the **profit** are wrong too.",
    ],
  ),
  n(
    "3",
    "3.4",
    "Competitive pricing",
    [
      "Set a price **at or near** rivals’ prices.",
      "Stay in the market when products are similar.",
    ],
    [
      "The firm is less likely to lose customers on **price** alone.",
      "Little research is needed beyond watching **rivals**.",
      "A price just below rivals can win **market share**.",
    ],
    [
      "A price war can cut **profit** for every firm.",
      "The price may not cover the firm’s own **costs** if it is less efficient.",
      "Customers may see no reason to choose the firm if price and product are the **same**.",
    ],
  ),
  n(
    "3",
    "3.4",
    "Penetration pricing",
    [
      "Launch at a **low price** to gain sales quickly.",
      "Enter a market where customers are price-sensitive or where **share** matters.",
    ],
    [
      "A low price encourages customers to **try** the product.",
      "High early sales can build **habit** and brand awareness.",
      "Rivals may be discouraged from entering if the price looks **unprofitable**.",
    ],
    [
      "Profit per unit is **low**, and losses are possible at first.",
      "Customers may refuse to stay when the price later **rises**.",
      "A cheap launch can make the brand seem **low quality**.",
    ],
  ),
  n(
    "3",
    "3.4",
    "Price skimming",
    [
      "Launch at a **high price**, then lower it over time.",
      "Earn high margins from customers keen to buy a **new** product early.",
    ],
    [
      "Early buyers pay a price that can recover **development** costs quickly.",
      "A high first price can signal **quality** or exclusivity.",
      "The price can be lowered later to attract more **segments**.",
    ],
    [
      "High prices limit the number of early **sales**.",
      "Rivals may launch a cheaper version and take the **mass** market.",
      "Early customers may resent the later **price cut**.",
    ],
  ),
  n(
    "3",
    "3.4",
    "Promotional pricing",
    [
      "Cut the price for a **short time** to raise sales.",
      "Clear stock, launch a product, or pull customers into a **shop**.",
    ],
    [
      "Sales rise quickly during the **offer**.",
      "Old stock is turned into **cash**.",
      "Customers who come for the offer may buy other **full-price** goods.",
    ],
    [
      "Profit per unit **falls** during the promotion.",
      "Customers may wait for the next **discount** and stop buying at the normal price.",
      "Frequent offers can damage a **premium** image.",
    ],
  ),
  n(
    "3",
    "3.4",
    "Psychological pricing",
    [
      "Set a price that **seems** lower or more attractive, such as 9.99 rather than 10.",
      "Influence how customers **perceive** the price.",
    ],
    [
      "A price just below a round number can increase **willingness** to buy.",
      "It needs no change to the **product**.",
      "It can make a product look better value than a rival priced on the round number.",
    ],
    [
      "Customers who notice the tactic may feel **misled**.",
      "The real difference in money is **tiny**, so it may not change the decision.",
      "It does not fix a product that is poor **value** for other reasons.",
    ],
  ),
  n(
    "3",
    "3.4",
    "Dynamic pricing",
    [
      "Change the price as **demand** changes, often using online data.",
      "Charge more when demand is high and less when seats, rooms, or stock would otherwise be empty.",
    ],
    [
      "Revenue rises because scarce items are sold at a **higher** price.",
      "Low-demand periods still attract **price-sensitive** buyers.",
      "Prices can respond in **real time** online.",
    ],
    [
      "Customers who later see a lower price feel the firm was **unfair**.",
      "Constant changes are harder to **explain** in a physical shop.",
      "A sudden high price can push buyers to a **rival**.",
    ],
  ),
  n(
    "3",
    "3.4",
    "Price elasticity of demand",
    [
      "Measure how strongly **quantity demanded** responds to a change in **price**.",
      "PED = % change in quantity demanded ÷ % change in price.",
    ],
    [
      "If demand is **price elastic**, a price cut can raise revenue because quantity rises by a larger percentage.",
      "If demand is **price inelastic**, a price rise can raise revenue because quantity falls by a smaller percentage.",
      "The firm can choose promotions and prices with the likely **revenue** effect in mind.",
    ],
    [
      "Calculating PED needs reliable **data**, which may be old or estimated.",
      "Elasticity **changes** over time and differs between groups of customers.",
      "Revenue is not the same as **profit**, because costs change when output changes.",
    ],
  ),

  // ——— 3.5 ———
  n(
    "3",
    "3.5",
    "Selling direct to the consumer",
    [
      "Use a channel with **no middleman**, such as a factory shop, own website, or own sales team.",
      "Keep contact with the final **customer**.",
    ],
    [
      "The producer keeps the **margin** that a retailer would have taken.",
      "The firm controls **price**, display, and service.",
      "Direct comments from buyers improve the **product**.",
    ],
    [
      "The producer must pay for **shops**, websites, delivery, and sales staff.",
      "Coverage is smaller if the firm cannot match a national **retail** chain.",
      "Storage and distribution become the producer’s **problem**.",
    ],
  ),
  n(
    "3",
    "3.5",
    "Selling through retailers",
    [
      "Use shops to break bulk and sell to **final consumers**.",
      "Place the product where target customers already **shop**.",
    ],
    [
      "Retailers provide **locations**, displays, and customer service.",
      "The producer reaches more buyers than with its **own** shops.",
      "Retailers can give advice and after-sales help on **technical** goods.",
    ],
    [
      "Retailers take a **margin**, so the producer’s price or profit is squeezed.",
      "The producer loses some control over the final **selling price** and display.",
      "A retailer may prefer a **rival** brand or refuse the product.",
    ],
  ),
  n(
    "3",
    "3.5",
    "Using wholesalers",
    [
      "Sell in bulk to a wholesaler, who supplies many **retailers**.",
      "Move large quantities without visiting every small shop.",
    ],
    [
      "The producer cuts the cost of many small **deliveries**.",
      "Wholesalers **store** goods, which lowers the producer’s inventory.",
      "Small retailers that the producer could not serve directly still stock the **product**.",
    ],
    [
      "Both wholesaler and retailer take a **share** of the price.",
      "The producer is further from the **consumer** and learns less about them.",
      "Wholesalers may not push the brand as hard as the producer **would**.",
    ],
  ),
  n(
    "3",
    "3.5",
    "Using an agent",
    [
      "Pay a person or firm a **commission** to sell in a market the producer does not know well.",
      "Often used when **exporting**.",
    ],
    [
      "The agent already has **contacts** and local knowledge.",
      "The producer does not have to open its **own** office at once.",
      "Commission is paid mainly when **sales** happen.",
    ],
    [
      "The agent may also sell **rival** products.",
      "The producer depends on the agent’s **effort** and honesty.",
      "Commission reduces **profit**, and control of the brand is weaker.",
    ],
  ),
  n(
    "3",
    "3.5",
    "E-commerce",
    [
      "Sell and promote through a **website or app**, with orders placed online.",
      "Reach customers without a shop on every high street.",
    ],
    [
      "The business can sell **all day** and to other countries.",
      "Shop rent and some staff costs are **lower**.",
      "Customer data from the site helps target later **promotion**.",
    ],
    [
      "A website, secure payment, and **delivery** system must be paid for.",
      "Customers cannot handle the product first, so **returns** may be high.",
      "Online competition is easy to **compare**, and site failure stops sales.",
    ],
  ),

  // ——— 3.6 ———
  n(
    "3",
    "3.6",
    "Advertising",
    [
      "Pay to communicate with a **mass audience** through TV, radio, newspapers, posters, cinema, or online ads.",
      "Inform customers and **persuade** them to buy.",
    ],
    [
      "A large audience can hear about the product **quickly**.",
      "Repeated adverts build **brand** awareness.",
      "The medium can be chosen to fit the **target** segment.",
    ],
    [
      "TV and national campaigns are **expensive**.",
      "Many people who see the advert are **not** potential buyers.",
      "The firm cannot be sure the advert caused the extra **sales**.",
    ],
  ),
  n(
    "3",
    "3.6",
    "Sales promotion",
    [
      "Use short-term incentives such as **discounts, coupons, BOGOF, samples, competitions, or point-of-sale displays**.",
      "Create an immediate reason to **buy now**.",
    ],
    [
      "Sales often rise during the **offer**.",
      "Samples and coupons encourage a first **trial**.",
      "Point-of-sale displays catch people who are already in the **shop**.",
    ],
    [
      "The discount or free item reduces **profit**.",
      "The rise in sales may stop as soon as the offer **ends**.",
      "Customers may learn to wait for the next **promotion**.",
    ],
  ),
  n(
    "3",
    "3.6",
    "Personal selling",
    [
      "Use a salesperson to talk **directly** to a customer.",
      "Explain complex or expensive products and answer **objections**.",
    ],
    [
      "The message is tailored to that **customer**.",
      "Questions are dealt with at once, which helps close a **sale**.",
      "The seller can build a **relationship** and hear detailed feedback.",
    ],
    [
      "Wages, travel, and commission make it **costly** per customer.",
      "It cannot reach a **mass** market quickly.",
      "A poor salesperson can damage the **brand**.",
    ],
  ),
  n(
    "3",
    "3.6",
    "Public relations",
    [
      "Gain favourable **publicity** through news stories, events, and community activity.",
      "Build the firm’s **image** rather than only push one product.",
    ],
    [
      "A news report can reach people more **cheaply** than a paid advert.",
      "Independent coverage may be **trusted** more than advertising.",
      "Sponsoring local events can improve relations with the **community**.",
    ],
    [
      "The firm does **not** fully control what journalists write.",
      "Bad news spreads as easily as **good** news.",
      "Results are hard to **measure** and may take a long time.",
    ],
  ),
  n(
    "3",
    "3.6",
    "Sponsorship",
    [
      "Pay to link the brand with a **team, event, or person**.",
      "Show the brand to that audience and borrow a positive **image**.",
    ],
    [
      "The brand is seen by a known **target** audience.",
      "Association with a popular team can improve **image**.",
      "Logos stay visible for the whole **season** or event.",
    ],
    [
      "Major sponsorship is **expensive**.",
      "If the team or person behaves badly, the brand is **damaged** too.",
      "It is hard to prove the spending increased **sales**.",
    ],
  ),
  n(
    "3",
    "3.6",
    "Social media marketing",
    [
      "Promote the business on platforms where the target customers already **spend time**.",
      "Encourage sharing, comments, and direct **orders**.",
    ],
    [
      "Posts can reach a large audience at a **low** cost.",
      "The firm can reply to customers and see **reactions** immediately.",
      "Adverts can be aimed at a chosen **age**, interest, or location.",
    ],
    [
      "Negative comments are **public** and spread quickly.",
      "Content must be updated often or the audience **moves on**.",
      "Likes do not always turn into **sales**.",
    ],
  ),

  // ——— 3.7 ———
  n(
    "3",
    "3.7",
    "Exporting",
    [
      "Sell existing products to customers in **another country**.",
      "Grow sales without building a factory abroad.",
    ],
    [
      "A new market can raise **sales** and spread risk.",
      "The firm may use spare **capacity** at home.",
      "Less capital is needed than opening a **foreign** factory.",
    ],
    [
      "Transport, tariffs, and **documentation** add cost.",
      "Exchange-rate changes alter the **price** overseas customers pay.",
      "Tastes, laws, and language may mean the home product does not **fit**.",
    ],
  ),
  n(
    "3",
    "3.7",
    "Licensing a product abroad",
    [
      "Allow a foreign firm to make or sell the product in return for a **fee** or royalty.",
      "Enter a market without owning a factory there.",
    ],
    [
      "Income starts with relatively little **capital** invested.",
      "The licensee understands the **local** market.",
      "Some trade barriers are avoided because goods are made **inside** the country.",
    ],
    [
      "Quality may be **lower** than the brand promises.",
      "The licensee might later become a **competitor**.",
      "The owner loses some control and keeps only the **royalty**, not all the profit.",
    ],
  ),
  n(
    "3",
    "3.7",
    "Legal controls on marketing",
    [
      "Obey laws on **honest description**, product safety, weights, and consumer rights.",
      "Protect customers and set the same rules for **rivals**.",
    ],
    [
      "Honest marketing builds **trust** and repeat sales.",
      "Safety rules reduce the chance of **fines**, court cases, and bans.",
      "Rivals cannot make legal false **claims** either.",
    ],
    [
      "Checking labels, adverts, and product safety **costs** money.",
      "Some promotions the firm would like to run are **forbidden**.",
      "Different countries’ rules complicate **export** marketing.",
    ],
  ),

  // ——— 4.1 ———
  n(
    "4",
    "4.1",
    "Job production",
    [
      "Make **one** product at a time to a customer’s requirements.",
      "Suit unique goods such as a tailored suit, a ship, or a designed house.",
    ],
    [
      "The product matches the customer’s exact **needs**.",
      "Workers often use a wider range of **skills**, which can motivate them.",
      "A higher **price** can be charged for a one-off item.",
    ],
    [
      "It is **slow** and labour costs are high.",
      "Specialist work does not gain much **economies of scale**.",
      "Mistakes on a one-off job are **expensive** to correct.",
    ],
  ),
  n(
    "4",
    "4.1",
    "Batch production",
    [
      "Make a **group** of the same item, then switch the machines to another group.",
      "Produce varieties, such as different sizes or flavours, in quantity.",
    ],
    [
      "Output is higher than **job** production, so unit cost can fall.",
      "The firm can still offer some **variety**.",
      "A batch can be changed if demand for one variety **rises**.",
    ],
    [
      "Machines sit idle while they are **reset** between batches.",
      "Part-finished batches tie up **cash** as inventory.",
      "A mistake can spoil the **whole batch**.",
    ],
  ),
  n(
    "4",
    "4.1",
    "Flow production",
    [
      "Make large quantities of a **standard** product in a continuous line. Also called mass production.",
      "Keep work moving from one stage to the next without stopping for a new design.",
    ],
    [
      "High output and machine use cut **average cost**.",
      "Goods can be made to **stock** and supplied quickly.",
      "Less skilled workers can be used on simple, repeated **tasks**.",
    ],
    [
      "The system is **inflexible** if customers want variety.",
      "Starting the line needs a very large **capital** outlay.",
      "A breakdown at one point can stop the **entire** line, and the work can be boring.",
    ],
  ),
  n(
    "4",
    "4.1",
    "Lean production",
    [
      "Remove **waste** of time, materials, space, and effort.",
      "Use methods such as **Kaizen**, **JIT**, and cell production so the process adds value.",
    ],
    [
      "Lower waste cuts **costs** and can cut prices or raise profit.",
      "Less inventory frees **cash** and factory space.",
      "Quality problems are found sooner, so fewer faulty goods reach **customers**.",
    ],
    [
      "Introducing lean methods needs **training** and a change in habits.",
      "With little spare stock, a delay by a **supplier** stops production.",
      "Pressure to cut every spare minute can hurt **morale** if it is handled badly.",
    ],
  ),
  n(
    "4",
    "4.1",
    "Kaizen",
    [
      "Encourage **small, continuous improvements** suggested by the workers who do the job.",
      "Keep improving quality and cutting waste rather than waiting for one big change.",
    ],
    [
      "Many small ideas can cut **cost** without a huge investment.",
      "Staff feel listened to, which can raise **motivation**.",
      "Improvements continue instead of fading after a single **project**.",
    ],
    [
      "Each change looks **minor**, so impatient managers may ignore it.",
      "Workers need time and a culture that does not punish **suggestions**.",
      "It will not replace a machine that is simply **obsolete**.",
    ],
  ),
  n(
    "4",
    "4.1",
    "Just-in-time inventory",
    [
      "Receive materials **just as they are needed**, rather than holding large stocks.",
      "Cut inventory and the costs of storing it.",
    ],
    [
      "Less money is tied up in **stock**.",
      "Storage space and waste from damaged or out-of-date items **fall**.",
      "The firm must get each stage right, which can improve **quality**.",
    ],
    [
      "A late delivery or strike at a **supplier** halts production at once.",
      "Ordering small amounts often may lose **bulk-buying** discounts.",
      "It needs reliable suppliers and very accurate **demand** forecasts.",
    ],
  ),
  n(
    "4",
    "4.1",
    "Cell production",
    [
      "Split the flow line into **teams** that complete a whole part of the product.",
      "Give each cell responsibility for its quality and pace.",
    ],
    [
      "Team members can rotate tasks, so work is less **boring**.",
      "A problem is owned by the **cell**, which can improve quality.",
      "One cell stopping need not always stop every **other** cell.",
    ],
    [
      "Teams need **training** to manage themselves.",
      "Output may be less predictable than a tightly controlled **flow** line.",
      "More tools and space may be needed because cells do not share every **machine**.",
    ],
  ),
  n(
    "4",
    "4.1",
    "Automation",
    [
      "Use **machinery and computers** to do tasks previously done by people.",
      "Raise speed and consistency of output.",
    ],
    [
      "Machines can work long hours with the same **accuracy**.",
      "Wage costs per unit can **fall** after the machines are installed.",
      "Dangerous or very heavy tasks become **safer**.",
    ],
    [
      "Buying and installing equipment needs a large amount of **capital**.",
      "Breakdowns stop output and need specialist **maintenance**.",
      "Workers may be made **redundant**, and the firm is less flexible if products change often.",
    ],
  ),
  n(
    "4",
    "4.1",
    "Holding buffer inventory",
    [
      "Keep a **reserve stock** of materials or finished goods.",
      "Protect production and sales against a late delivery or a sudden rise in **demand**.",
    ],
    [
      "Production continues if a supplier is **late**.",
      "Unexpected orders can still be **met**.",
      "Bulk purchases for stock may earn a **discount**.",
    ],
    [
      "Cash is **tied up** in goods that are not yet sold.",
      "Storage, insurance, and security **cost** money.",
      "Stock can be damaged, stolen, or become **obsolete**.",
    ],
  ),

  // ——— 4.2 ———
  n(
    "4",
    "4.2",
    "Economies of scale",
    [
      "Lower **average cost** as the scale of output rises.",
      "Purchasing, technical, financial, marketing, and managerial economies are the main types.",
    ],
    [
      "**Purchasing** economies: bulk buying earns discounts, so material cost per unit falls.",
      "**Technical** economies: specialist machines and a flow line are affordable only at high output.",
      "**Financial** economies: large firms are often charged a lower **interest** rate. Marketing and specialist managers also cost less **per unit** when spread over more sales.",
    ],
    [
      "The cost savings appear only if output is actually **high** enough.",
      "Chasing scale can push the firm into **diseconomies** if it grows too far.",
      "A huge factory is a risk if **demand** falls and fixed costs remain.",
    ],
  ),
  n(
    "4",
    "4.2",
    "Diseconomies of scale",
    [
      "Explain why **average cost** can rise when a firm becomes too large.",
      "Warn managers that growth is not automatically more efficient.",
    ],
    [
      "Recognising the problem early can lead to **delayering**, smaller units, or better communication.",
      "Splitting the firm into divisions can restore **control**.",
      "Managers stop assuming that bigger always means **cheaper**.",
    ],
    [
      "**Communication** slows and messages are distorted across many levels.",
      "Weak **control** and low morale mean more mistakes and absence.",
      "Decisions take longer, so the firm reacts slowly and **unit cost** rises.",
    ],
  ),
  n(
    "4",
    "4.2",
    "Break-even analysis",
    [
      "Find the output where **total revenue equals total cost**, so profit is zero.",
      "Break-even output = **fixed costs ÷ contribution per unit**. Contribution = selling price − variable cost per unit.",
    ],
    [
      "Managers see how many units must be sold before a **profit** is made.",
      "The **margin of safety** shows how far sales can fall before a loss starts.",
      "The effect of a price or cost change can be tested before money is **committed**.",
    ],
    [
      "It assumes every unit made is **sold**, and that costs and price stay constant.",
      "It is less useful when the firm makes **many** different products.",
      "The chart is only as good as the **forecasts** used to draw it.",
    ],
  ),

  // ——— 4.3 ———
  n(
    "4",
    "4.3",
    "Quality control",
    [
      "Inspect goods, often at the **end** of production, and remove those that fail the standard.",
      "Stop faulty products reaching the **customer**.",
    ],
    [
      "Faulty items can be caught before they cause **returns** and complaints.",
      "Inspectors become skilled at finding particular **defects**.",
      "It is a clear check that is easy to **explain**.",
    ],
    [
      "Faults are found **late**, after materials and time have been wasted.",
      "Inspectors do not **prevent** the next fault.",
      "Workers may think quality is the inspector’s job, not **theirs**.",
    ],
  ),
  n(
    "4",
    "4.3",
    "Quality assurance",
    [
      "Check quality **throughout** the process, not only at the end.",
      "Make each stage responsible for getting its work **right first time**.",
    ],
    [
      "Faults are found **earlier**, so less work is wasted.",
      "Workers take **responsibility**, which can raise motivation.",
      "Customers gain confidence if the firm can show a consistent **process**.",
    ],
    [
      "Setting standards and training staff **costs** time and money.",
      "Paperwork and checks can slow **output** if they are overdone.",
      "It fails if workers are not trained or do not accept the **responsibility**.",
    ],
  ),
  n(
    "4",
    "4.3",
    "Total quality management",
    [
      "Make **every** employee responsible for quality, all the time.",
      "Aim for no defects and continuous improvement across the **whole** business.",
    ],
    [
      "Fewer defects cut **waste**, returns, and complaints.",
      "A quality reputation supports a higher **price** and repeat sales.",
      "Ideas come from all levels, not only from an **inspection** department.",
    ],
    [
      "Training everyone and changing culture takes a long **time**.",
      "It will not work if senior managers do not **join in**.",
      "The cost of training is high before any saving **appears**.",
    ],
  ),

  // ——— 4.4 ———
  n(
    "4",
    "4.4",
    "Locating near customers",
    [
      "Choose a site close to the **market** the business sells to.",
      "Suit services and bulky finished goods that are costly to deliver.",
    ],
    [
      "Delivery is **faster** and transport cost on finished goods is lower.",
      "The firm can offer convenient **service** and react to local demand.",
      "Passing trade matters for many **shops** and cafés.",
    ],
    [
      "Sites near large markets often have high **rent**.",
      "Raw materials may then travel a **long** way.",
      "Labour in a busy city can be **scarce** and expensive.",
    ],
  ),
  n(
    "4",
    "4.4",
    "Locating near raw materials",
    [
      "Choose a site close to **heavy or perishable inputs**.",
      "Cut the cost and risk of transporting materials that lose weight or spoil.",
    ],
    [
      "Transport cost on bulky materials **falls**.",
      "Perishable inputs arrive **fresher**.",
      "Supply is more secure if the source is **nearby**.",
    ],
    [
      "The site may be far from **customers**, raising delivery cost and time.",
      "Suitable workers may not live in that **area**.",
      "If the local material runs out or a closer rival source appears, the advantage **disappears**.",
    ],
  ),
  n(
    "4",
    "4.4",
    "Moving operations to another country",
    [
      "Relocate production or offices abroad to cut **costs** or enter a new market.",
      "Use lower wages, cheaper land, government grants, or closeness to foreign **customers**.",
    ],
    [
      "Lower wages or rent can cut **unit cost**.",
      "Producing inside the country can avoid **tariffs** and reduce delivery time to those customers.",
      "Grants and tax breaks may be offered by the **host government**.",
    ],
    [
      "Language, laws, and customs are **different** and easy to misjudge.",
      "Communication and control from head office are **harder**.",
      "Exchange rates, political change, and the cost of moving people and machines add **risk**. Home workers may also be made redundant.",
    ],
  ),

  // ——— 5.1 ———
  n(
    "5",
    "5.1",
    "Retained profit",
    [
      "Reinvest **profit kept in the business** instead of paying it all out to owners.",
      "Finance replacement of assets or expansion without new borrowing.",
    ],
    [
      "No **interest** is paid and no repayment date is fixed.",
      "Owners do not give up **control**.",
      "Using profit shows the firm can generate its **own** finance.",
    ],
    [
      "A new or loss-making firm has **no** retained profit.",
      "Owners may want the money as **dividends** or drawings instead.",
      "The amount may be too **small** for a major project.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Sale of existing assets",
    [
      "Turn an unwanted **non-current asset** or surplus inventory into cash.",
      "Raise finance from resources the business **already** owns.",
    ],
    [
      "Cash is raised without **interest** or new shareholders.",
      "Unused buildings or vehicles no longer cost money to **keep**.",
      "It can be quicker than applying for a **loan**.",
    ],
    [
      "The asset is no longer available if it is **needed** later.",
      "A rushed sale may bring a **low** price.",
      "A firm can only sell assets it **has**, and selling stock may leave too little to meet orders.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Owners’ savings and capital",
    [
      "Use the owners’ **own money** as start-up or expansion capital.",
      "Finance a sole trader, partnership, or new company without a lender.",
    ],
    [
      "No **interest** is paid to a bank.",
      "The owner keeps **control**, unless shares are issued to others.",
      "It can be arranged **immediately**.",
    ],
    [
      "Personal savings are often **too small** for a large business.",
      "The owner risks losing personal **money**.",
      "That money is then unavailable for the owner’s private **emergencies**.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Bank overdraft",
    [
      "Arrange the right to spend **more than the current account balance**, up to an agreed limit.",
      "Cover a **short-term** cash gap, such as waiting for customers to pay.",
    ],
    [
      "It is **flexible**: interest is charged only on the amount used.",
      "It can be arranged **quickly** for day-to-day expenses.",
      "The business repays it as cash **comes in**, rather than on a long fixed schedule.",
    ],
    [
      "The interest rate is often **higher** than on a long-term loan.",
      "The bank can demand **repayment** at short notice.",
      "It is a poor way to buy **long-term assets**, because the debt is short-term.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Trade credit",
    [
      "Receive goods from suppliers now and **pay later**, often after 30 to 90 days.",
      "Finance inventory for a short time using suppliers’ money.",
    ],
    [
      "No **interest** is charged if the bill is paid on time.",
      "Cash stays in the business **longer**.",
      "It is a normal arrangement and needs no share issue or bank **application**.",
    ],
    [
      "Cash **discounts** for early payment are lost.",
      "Late payment damages the relationship and future **supplies**.",
      "The time allowed may be too **short** if customers themselves pay slowly.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Debt factoring",
    [
      "Sell **trade receivables** to a factor, who advances most of the cash immediately.",
      "Turn credit sales into **cash** without waiting for customers to pay.",
    ],
    [
      "Cash arrives **sooner**, which helps pay wages and suppliers.",
      "The factor may chase customers, saving **administration** time.",
      "It can fund growth in **credit sales**.",
    ],
    [
      "The factor keeps a **fee**, so the business receives less than customers owe.",
      "Customers may prefer dealing with the **firm**, not a factor.",
      "It does not solve a problem of **unprofitable** sales. It only speeds up cash.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Bank loan",
    [
      "Borrow a **fixed sum** for a set time and repay it with interest, often in instalments.",
      "Finance a medium- or long-term need such as equipment or a **building**.",
    ],
    [
      "The full amount is available **at once**.",
      "Repayments are **predictable**, which helps cash-flow planning.",
      "Ownership and control stay with the existing **owners**.",
    ],
    [
      "**Interest** raises the total cost, and repayments are due even in a poor month.",
      "The bank may require **security**, and small firms may be refused.",
      "Failure to repay can mean losing the asset pledged as **collateral**.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Hire purchase",
    [
      "Pay for an asset by a **deposit** and instalments, and own it after the last payment.",
      "Obtain a vehicle or machine without paying the full price **immediately**.",
    ],
    [
      "The asset can be **used** at once to earn revenue.",
      "A large cash payment is **spread** over time.",
      "Ownership passes to the business at the **end**.",
    ],
    [
      "Total payments are higher than the **cash price** because of interest.",
      "The asset can be **repossessed** if instalments are missed.",
      "The business is committed for the whole **agreement**.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Leasing",
    [
      "Rent an asset from a leasing company and pay regular **lease** charges.",
      "Use up-to-date equipment without buying it.",
    ],
    [
      "A large **capital** sum is not needed up front.",
      "Maintenance is often included, and the asset can be **updated** when the lease ends.",
      "Cash is kept for other **uses**.",
    ],
    [
      "The business **never owns** the asset, so it builds no asset value.",
      "Over many years, lease payments can exceed the **purchase** price.",
      "Ending the lease early may bring **penalties**.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Issuing shares",
    [
      "Raise **permanent capital** by selling shares to new or existing shareholders.",
      "Finance long-term expansion of a **limited company**.",
    ],
    [
      "Share capital does not have to be **repaid**.",
      "Dividends can be **missed** in a bad year, unlike loan interest.",
      "A large sum can be raised, especially by a **public** limited company.",
    ],
    [
      "New shareholders may **dilute** the control of the original owners.",
      "Dividends are expected when **profit** allows, which uses cash.",
      "Issuing shares to the public is **expensive** and is not available to sole traders.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Debentures",
    [
      "Borrow long-term by issuing **loan certificates** that pay a fixed interest.",
      "Raise large sums for a company without issuing **voting** shares.",
    ],
    [
      "Control is not shared because debenture holders usually have **no vote**.",
      "The interest rate is **fixed**, so the cost is known.",
      "Interest is a cost deducted before profit, which can be planned for.",
    ],
    [
      "Interest **must** be paid even when the firm makes a loss.",
      "The loan has to be **repaid** on the agreed date.",
      "Debentures may be **secured** on assets, which can be taken if the firm defaults.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Venture capital",
    [
      "Obtain finance from investors who back **risky but high-growth** businesses.",
      "Fund a new firm that banks consider too **uncertain**.",
    ],
    [
      "Large finance is possible when there is little **security** to offer a bank.",
      "Investors often provide **advice** and contacts as well as money.",
      "Repayment is not like a monthly bank **instalment**.",
    ],
    [
      "The investor takes a **share** of ownership and of future profit.",
      "Founders lose some **control** over decisions.",
      "Investors expect rapid **growth** and may push for a later sale of the business.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Crowdfunding",
    [
      "Raise small sums from **many people**, usually through an online platform.",
      "Finance a new product, with rewards, loans, or **shares** offered in return.",
    ],
    [
      "It can fund a project that **banks** will not support.",
      "The campaign itself **advertises** the product.",
      "Owners can see whether people are willing to **back** the idea.",
    ],
    [
      "The target may **not** be reached, and the idea is then public.",
      "Platforms charge **fees**.",
      "Giving shares or large rewards reduces later **profit** and can complicate ownership.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Microfinance",
    [
      "Provide **small loans** to people who cannot access ordinary banks.",
      "Finance very small start-ups, often in lower-income communities.",
    ],
    [
      "People with no **collateral** can still borrow a small amount.",
      "A loan can buy tools or stock that create an **income**.",
      "Repayments are sized for a **small** business.",
    ],
    [
      "Interest can still be **high** relative to the tiny loan.",
      "The amount is too **small** for a larger business.",
      "Repayment pressure is serious if sales do not start **quickly**.",
    ],
  ),
  n(
    "5",
    "5.1",
    "Government grants",
    [
      "Receive money from **government** that usually does not have to be repaid.",
      "Encourage firms to locate in a region, create **jobs**, or invest in a priority activity.",
    ],
    [
      "Grants do not require **interest** or repayment if the conditions are met.",
      "They reduce the amount the owners must **borrow**.",
      "They can make a location or project **viable**.",
    ],
    [
      "Conditions must be met, such as creating a set number of **jobs**.",
      "Applications take **time** and may be refused.",
      "The grant is often too **small** to fund the whole project.",
    ],
  ),

  // ——— 5.2 ———
  n(
    "5",
    "5.2",
    "Cash-flow forecast",
    [
      "Estimate future **cash inflows**, **cash outflows**, and the closing bank balance month by month.",
      "Closing balance = opening balance + **net cash flow**.",
    ],
    [
      "A negative balance is seen **before** it happens, so an overdraft can be arranged in time.",
      "Managers can test the cash effect of a new **loan**, asset purchase, or fall in sales.",
      "Banks often require a forecast before they will **lend**.",
    ],
    [
      "It is a **forecast**, so sales and costs can differ from the plan.",
      "It does not measure **profit**. A firm can be profitable and still run out of cash.",
      "Preparing it takes time, and an outdated forecast gives false **confidence**.",
    ],
  ),
  n(
    "5",
    "5.2",
    "Shortening credit given to customers",
    [
      "Ask trade customers to pay **sooner**.",
      "Bring cash inflows forward.",
    ],
    [
      "Cash arrives **earlier**, which can prevent an overdraft.",
      "Less money is at risk if a customer later **fails**.",
      "The firm may offer a small discount and still improve **cash**.",
    ],
    [
      "Customers may buy from a rival who still offers **longer** credit.",
      "Chasing payment takes **staff time** and can harm the relationship.",
      "Discounts for quick payment reduce **revenue**.",
    ],
  ),
  n(
    "5",
    "5.2",
    "Delaying payment to suppliers",
    [
      "Take longer to pay **trade payables**.",
      "Keep cash in the business for longer.",
    ],
    [
      "Cash outflows are **postponed**, which can cover a short gap.",
      "No bank **interest** is paid if suppliers allow the extra time.",
      "It uses finance the business already has access to through **trade credit**.",
    ],
    [
      "Suppliers may refuse further **deliveries** or demand cash in advance.",
      "Discounts for prompt payment are **lost**.",
      "The firm’s reputation as a **payer** suffers, and interest could be charged on overdue bills.",
    ],
  ),
  n(
    "5",
    "5.2",
    "Cutting inventory levels",
    [
      "Hold less **stock** so less cash is tied up in materials and finished goods.",
      "Improve **working capital**.",
    ],
    [
      "Cash is released from the **storeroom**.",
      "Storage costs and the risk of obsolete stock **fall**.",
      "Managers look more carefully at what is really **needed**.",
    ],
    [
      "The firm may run out and lose **sales** or stop production.",
      "Smaller orders may lose **bulk discounts**.",
      "Frequent ordering adds **administration** and delivery cost.",
    ],
  ),

  // ——— 5.3 ———
  n(
    "5",
    "5.3",
    "Income statement",
    [
      "Report **revenue**, cost of sales, **gross profit**, expenses, and **profit** for a period.",
      "Show owners, lenders, and managers whether the business made a surplus.",
    ],
    [
      "Profit can be compared with last year and with **rivals**.",
      "Gross profit and profit show whether the problem is the **cost of sales** or the overheads.",
      "Managers can decide how much **profit** to retain.",
    ],
    [
      "Profit is not the same as the **cash** balance.",
      "The statement looks **backward**, so it does not show next year’s result.",
      "Figures can be affected by accounting choices, and one good year may hide a weak **trend**.",
    ],
  ),

  // ——— 5.4 ———
  n(
    "5",
    "5.4",
    "Statement of financial position",
    [
      "List **assets**, **liabilities**, and owners’ equity on one date.",
      "Show where finance came from and how it is **used**. Working capital = current assets − current liabilities.",
    ],
    [
      "Users can see if the business can pay **short-term** debts.",
      "The size of loans compared with share capital shows **risk**.",
      "Non-current assets show the scale of the firm’s **long-term** resources.",
    ],
    [
      "It is a picture of **one day**, which may not be typical.",
      "Asset values may not equal what they would sell for **today**.",
      "Important strengths, such as staff skill or brand reputation, may not appear as a **number**.",
    ],
  ),

  // ——— 5.5 ———
  n(
    "5",
    "5.5",
    "Gross profit margin",
    [
      "Measure gross profit as a **percentage of revenue**.",
      "Gross profit margin = **gross profit ÷ revenue × 100**.",
    ],
    [
      "It shows how much of each sale is left after **cost of sales**.",
      "A fall points to higher material costs, more **waste**, or lower selling prices.",
      "It can be compared over **time** and with similar firms.",
    ],
    [
      "It ignores **expenses** such as wages of office staff, rent, and marketing.",
      "A high margin does not mean high **cash** or a safe liquidity position.",
      "Different industries have different normal margins, so a raw number can **mislead**.",
    ],
  ),
  n(
    "5",
    "5.5",
    "Profit margin",
    [
      "Measure **profit for the year** as a percentage of revenue.",
      "Profit margin = **profit ÷ revenue × 100**. This is the margin after expenses.",
    ],
    [
      "It shows how much of each sale is left after **all** operating costs.",
      "Compared with the gross margin, it reveals whether **overheads** are too high.",
      "Owners can judge if revenue is turning into **profit**.",
    ],
    [
      "A rising margin can still mean falling **profit** if sales have collapsed.",
      "One-off items can distort a single **year**.",
      "It says nothing about **liquidity** or how much capital was used.",
    ],
  ),
  n(
    "5",
    "5.5",
    "Return on capital employed",
    [
      "Measure profit compared with the **long-term capital** used in the business.",
      "ROCE = **profit ÷ capital employed × 100**. Capital employed is shareholders’ funds plus non-current liabilities.",
    ],
    [
      "Owners see the **return** earned on the capital invested.",
      "It can be compared with **interest rates** and with other firms.",
      "A falling ROCE warns that extra capital is not earning enough **profit**.",
    ],
    [
      "Capital employed is valued from the **accounts**, which may not match market value.",
      "A high ROCE from very old assets may not be **repeatable**.",
      "Profit can be increased for one year in ways that hurt the **long term**.",
    ],
  ),
  n(
    "5",
    "5.5",
    "Current ratio",
    [
      "Compare **current assets** with **current liabilities**.",
      "Current ratio = current assets ÷ current liabilities. It tests the ability to pay short-term debts.",
    ],
    [
      "A ratio around **1.5 to 2** often suggests enough cover, depending on the industry.",
      "A falling trend warns of a possible **cash** problem.",
      "It is simple to calculate from the **statement of financial position**.",
    ],
    [
      "Inventory is included even though it may be **hard to sell** quickly.",
      "A very high ratio can mean too much **cash** or stock is sitting idle.",
      "The figure is for one **date** and can be window-dressed.",
    ],
  ),
  n(
    "5",
    "5.5",
    "Acid test ratio",
    [
      "Test liquidity **without inventory**.",
      "Acid test = **(current assets − inventory) ÷ current liabilities**.",
    ],
    [
      "It shows whether debts can be paid from **cash and receivables** alone.",
      "It is stricter than the **current ratio** for firms that hold a lot of stock.",
      "A result near **1** often suggests short-term cover, depending on the business.",
    ],
    [
      "Receivables may not be **collected** on time.",
      "A low ratio is less worrying if the firm sells for **cash** and stocks turn over very fast.",
      "Like all ratios, it is historical and can be arranged to look better on **one day**.",
    ],
  ),
  n(
    "5",
    "5.5",
    "Limits of accounts and ratios",
    [
      "Remind users that ratios describe the **past** and only what is measured in money.",
      "Stop a decision being based on one **number**.",
    ],
    [
      "Comparing several years and several **ratios** is more reliable than one figure.",
      "Knowing the limits pushes managers to look at **customers, staff, and rivals** as well.",
      "Different users can still find the accounts a useful **starting point**.",
    ],
    [
      "Accounts do not show **morale**, brand strength, or a new competitor.",
      "Different accounting policies make firms hard to **compare**.",
      "Figures can be **window-dressed** near the year end, and inflation makes old asset values unrealistic.",
    ],
  ),

  // ——— 6.1 ———
  n(
    "6",
    "6.1",
    "Economic boom",
    [
      "A stage of the **business cycle** with high spending, rising output, and low unemployment.",
      "Explain how strong demand affects sales and costs.",
    ],
    [
      "Customers buy more, so **sales** and profit can rise.",
      "It is easier to launch products and raise **prices**.",
      "Low unemployment can make workers feel secure and willing to **spend**.",
    ],
    [
      "Wages and raw-material **prices** often rise.",
      "Skilled labour becomes **scarce**.",
      "Interest rates may be raised to control **inflation**, which then increases borrowing costs.",
    ],
  ),
  n(
    "6",
    "6.1",
    "Recession",
    [
      "A stage when **output falls**, unemployment rises, and customers cut spending.",
      "Force the business to protect cash and review costs.",
    ],
    [
      "Weaker rivals may **leave** the market, so survivors can gain share later.",
      "Some resources, including labour and premises, become **cheaper**.",
      "Firms that planned their **cash** can buy assets at lower prices.",
    ],
    [
      "Sales of non-essential goods **fall**, and profit is squeezed.",
      "Customers pay more **slowly**, so cash flow worsens.",
      "Redundancies may be needed, which harms **morale** and the firm’s image.",
    ],
  ),
  n(
    "6",
    "6.1",
    "Inflation",
    [
      "A general rise in **prices** over time.",
      "Show the effect on costs, selling prices, and the real value of money owed or saved.",
    ],
    [
      "The real value of a **fixed** loan falls over time, which helps existing borrowers.",
      "Firms may raise selling **prices** and increase revenue if customers still buy.",
      "Inventory bought earlier can be sold later at a **higher** price.",
    ],
    [
      "Wages, materials, and rent **cost more**, so profit is squeezed if prices cannot rise as fast.",
      "Customers’ **real income** falls, and they may switch to cheaper rivals.",
      "High inflation makes forecasts and **export** prices uncertain, and savers lose purchasing power.",
    ],
  ),
  n(
    "6",
    "6.1",
    "Unemployment",
    [
      "People who want work cannot find a **job**.",
      "Change both the supply of labour and the demand for goods.",
    ],
    [
      "The firm can recruit more easily and may pay lower **wages**.",
      "Staff are less likely to leave if other **jobs** are scarce.",
      "Training choices widen because more applicants are **available**.",
    ],
    [
      "Unemployed customers spend **less**, especially on non-essential goods.",
      "Areas of high unemployment may bring weaker **demand** for local shops.",
      "Government tax revenue falls, so **tax rates** or spending cuts may follow.",
    ],
  ),
  n(
    "6",
    "6.1",
    "A rise in interest rates",
    [
      "Increase the **cost of borrowing** and the reward for saving.",
      "Monetary policy used to reduce spending and **inflation**.",
    ],
    [
      "Saving becomes more attractive, which can help **banks** gather funds.",
      "Lower demand can ease **cost** pressure and skill shortages.",
      "Firms with no debt are less hurt than **rivals** who borrowed heavily.",
    ],
    [
      "Loan and overdraft **interest** costs rise, which cuts profit.",
      "Customers with mortgages spend less, so **sales** fall, especially of houses, cars, and luxury goods.",
      "Investment in new machines is **postponed** because borrowing costs more.",
    ],
  ),
  n(
    "6",
    "6.1",
    "A fall in interest rates",
    [
      "Make borrowing **cheaper** and saving less rewarding.",
      "Encourage spending and investment.",
    ],
    [
      "Interest on loans and overdrafts **falls**, so profit can rise.",
      "Customers borrow and spend more, which can raise **sales**.",
      "New machinery and expansion become more **affordable**.",
    ],
    [
      "Demand may rise so fast that **inflation** and wage pressure return.",
      "Savers earn less and may cut spending on some **services**.",
      "A very low rate leaves little room to cut further in the next **recession**.",
    ],
  ),
  n(
    "6",
    "6.1",
    "Higher income tax",
    [
      "Take a larger share of households’ **income** as tax.",
      "Reduce disposable income. Fiscal policy can also aim to slow inflation.",
    ],
    [
      "Government has more revenue for **spending** that some firms supply, such as construction.",
      "Lower spending can reduce **inflationary** pressure.",
      "Imported luxury goods may fall first, which can help some **domestic** producers.",
    ],
    [
      "Customers have less **disposable income**, so sales fall.",
      "Workers may demand higher **wages** to protect take-home pay.",
      "Demand for non-essential goods is hit **hardest**.",
    ],
  ),
  n(
    "6",
    "6.1",
    "Higher corporation tax",
    [
      "Tax a larger share of company **profit**.",
      "Raise government revenue from business profits.",
    ],
    [
      "Extra tax revenue can fund grants, roads, or education that help **business** later.",
      "Firms that reinvest allowances wisely may still support **growth**.",
      "The same rate applies to **rivals**, so one firm is not singled out.",
    ],
    [
      "Less **profit** is left for dividends and retained profit.",
      "Expansion and new projects may be **cancelled**.",
      "Foreign investors may choose a country with a **lower** tax rate.",
    ],
  ),
  n(
    "6",
    "6.1",
    "Higher indirect tax",
    [
      "Increase a tax on **spending**, such as a sales tax on goods.",
      "Raise the price paid by **consumers**.",
    ],
    [
      "Government revenue rises if people keep **buying**.",
      "A tax on a harmful product can cut its use and fit an **ethical** aim.",
      "Firms selling untaxed substitutes may gain **customers**.",
    ],
    [
      "The higher shop price reduces **quantity** demanded.",
      "If the firm absorbs the tax instead, its **profit** margin falls.",
      "Low-income customers are often hit **hardest**, and sales of taxed goods suffer.",
    ],
  ),
  n(
    "6",
    "6.1",
    "An increase in government spending",
    [
      "Government buys more goods and services or funds more **projects**.",
      "Inject demand into the economy.",
    ],
    [
      "Firms that supply government, such as builders and IT firms, gain **orders**.",
      "More public-sector jobs can raise local **spending**.",
      "Better roads, ports, or education cut business **costs** over time.",
    ],
    [
      "The spending may be paid for by higher **taxes** later.",
      "Extra demand can cause **inflation** if the economy is already at full capacity.",
      "Firms outside the favoured projects may see **no** benefit.",
    ],
  ),

  // ——— 6.2 ———
  n(
    "6",
    "6.2",
    "Ethical business decisions",
    [
      "Choose actions that are **fair and honest**, even when a legal but harmful option would raise profit.",
      "Examples include fair pay, safe products, honest adverts, and refusing child labour.",
    ],
    [
      "Customers and workers who share those values stay **loyal**.",
      "The firm avoids fines, boycotts, and **bad publicity**.",
      "Ethical suppliers and investors may prefer to deal with the **firm**.",
    ],
    [
      "Fair wages, safer materials, or rejecting a cheap supplier raise **costs**.",
      "Prices may be higher than a less ethical **rival**.",
      "Judging what is ethical differs between **countries** and stakeholders.",
    ],
  ),
  n(
    "6",
    "6.2",
    "Pressure group campaigns",
    [
      "Organised groups try to change business behaviour on issues such as **pollution**, animal testing, or low pay.",
      "They use publicity, protests, and **boycotts**.",
    ],
    [
      "Listening early can prevent a **boycott** and improve methods.",
      "A visible change can be used in **promotion** if it is genuine.",
      "The campaign may reveal a risk the firm had **ignored**.",
    ],
    [
      "Public criticism damages **sales** and the brand even before any law changes.",
      "Changing processes to satisfy the group **costs** money.",
      "A group may demand more than the firm can **afford**, and publicity is hard to control.",
    ],
  ),
  n(
    "6",
    "6.2",
    "Environmentally friendly methods",
    [
      "Cut **external costs** such as pollution, waste, and heavy use of energy.",
      "Examples include recycling, less packaging, renewable energy, and cleaner transport.",
    ],
    [
      "Energy and material **waste** fall, which can lower costs after the change.",
      "Customers who prefer green products may pay a **premium** or stay loyal.",
      "The firm is better placed if **laws** on pollution become stricter.",
    ],
    [
      "New equipment and cleaner materials need **capital** and may raise unit cost at first.",
      "Some customers will not pay more for a **greener** product.",
      "Claims that are exaggerated are attacked as **greenwashing** and harm trust.",
    ],
  ),

  // ——— 6.3 ———
  n(
    "6",
    "6.3",
    "Globalisation for a business",
    [
      "Trade, produce, and compete across **countries** as markets and supply chains join up.",
      "Use easier travel, the internet, and fewer barriers to buy and sell **worldwide**.",
    ],
    [
      "The firm can buy cheaper materials and reach many more **customers**.",
      "Producing in several countries spreads **risk** and can cut costs.",
      "Ideas and technology spread **faster**.",
    ],
    [
      "Foreign rivals can enter the home market and cut **sales**.",
      "The firm depends on distant **suppliers** and exchange rates.",
      "A problem in one country, such as a political crisis, disrupts the whole **chain**.",
    ],
  ),
  n(
    "6",
    "6.3",
    "A multinational in the host country",
    [
      "A company that produces in **more than one country** opens operations in a host country.",
      "The host country judges the effect on jobs, tax, skills, and local **firms**.",
    ],
    [
      "The multinational creates **jobs** and may train local workers.",
      "It pays **tax**, buys some local supplies, and brings new **technology**.",
      "Extra output and exports can help the country’s **economy**.",
    ],
    [
      "Profits may be sent **back** to the home country.",
      "Local firms may be forced **out** of business.",
      "The multinational may pressure government over **tax** and laws, and it can leave if costs rise.",
    ],
  ),
  n(
    "6",
    "6.3",
    "Tariffs",
    [
      "A **tax on imports** that makes foreign goods more expensive.",
      "Protect domestic firms or raise **revenue**.",
    ],
    [
      "Home producers face less **price** pressure from imports.",
      "Government collects **tax** revenue.",
      "A new or struggling industry gets time to become **competitive**.",
    ],
    [
      "Imported materials cost domestic firms **more**.",
      "Consumers pay **higher** prices and have less choice.",
      "Other countries may answer with their **own** tariffs, which hurts exporters.",
    ],
  ),
  n(
    "6",
    "6.3",
    "Quotas",
    [
      "A **physical limit** on the quantity of a good that may be imported.",
      "Reduce the volume of foreign competition.",
    ],
    [
      "Domestic producers sell more because imports cannot exceed the **limit**.",
      "The industry has time to improve its **efficiency**.",
      "The effect on quantity is more **certain** than with a tariff.",
    ],
    [
      "Prices often **rise** because supply is restricted.",
      "Consumers have less **choice**.",
      "Importers and foreign producers lose sales, and **retaliation** is possible. Quotas also do not raise tax in the way a tariff does.",
    ],
  ),
  n(
    "6",
    "6.3",
    "Appreciation of the currency",
    [
      "The currency’s exchange rate **rises**, so one unit buys more foreign currency.",
      "Imports become cheaper and exports become more expensive for foreign buyers.",
    ],
    [
      "Imported materials and components cost **less**, which can lower unit cost.",
      "Firms and consumers can buy foreign goods and foreign **travel** more cheaply.",
      "Inflation pressure may **ease** because import prices fall.",
    ],
    [
      "Exports become **dearer** abroad, so export sales may fall.",
      "Home firms face cheaper **import** competition.",
      "A firm that earns revenue abroad but pays costs at home sees the value of that revenue **fall**.",
    ],
  ),
  n(
    "6",
    "6.3",
    "Depreciation of the currency",
    [
      "The currency’s exchange rate **falls**, so one unit buys less foreign currency.",
      "Exports become cheaper abroad and imports become more expensive.",
    ],
    [
      "Exports are **cheaper** for foreign buyers, so sales abroad can rise.",
      "Imported rival goods become **dearer**, which helps domestic firms.",
      "The value of foreign earnings rises when converted **back** into home currency.",
    ],
    [
      "Imported materials and energy cost **more**, so costs and prices may rise.",
      "Higher import prices can cause **inflation**.",
      "Firms that depend on foreign components become less **competitive** if they cannot switch supplier.",
    ],
  ),
];
