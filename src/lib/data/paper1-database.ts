// CIE Cambridge 0264 / 0450 Paper 1 Authentic Database (Section 1 and Section 2)
// 40 Comprehensive Scenario Sets (20 Unit 1, 20 Unit 2) with 160 verified questions (2m, 4m, 6m, 8m)

export interface Paper1MarkScheme {
  knowledge_max_2?: string[];
  application_max_2?: string[];
  analysis_max_2?: string[];
  evaluation_max_2?: string[];
}

export interface Paper1DeterministicRules {
  if_app_words_missing?: string;
  if_no_eval_word?: string;
}

export interface Paper1QwenMarkingKeys {
  valid_app_words: string[];
  deterministic_rules?: Paper1DeterministicRules;
}

export interface Paper1Question {
  part: "a" | "b" | "c" | "d";
  mark_value: 2 | 4 | 6 | 8;
  question_text: string;
  model_answer: string;
  mark_scheme: Paper1MarkScheme;
  qwen_marking_keys: Paper1QwenMarkingKeys;
}

export interface Paper1ScenarioSet {
  scenario_id: string;
  unit: string;
  scenario_stem: string;
  questions: Paper1Question[];
}

export const PAPER1_DATABASE: Paper1ScenarioSet[] = [
  {
    "scenario_id": "P1_U1_SET_01",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "TimberCraft is a primary sector forestry business founded 8 years ago by Marcus Vance. Based in Country X, TimberCraft employs 35 full-time loggers to fell timber and supply raw logs to construction firms. Over the past three years, Country X has experienced rapid industrialization, with the secondary and tertiary sectors growing while the primary sector contracts.\n\nTo capture higher added value, Marcus is planning a $250,000 expansion to build a processing mill that turns raw logs into pre-cut wooden beams for house builders. To fund this, Marcus is considering converting TimberCraft from a sole trader into a Private Limited Company (LTD) by selling shares to family members. However, local environmental pressure groups are protesting against increased tree felling, creating conflicts between Marcus's profit objectives and the local community's social objectives.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'factors of production'.",
        "model_answer": "The resources that a business needs to produce goods or services, consisting of land, labor, capital, and enterprise [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "resources needed to produce goods/services",
            "land, labor, capital, enterprise"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why Country X's economy might be experiencing a shift from the primary sector to the secondary sector.",
        "model_answer": "Reason 1: Industrialization and technological growth [k], allowing higher efficiency when turning raw logs into processed products [app]. Reason 2: Higher profit potential and added value [k], as selling pre-cut wooden beams yields greater revenue than selling raw timber [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "industrialization/technology growth",
            "higher value added/profit potential"
          ],
          "application_max_2": [
            "timber",
            "wooden beams",
            "raw logs",
            "processing mill",
            "35 loggers"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "timber",
            "logs",
            "beams",
            "processing",
            "mill",
            "construction",
            "loggers",
            "primary sector"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to TimberCraft of using division of labor in its new processing mill.",
        "model_answer": "Benefit 1: Increased worker speed and operational efficiency [k], as employees specialize solely in operating automated log-cutting machinery [app], which increases output per hour [an]. Benefit 2: Reduced training time and costs [k], since loggers only need to master one specific task in processing timber into beams [app], lowering operational errors and unit production costs [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "increased speed/efficiency",
            "reduced training time/costs"
          ],
          "application_max_2": [
            "log-cutting machinery",
            "processing mill",
            "loggers",
            "raw logs",
            "wooden beams"
          ],
          "analysis_max_2": [
            "increases output per hour",
            "lowers unit production costs"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "log-cutting",
            "machinery",
            "mill",
            "loggers",
            "timber",
            "beams",
            "logs",
            "processing"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think the advantages to TimberCraft of converting into a Private Limited Company are greater than the disadvantages? Justify your answer.",
        "model_answer": "An advantage is gaining limited liability protection [k], which safeguards personal assets if the $250,000 processing mill expansion fails [app], significantly reducing personal financial risk [an]. A disadvantage is the legal incorporation fees and administrative formalities [k], which increase initial startup expenses [app] and delay setting up the timber processing operations [an]. Overall, the advantages are greater because investing $250,000 in industrial sawmill machinery carries substantial financial risk [eval], making limited liability essential to safeguard personal wealth when expanding [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "limited liability/asset protection",
            "legal incorporation costs/formalities"
          ],
          "application_max_2": [
            "$250,000",
            "processing mill",
            "sawmill machinery",
            "primary sector"
          ],
          "analysis_max_2": [
            "reduces personal financial risk",
            "increases initial expenses/delays operations"
          ],
          "evaluation_max_2": [
            "weighs asset protection against legal costs in expansion context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "mill",
            "$250,000",
            "timber",
            "processing",
            "loggers",
            "primary sector",
            "sawmill"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_02",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "Artisan Bakes is a bakery business operating for 5 years as a partnership owned by Elena and Sophia. Located in a busy town center, Artisan Bakes employs 8 skilled bakers to produce hand-crafted sourdough bread and fresh pastries. The business generates $180,000 in annual sales revenue, but rising organic flour costs have significantly reduced profit margins over the past year.\n\nElena and Sophia want to expand by opening a second retail shop costing $90,000. To secure a commercial bank loan for this expansion, they must present a comprehensive business plan to lenders. However, Sophia prefers internal organic growth by expanding their existing bakery kitchen, whereas Elena advocates taking over a nearby struggling cafe through horizontal integration. The partners face a crucial strategic decision regarding their growth strategy while managing limited financial capital.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Identify two key elements contained within a business plan.",
        "model_answer": "1. Financial forecasts / cash flow forecast [1].\n2. Marketing strategies / market research data [1].",
        "mark_scheme": {
          "knowledge_max_2": [
            "executive summary/overview",
            "business objectives",
            "financial forecasts/cash flow",
            "market research/marketing strategy",
            "operations/resources",
            "human resources/people"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why preparing a business plan is important to Artisan Bakes when applying for finance.",
        "model_answer": "Reason 1: Helps convince commercial banks to approve loan funding [k] by proving that $180,000 in revenue can cover the $90,000 expansion cost [app]. Reason 2: Helps clarify business objectives and targets [k] to manage rising organic flour expenses and ensure loan repayments are met on time [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "helps convince lenders/banks to provide finance",
            "helps clarify objectives/guides decision making"
          ],
          "application_max_2": [
            "$180,000",
            "$90,000",
            "organic flour",
            "bakers",
            "sourdough bread",
            "pastries"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "flour",
            "bakery",
            "$90,000",
            "$180,000",
            "sourdough",
            "bread",
            "pastries",
            "bakers"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two ways Artisan Bakes could increase the added value of its products.",
        "model_answer": "Way 1: Creating an attractive, premium packaging design [k] for hand-crafted sourdough bread and pastries [app], allowing the bakery to charge higher retail prices to customers [an]. Way 2: Establishing a strong, recognized high-quality brand image [k] emphasizing locally sourced organic flour ingredients [app], which increases customer willingness to pay and improves profit margins [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "improved packaging design",
            "building a strong brand image/reputation"
          ],
          "application_max_2": [
            "sourdough bread",
            "pastries",
            "organic flour",
            "hand-crafted",
            "bakery"
          ],
          "analysis_max_2": [
            "allows charging higher prices",
            "increases willingness to pay/improves profit margins"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "sourdough",
            "bread",
            "pastries",
            "organic",
            "flour",
            "bakery",
            "hand-crafted"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think the advantages to Artisan Bakes of expanding through horizontal integration are greater than expanding through internal growth? Justify your answer.",
        "model_answer": "Horizontal integration by buying a rival cafe immediately removes a competitor [k], giving the 8 skilled bakers direct access to an established customer base [app] and rapidly increasing market share [an]. However, taking over another business involves higher acquisition costs than $90,000 [k] and risks cultural clashes between bakery and cafe staff [app], leading to poor coordination [an]. Overall, horizontal integration offers greater advantages because acquiring an existing town-center cafe location avoids startup delays [eval], making it easier to generate immediate sales revenue to repay the bank expansion loan [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "removes direct competitor/increases market share",
            "higher acquisition costs/cultural clashes"
          ],
          "application_max_2": [
            "cafe",
            "8 skilled bakers",
            "$90,000",
            "town center",
            "sourdough"
          ],
          "analysis_max_2": [
            "rapidly increases market share",
            "causes poor coordination/diseconomies of scale"
          ],
          "evaluation_max_2": [
            "weighs immediate revenue against integration risks in retail context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "cafe",
            "bakers",
            "$90,000",
            "bakery",
            "sourdough",
            "town center"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_03",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "Solis Energy Solutions is a private limited company (LTD) that has provided solar panel installation and maintenance services for 6 years. The business employs 42 certified technicians and has total capital employed of $1.2 million. Solis operates primarily in the private sector, serving commercial and residential property owners across the region.\n\nRecently, the local municipal government invited tenders for a $400,000 public sector contract to install solar systems across fifteen state schools. Managing Director Priya Patel is eager to bid for this contract to secure rapid business growth and guaranteed long-term revenue. However, private shareholders are concerned that bidding a low price to beat commercial competitors will reduce profit margins and lower annual dividend payouts, highlighting a clear conflict between shareholder return objectives and public sector growth ambitions.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'public sector'.",
        "model_answer": "The part of the economy owned and controlled by the government or state to provide services to the public [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "owned/controlled by government/state",
            "provides goods/services to citizens/public"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Outline two methods that could be used to measure the size of Solis Energy Solutions.",
        "model_answer": "Method 1: Number of employees [k], as Solis employs 42 certified technicians [app]. Method 2: Capital employed [k], as Solis has total capital invested amounting to $1.2 million [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "number of employees",
            "capital employed",
            "value of output/sales",
            "volume of output"
          ],
          "application_max_2": [
            "42 certified technicians",
            "$1.2 million",
            "$400,000",
            "solar panel installation"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "technicians",
            "42",
            "$1.2 million",
            "$400,000",
            "solar",
            "installations"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two differences in objectives between private sector businesses and public sector organizations.",
        "model_answer": "Difference 1: Private sector businesses focus on maximizing financial profit [k] to pay dividends to solar company shareholders [app], whereas public sector organizations focus on providing affordable essential services to society [an]. Difference 2: Private sector businesses aim for market growth and competitive share [k] among commercial solar installers [app], while public sector organizations aim to satisfy community social welfare targets within public budgets [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "profit maximization vs public service provision",
            "market growth vs social welfare/budget targets"
          ],
          "application_max_2": [
            "shareholders",
            "commercial solar installers",
            "state schools",
            "solar systems"
          ],
          "analysis_max_2": [
            "enables dividend payments to private owners",
            "ensures affordable service delivery to citizens"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "shareholders",
            "solar",
            "installers",
            "schools",
            "commercial",
            "residential"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think Solis Energy Solutions should bid for the $400,000 municipal contract? Justify your answer by considering shareholder objectives and business growth.",
        "model_answer": "Bidding for the $400,000 state school tender supports business growth objectives [k], providing steady work for the 42 certified technicians [app] and guaranteeing predictable cash inflows over time [an]. However, offering a discounted bid price reduces overall profit margins [k] on solar panel installations [app], which lowers net profits available for annual shareholder dividends [an]. Overall, Solis should bid for the contract because securing a major government contract enhances commercial reputation and long-term financial stability [eval], outweighing the short-term reduction in dividend payouts [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "guaranteed long-term revenue/growth",
            "lower profit margins/reduced shareholder dividends"
          ],
          "application_max_2": [
            "$400,000 contract",
            "state schools",
            "42 technicians",
            "solar panel installation"
          ],
          "analysis_max_2": [
            "guarantees long-term cash inflows",
            "reduces funds available for owner dividend payouts"
          ],
          "evaluation_max_2": [
            "weighs stable public revenue against reduced short-term profit margins"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$400,000",
            "schools",
            "technicians",
            "42",
            "solar",
            "installation",
            "state"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_04",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "EcoWash Solutions is a social enterprise founded 3 years ago by Omar Hassan to provide eco-friendly, waterless car detailing services. The business employs 12 previously unemployed young people, providing them with structured vocational skills, professional training, and steady living wages. EcoWash received an initial $80,000 start-up grant from the national government and currently generates $210,000 in annual output value.\n\nRather than maximizing financial profits for private owners, EcoWash reinvests 80% of its surplus financial returns into expanded job training facilities and local community environmental projects. Demand for eco-friendly car care is growing rapidly in the primary and tertiary sectors, but Omar faces an operational dilemma: whether to allocate limited cash reserves toward purchasing advanced automated washing equipment or hiring five additional trainees to satisfy its core social objectives and business plan targets.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'social enterprise'.",
        "model_answer": "A business with social or environmental objectives that reinvests most of its profits back into the business or community rather than paying shareholders [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "has social/environmental objectives",
            "reinvests profits into community/business rather than private owners"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two ways the national government might support business start-ups like EcoWash Solutions.",
        "model_answer": "Way 1: Providing non-repayable start-up grants [k], such as the initial $80,000 funding provided to start operations [app]. Way 2: Offering subsidized vocational training schemes [k] to help train the 12 previously unemployed young detailing staff [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "providing start-up financial grants/low-cost loans",
            "offering business advice/training schemes"
          ],
          "application_max_2": [
            "$80,000 grant",
            "12 unemployed young people",
            "waterless car detailing",
            "trainees"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$80,000",
            "grant",
            "car detailing",
            "waterless",
            "12",
            "unemployed",
            "trainees"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to EcoWash Solutions of having clear business objectives.",
        "model_answer": "Benefit 1: Provides focus and clear direction for operational management decisions [k] when allocating $210,000 in annual output funds between machinery and social projects [app], reducing strategic mistakes [an]. Benefit 2: Increases employee motivation and commitment [k] among the 12 young detailing workers [app], improving service quality and operational productivity [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "guides decision making/provides direction",
            "motivates workers/improves productivity"
          ],
          "application_max_2": [
            "$210,000 output",
            "12 young workers",
            "car detailing",
            "reinvests 80%"
          ],
          "analysis_max_2": [
            "reduces strategic mistakes",
            "improves operational productivity/service quality"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$210,000",
            "12",
            "detailing",
            "car",
            "reinvests",
            "waterless",
            "training"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think EcoWash Solutions should allocate its surplus capital to purchase automated washing equipment or hire five additional trainees? Justify your answer.",
        "model_answer": "Purchasing automated washing equipment improves operational efficiency [k] and allows faster waterless car detailing [app], increasing total annual revenue beyond $210,000 [an]. However, hiring five additional young trainees directly fulfills social objectives [k] by reducing local youth unemployment [app], satisfying core stakeholder targets [an]. Overall, EcoWash should choose hiring trainees because as a social enterprise, creating youth employment is its primary reason for existing [eval], making social impact more important than maximizing operational profit margins through automation [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "increases operational efficiency/revenue",
            "directly fulfills social/environmental objectives"
          ],
          "application_max_2": [
            "automated washing equipment",
            "five additional trainees",
            "waterless car detailing",
            "social enterprise"
          ],
          "analysis_max_2": [
            "increases sales revenue potential",
            "satisfies core social targets/reduces local unemployment"
          ],
          "evaluation_max_2": [
            "weighs social impact against operational profit efficiency in social enterprise context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "automated",
            "equipment",
            "trainees",
            "detailing",
            "waterless",
            "car",
            "$210,000",
            "social enterprise"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_05",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "SwiftBite Express is a fast-food delivery franchise operated by franchisee David Chen for 2 years under a master agreement with SpeedEats Corp. SwiftBite employs 15 motorcycle delivery drivers and generates $350,000 in annual sales revenue delivering hot prepared meals to suburban households. To acquire the franchise, David paid an initial startup fee of $60,000 and must pay SpeedEats an ongoing royalty fee of 5% on gross revenue.\n\nWhile the recognized global brand name helps attract local customers, David is struggling with high fuel costs and strict operational rules imposed by SpeedEats, which restrict him from modifying meal menus or delivery pricing. David is evaluating whether the customer demand and marketing support of a franchise system outweigh the high ongoing royalty fees and reduced entrepreneurial independence.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'franchise'.",
        "model_answer": "A business system where a franchisor grants a franchisee the license to trade using its brand name, logo, and business model in exchange for fees [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "license to trade using established brand/logo/model",
            "in exchange for initial fee/ongoing royalties"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two disadvantages to David Chen of operating SwiftBite Express as a franchisee.",
        "model_answer": "Disadvantage 1: High ongoing royalty costs [k], as paying 5% of gross $350,000 revenue reduces net profit margins [app]. Disadvantage 2: Lack of entrepreneurial freedom [k], as strict rules prevent changing meal menus or delivery pricing to cover high fuel expenses [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "ongoing royalty payments/high fees",
            "lack of decision-making freedom/strict operational rules"
          ],
          "application_max_2": [
            "5% royalty fee",
            "$350,000 revenue",
            "$60,000 startup fee",
            "meal menus",
            "delivery pricing",
            "fuel costs"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "5%",
            "royalty",
            "$350,000",
            "$60,000",
            "menus",
            "pricing",
            "fuel",
            "motorcycle",
            "drivers"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two reasons why new business start-ups like fast-food delivery services might fail.",
        "model_answer": "Reason 1: Poor cash flow management and liquidity shortages [k] caused by high initial $60,000 franchisee fees and rising fuel operating costs [app], leaving insufficient cash to pay driver wages [an]. Reason 2: Intense local market competition [k] from rival suburban meal delivery apps [app], which lowers customer order volume and total sales revenue [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "poor cash flow management/liquidity issues",
            "intense market competition/lack of demand"
          ],
          "application_max_2": [
            "$60,000 franchisee fee",
            "fuel costs",
            "15 motorcycle drivers",
            "suburban meal delivery"
          ],
          "analysis_max_2": [
            "leaves insufficient cash for operating expenses",
            "lowers order volumes and sales revenue"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$60,000",
            "fuel",
            "drivers",
            "motorcycle",
            "delivery",
            "meals",
            "suburban"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think the advantages of operating a franchise are greater than the disadvantages for a fast-food delivery business? Justify your answer.",
        "model_answer": "An advantage is trading under a recognized global brand name [k], which attracts household customers and generates $350,000 in sales revenue [app] with lower initial marketing risks [an]. A disadvantage is paying a 5% royalty fee and an initial $60,000 fee [k], which significantly increases cash outflows for 15 delivery drivers [app] and lowers profit margins [an]. Overall, the advantages are greater for a new fast-food business because brand recognition provides immediate customer trust [eval], which protects against early business failure in a competitive delivery market [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "recognized brand image/lower failure risk",
            "high initial/ongoing fees and restricted freedom"
          ],
          "application_max_2": [
            "$350,000 sales revenue",
            "5% royalty fee",
            "$60,000 fee",
            "15 delivery drivers",
            "fast-food"
          ],
          "analysis_max_2": [
            "reduces marketing risk/attracts customers",
            "increases cash outflows/lowers net profits"
          ],
          "evaluation_max_2": [
            "weighs brand trust against continuous royalty fees in competitive delivery context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$350,000",
            "5%",
            "$60,000",
            "drivers",
            "delivery",
            "fast-food",
            "meals",
            "franchise"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_06",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "Apex Precision Engineering is a joint venture established 4 years ago between TechAuto Inc and LocalMetals Corp. The enterprise employs 65 factory workers to manufacture specialized steel components for automobile assembly plants, generating $1.5 million in annual output value. Both parent companies contributed $250,000 in financial capital, sharing ownership, risks, and strategic management control equally on a 50/50 basis.\n\nApex is experiencing rapid demand growth in the secondary sector, but faces severe factory capacity constraints. Managing directors from both parent firms are debating how to expand production scale. TechAuto wants to invest $400,000 in automated robotic machinery to increase factory output efficiency, while LocalMetals prefers hiring 20 additional assembly line workers. Disagreements over capital expenditure and strategic direction are causing serious management conflicts and operational delays.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'joint venture'.",
        "model_answer": "An agreement where two or more businesses start a joint project together, sharing capital, risks, control, and profits [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "agreement between two or more businesses to work together",
            "sharing capital, risks, management, and profits"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two advantages to TechAuto Inc and LocalMetals Corp of forming a joint venture.",
        "model_answer": "Advantage 1: Shared financial capital risk [k], as both firms split the initial $250,000 investment equally [app]. Advantage 2: Combining complementary expertise [k], combining automotive engineering designs with local factory manufacturing of steel components [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "shared financial risk/capital outlay",
            "combining complementary knowledge/resources"
          ],
          "application_max_2": [
            "$250,000 investment",
            "steel components",
            "automobile assembly plants",
            "65 factory workers"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$250,000",
            "steel",
            "components",
            "automobile",
            "factory",
            "assembly",
            "65"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two problems linked to business growth that Apex Precision Engineering might experience.",
        "model_answer": "Problem 1: Management conflicts and communication breakdowns [k] between 50/50 joint venture partners over investing $400,000 in robotics versus hiring 20 workers [app], causing decision-making delays [an]. Problem 2: Financial strain and cash flow deficits [k] from purchasing heavy factory machinery beyond current $1.5 million output revenue [app], raising short-term liquidity risks [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "management/coordination conflict",
            "cash flow/financial expansion strain"
          ],
          "application_max_2": [
            "$400,000 robotics",
            "20 additional workers",
            "$1.5 million output",
            "steel components"
          ],
          "analysis_max_2": [
            "delays strategic decisions",
            "increases short-term liquidity/cash deficits"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$400,000",
            "robotics",
            "20",
            "workers",
            "$1.5 million",
            "components",
            "steel",
            "factory"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think Apex Precision Engineering should expand capacity by investing $400,000 in automated machinery or by hiring 20 assembly line workers? Justify your answer.",
        "model_answer": "Investing $400,000 in automated machinery increases capital intensity and long-term production efficiency [k], significantly raising factory component output beyond $1.5 million [app] while lowering unit labor costs [an]. On the other hand, hiring 20 assembly line workers requires lower initial capital outlay [k] to support existing 65 factory staff [app], avoiding immediate heavy debt burdens [an]. Overall, investing in automated machinery is the superior choice because producing automobile steel components requires high precision and scale [eval], where automation lowers defect rates and provides sustainable long-term cost benefits [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "higher efficiency/lower unit costs",
            "lower initial capital cost/greater workforce flexibility"
          ],
          "application_max_2": [
            "$400,000 machinery",
            "20 assembly workers",
            "$1.5 million output",
            "65 factory staff",
            "steel components"
          ],
          "analysis_max_2": [
            "lowers long-term unit production costs",
            "prevents immediate liquidity/debt strain"
          ],
          "evaluation_max_2": [
            "weighs long-term automation efficiency against initial capital outlay in manufacturing context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$400,000",
            "machinery",
            "20",
            "assembly",
            "workers",
            "65",
            "steel",
            "components",
            "automobile"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_07",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "FreshHarvest Farms is a sole trader business owned and operated by Hannah Brooks for 10 years in a rural agricultural region. Employing 6 agricultural workers, FreshHarvest grows organic vegetables and sells them directly to local consumers at farm markets, generating $120,000 in annual sales revenue in the primary economic sector.\n\nA major national supermarket chain has recently offered Hannah a lucrative supply contract worth $150,000 per year, which would require buying new automated harvesting machinery costing $40,000. However, accepting the contract would force Hannah to abandon her direct customer connections and risk over-dependence on a single large corporate buyer. Hannah must weigh the opportunity cost of remaining a small, independent farm business against the financial rewards and substantial operational risks of large-scale commercial expansion.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'opportunity cost'.",
        "model_answer": "The next best alternative foregone when making a decision [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "next best alternative foregone/given up",
            "when choosing one option over another"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why Hannah Brooks might prefer to keep FreshHarvest Farms as a small business.",
        "model_answer": "Reason 1: Maintaining total independence and operational control [k], allowing direct personal relationships with farm market consumers [app]. Reason 2: Managing operational risks and workload [k], avoiding $40,000 debt for machinery and managing 6 workers without administrative stress [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "maintaining independence/control",
            "less workload/managing financial risk"
          ],
          "application_max_2": [
            "farm markets",
            "organic vegetables",
            "$40,000 machinery",
            "6 workers"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "farm",
            "markets",
            "organic",
            "vegetables",
            "$40,000",
            "machinery",
            "6",
            "workers"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two advantages to FreshHarvest Farms of operating in the primary economic sector.",
        "model_answer": "Advantage 1: Direct availability of natural agricultural land resources [k] to cultivate organic vegetables [app], providing essential produce that satisfies basic human consumer needs [an]. Advantage 2: Ability to supply secondary and tertiary buyers [k] like major national supermarket chains [app], securing steady market demand and revenue opportunities [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "access to natural resources/land",
            "supplying essential raw goods/food to other sectors"
          ],
          "application_max_2": [
            "organic vegetables",
            "agricultural land",
            "supermarket chain",
            "$120,000 revenue"
          ],
          "analysis_max_2": [
            "satisfies basic consumer needs",
            "secures steady market demand and sales revenue"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "vegetables",
            "organic",
            "supermarket",
            "agricultural",
            "farm",
            "produce"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think FreshHarvest Farms should accept the $150,000 supermarket supply contract? Justify your answer.",
        "model_answer": "Accepting the supermarket contract significantly increases business growth and sales revenue beyond $120,000 [k], justifying the $40,000 investment in harvesting machinery [app] and raising business profitability [an]. However, the opportunity cost is losing direct farm market customers [k] and becoming dependent on one corporate buyer who could demand price cuts [app], creating extreme risk if the contract is canceled [an]. Overall, FreshHarvest should not accept the contract because over-reliance on a single supermarket buyer creates severe vulnerability for a sole trader [eval], whereas selling directly at farm markets spreads business risk safely across many local buyers [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "higher sales revenue/business growth",
            "over-dependence on single buyer/loss of direct control"
          ],
          "application_max_2": [
            "$150,000 contract",
            "$120,000 revenue",
            "$40,000 machinery",
            "farm markets",
            "sole trader"
          ],
          "analysis_max_2": [
            "increases profit margins and business scale",
            "creates extreme financial vulnerability if contract is lost"
          ],
          "evaluation_max_2": [
            "weighs revenue expansion against customer concentration risk in sole trader context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$150,000",
            "supermarket",
            "$120,000",
            "$40,000",
            "machinery",
            "farm",
            "markets",
            "sole trader"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_08",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "UrbanFit Gyms is a private limited company (LTD) operating 3 commercial fitness centers for 7 years. The company employs 25 personal trainers and fitness instructors, generating $800,000 in total annual sales revenue in the tertiary service sector.\n\nTo achieve market dominance and increase brand awareness, the board of directors is considering a $600,000 takeover of a rival local gym chain operating 2 centers. This horizontal integration would significantly increase UrbanFit's market share and overall customer membership base. However, personal trainers at the rival gym express severe anxiety over potential job redundancies and changes in working conditions. UrbanFit's management must balance its corporate objectives of fast business growth and higher market share against serious internal stakeholder conflicts and the financial risk of taking on additional debt.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'horizontal integration'.",
        "model_answer": "When one business merges with or takes over another business in the same industry at the same stage of production [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "merger/takeover of another firm",
            "same industry and same stage of production"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two stakeholder conflicts that might arise from UrbanFit Gyms taking over the rival gym chain.",
        "model_answer": "Conflict 1: Conflict between directors and rival gym employees [k], as directors target growth while 25 trainers fear job redundancies and worse working terms [app]. Conflict 2: Conflict between shareholders and bank lenders [k], as taking on $600,000 in debt to fund horizontal expansion increases financial insolvency risks [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "directors vs employees (growth vs job security)",
            "shareholders vs lenders (expansion vs debt risk)"
          ],
          "application_max_2": [
            "25 trainers",
            "$600,000 takeover",
            "3 fitness centers",
            "$800,000 revenue"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "trainers",
            "instructors",
            "$600,000",
            "fitness",
            "centers",
            "gym",
            "$800,000"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two advantages to UrbanFit Gyms of achieving business growth.",
        "model_answer": "Advantage 1: Gaining market dominance and higher market share [k] by expanding from 3 to 5 fitness centers [app], allowing higher membership prices [an]. Advantage 2: Benefiting from economies of scale [k] such as purchasing gym equipment in bulk [app], which lowers average operating costs per center [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "higher market share/dominance",
            "economies of scale/lower average costs"
          ],
          "application_max_2": [
            "3 to 5 fitness centers",
            "gym equipment",
            "$800,000 revenue",
            "personal trainers"
          ],
          "analysis_max_2": [
            "allows charging higher prices",
            "lowers average unit/operating costs"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "fitness",
            "centers",
            "gym",
            "equipment",
            "membership",
            "trainers"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think the advantages to UrbanFit Gyms of expanding through horizontal integration are greater than the disadvantages? Justify your answer.",
        "model_answer": "Horizontal integration removes a direct commercial competitor [k], instantly giving UrbanFit 2 additional fitness centers [app] and driving rapid growth in market share [an]. However, a disadvantage is the potential for diseconomies of scale [k] caused by poor communication and demotivated personal trainers facing redundancy [app], which damages customer service quality [an]. Overall, the advantages are greater because acquiring established gym centers immediately expands membership revenue beyond $800,000 [eval], justifying the $600,000 takeover cost far better than building new centers from scratch [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "removes competitor/increases market share",
            "diseconomies of scale/employee demotivation"
          ],
          "application_max_2": [
            "2 additional fitness centers",
            "$800,000 revenue",
            "$600,000 takeover",
            "personal trainers"
          ],
          "analysis_max_2": [
            "drives rapid growth in membership revenue",
            "causes poor communication and lower service quality"
          ],
          "evaluation_max_2": [
            "weighs rapid revenue growth against integration and debt risks in tertiary service context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "centers",
            "gym",
            "$800,000",
            "$600,000",
            "trainers",
            "takeover",
            "fitness"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_09",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "PureDrop Beverages is a partnership founded 4 years ago by Liam and Noah to produce bottled natural mineral water. The business employs 18 factory workers and generates $450,000 in annual output value in the manufacturing sector. PureDrop operates in a highly competitive drinks market dominated by large multinational beverage corporations.\n\nTo scale up production operations and lower unit costs, Liam and Noah have applied for a $100,000 commercial bank loan to install an automated high-speed bottling line. However, the bank requires evidence of strong financial management, as PureDrop experienced severe cash flow shortages last year due to rapid unpaid credit sales to supermarket buyers. The partners must demonstrate key entrepreneurial skills and present a solid business plan to convince lenders that their expansion plans will succeed.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Identify two characteristics of a successful entrepreneur.",
        "model_answer": "1. Risk-taker [1].\n2. Innovative / Creative [1].",
        "mark_scheme": {
          "knowledge_max_2": [
            "risk-taker",
            "innovative/creative",
            "hard-working/determined",
            "self-confident",
            "good communicator/leader",
            "decision-maker"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why PureDrop Beverages might experience business failure during expansion.",
        "model_answer": "Reason 1: Poor cash flow management [k], caused by granting long credit terms to supermarkets while paying 18 factory staff wages [app]. Reason 2: Intense competition from multinational corporations [k], which reduces market demand for bottled mineral water [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "poor cash flow management/liquidity issues",
            "intense competition from larger firms"
          ],
          "application_max_2": [
            "18 factory workers",
            "bottled natural mineral water",
            "supermarkets",
            "multinational beverage corporations"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "bottled",
            "water",
            "mineral",
            "18",
            "factory",
            "supermarkets",
            "beverage"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to PureDrop Beverages of operating as a partnership.",
        "model_answer": "Benefit 1: Shared financial capital contribution [k], allowing two partners to invest funds alongside the $100,000 bank loan [app] to purchase bottling equipment [an]. Benefit 2: Shared management responsibilities and specialization [k], allowing one partner to manage 18 factory staff while the other negotiates supermarket sales [app], improving decision-making efficiency [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "shared capital contribution",
            "shared workload/specialization in management"
          ],
          "application_max_2": [
            "$100,000 bank loan",
            "18 factory staff",
            "supermarket sales",
            "bottling line"
          ],
          "analysis_max_2": [
            "enables purchasing larger assets",
            "improves decision-making efficiency/workload balance"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$100,000",
            "loan",
            "18",
            "factory",
            "supermarket",
            "bottling",
            "water"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think the bank should grant the $100,000 loan to PureDrop Beverages to fund the automated bottling line? Justify your answer.",
        "model_answer": "Granting the $100,000 loan allows PureDrop to install automated bottling machinery [k], increasing output value beyond $450,000 [app] and reducing unit production costs to compete with multinationals [an]. However, lending to PureDrop carries financial risk due to previous severe cash flow shortages [k] caused by unpaid supermarket trade credit [app], increasing default risks on loan repayments [an]. Overall, the bank should grant the loan provided PureDrop submits a business plan demonstrating tighter credit controls [eval], because automation significantly lowers production costs and strengthens long-term business survival [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "enables capital investment/efficiency gains",
            "high default risk due to cash flow problems"
          ],
          "application_max_2": [
            "$100,000 loan",
            "automated bottling line",
            "$450,000 output",
            "supermarket trade credit"
          ],
          "analysis_max_2": [
            "lowers unit costs/increases competitiveness",
            "increases default risk if cash flow is mismanaged"
          ],
          "evaluation_max_2": [
            "weighs repayment default risk against business plan controls and efficiency gains"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$100,000",
            "loan",
            "bottling",
            "line",
            "$450,000",
            "supermarket",
            "credit",
            "water"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_10",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "Nova Tech Solutions is a private limited company (LTD) that has developed specialized inventory management software for retail businesses for 5 years. Nova Tech employs 20 software engineers and generates $950,000 in annual sales revenue operating in the tertiary service sector.\n\nTo fund an ambitious $500,000 international expansion into overseas retail markets, the board of directors is considering converting Nova Tech into a Public Limited Company (PLC) by floating shares on the national stock exchange. While issuing shares to the public provides substantial equity capital without interest charges, existing shareholders fear losing management control and exposing the business to the threat of a hostile takeover by larger technology competitors. The board must evaluate whether public ownership aligns with their strategic objectives.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'tertiary sector'.",
        "model_answer": "The sector of the economy that provides services to consumers and other businesses [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "sector providing services",
            "to consumers or commercial businesses"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why Nova Tech Solutions is classified in the tertiary sector.",
        "model_answer": "Reason 1: It provides intangible commercial services [k] by developing inventory management software for retail stores [app]. Reason 2: It directly supports other tertiary sector retail businesses [k] using 20 specialized software engineers rather than manufacturing physical goods [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "provides intangible services rather than manufacturing goods",
            "supports other commercial businesses/retailers"
          ],
          "application_max_2": [
            "inventory management software",
            "20 software engineers",
            "retail businesses",
            "tertiary service sector"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "software",
            "engineers",
            "20",
            "inventory",
            "retail",
            "services"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two advantages to Nova Tech Solutions of converting from a Private Limited Company (LTD) to a Public Limited Company (PLC).",
        "model_answer": "Advantage 1: Ability to raise large amounts of equity capital from the general public [k] to finance the $500,000 overseas market expansion [app] without incurring interest debt expenses [an]. Advantage 2: Enhanced brand prestige and public profile [k] among international retail clients [app], increasing customer confidence and software sales revenue [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "access to substantial public share capital",
            "enhanced corporate status/prestige"
          ],
          "application_max_2": [
            "$500,000 expansion",
            "overseas retail markets",
            "inventory software"
          ],
          "analysis_max_2": [
            "avoids interest debt expenses",
            "increases customer confidence and global sales"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$500,000",
            "overseas",
            "retail",
            "software",
            "inventory",
            "shares"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think Nova Tech Solutions should convert into a Public Limited Company (PLC) to fund its international expansion? Justify your answer.",
        "model_answer": "Converting to a PLC raises large capital by selling shares on the stock exchange [k], securing the full $500,000 required for overseas expansion [app] without borrowing interest costs [an]. However, a major disadvantage is loss of control [k] as founding shareholders can be outvoted, creating vulnerability to a hostile takeover by tech rivals [app], alongside costly publication of annual financial accounts [an]. Overall, Nova Tech should remain an LTD and seek venture capital instead because avoiding hostile takeovers is critical for a specialized software business [eval], protecting ownership control while expanding internationally [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "raises large capital without interest",
            "risk of loss of control/hostile takeover/high conversion costs"
          ],
          "application_max_2": [
            "$500,000 expansion",
            "overseas retail markets",
            "20 software engineers",
            "tech rivals"
          ],
          "analysis_max_2": [
            "avoids interest expenses",
            "exposes founders to being outvoted/taken over"
          ],
          "evaluation_max_2": [
            "weighs public share capital benefits against loss of control and takeover risks in software sector"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$500,000",
            "overseas",
            "retail",
            "software",
            "engineers",
            "tech",
            "shares"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_11",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "CraftPottery Co. is a sole trader business owned and operated by Maya Lin for 6 years in an artisan craft village. CraftPottery employs 10 skilled pottery artisans to handcraft ceramic tableware, vases, and decorative cookware, generating $160,000 in annual sales revenue. The business operates in the manufacturing secondary sector, but faces scarcity of high-grade clay raw materials and limited workshop capacity.\n\nTo meet surging tourist demand, Maya is planning a $75,000 expansion to purchase a commercial electric kiln and extend her workshop space. However, she faces a significant opportunity cost: allocating her financial capital toward the automated kiln or using the funds to open a retail showroom in the city center. Furthermore, local craft guilds are protesting that automated kilns undermine traditional artisanal pottery methods, creating an operational dilemma between Maya's business growth objectives and community cultural standards.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'scarcity'.",
        "model_answer": "The basic economic problem where unlimited human wants exceed limited economic resources [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "unlimited wants exceed limited resources",
            "lack of sufficient resources to satisfy all wants"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two ways CraftPottery Co. adds value to its raw materials.",
        "model_answer": "Way 1: Processing raw clay through skilled artisan crafting [k] to turn raw materials into decorative ceramic tableware [app]. Way 2: Establishing a recognized high-quality artisan brand reputation [k] that allows charging premium prices to visiting village tourists [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "processing/crafting raw materials into finished goods",
            "building brand reputation/charging higher prices"
          ],
          "application_max_2": [
            "clay",
            "ceramic tableware",
            "vases",
            "decorative cookware",
            "10 skilled artisans",
            "village tourists"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "clay",
            "ceramic",
            "tableware",
            "vases",
            "cookware",
            "artisans",
            "tourists",
            "pottery"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two factors of production used by CraftPottery Co.",
        "model_answer": "Factor 1: Land / Natural resources [k], specifically the raw clay deposits and physical workshop space [app] required to craft ceramic products [an]. Factor 2: Capital [k], such as the $75,000 commercial electric kiln machinery [app] used to fire and complete the pottery items efficiently [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "land/natural resources",
            "capital/machinery",
            "labor/workers",
            "enterprise/risk-taking"
          ],
          "application_max_2": [
            "clay",
            "workshop space",
            "$75,000 electric kiln",
            "10 artisans",
            "pottery"
          ],
          "analysis_max_2": [
            "enables crafting ceramic products",
            "fires and completes pottery items efficiently"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "clay",
            "workshop",
            "$75,000",
            "kiln",
            "artisans",
            "pottery",
            "machinery"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think CraftPottery Co. should allocate its $75,000 financial capital to purchase a commercial electric kiln or open a city-center retail showroom? Justify your answer.",
        "model_answer": "Purchasing a $75,000 electric kiln increases production capacity [k], allowing 10 artisans to make more ceramic tableware [app] and lowering average unit production costs [an]. On the other hand, opening a retail showroom expands direct customer distribution channels [k], attracting urban consumers to boost $160,000 annual sales revenue [app] and building brand awareness [an]. Overall, purchasing the electric kiln is the better decision because production bottlenecks and workshop space constraints must be solved first [eval]; without higher output of pottery, opening a new showroom would lead to stock shortages and wasted rent expenses [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "increases production capacity/lowers unit costs",
            "expands distribution channels/boosts sales revenue"
          ],
          "application_max_2": [
            "160,000 sales",
            "pottery"
          ],
          "analysis_max_2": [
            "lowers average unit production costs",
            "boosts sales revenue and brand awareness"
          ],
          "evaluation_max_2": [
            "weighs solving operational capacity bottlenecks against expanding sales distribution in manufacturing context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "160,000",
            "pottery",
            "showroom"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_12",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "AgroHarvest Logistics is a commercial partnership owned by Carlos Mendez and Mateo Ruiz for 7 years. Based in a major agricultural region, AgroHarvest employs 16 truck drivers and cold-storage technicians to provide temperature-controlled transport services for local fresh produce growers, generating $320,000 in annual sales revenue with $110,000 in capital employed.\n\nCountry Y is currently undergoing a structural economic shift, with primary sector farming contracting while tertiary transport and logistics services expand rapidly. To capitalize on this sectoral change, Carlos wants to invest $80,000 in expanding their refrigerated vehicle fleet. However, Mateo prefers using their financial reserves to build a permanent food-processing factory to enter the secondary sector. The partners are in conflict over whether tertiary expansion or secondary vertical integration offers the best path for long-term business growth.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Identify two economic sectors.",
        "model_answer": "1. Primary sector [1].\n2. Secondary sector [1].",
        "mark_scheme": {
          "knowledge_max_2": [
            "primary sector",
            "secondary sector",
            "tertiary sector"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two features of operating AgroHarvest Logistics as a partnership.",
        "model_answer": "Feature 1: Unlimited liability for both partners [k], exposing personal assets if the $110,000 capital employed is lost [app]. Feature 2: Shared decision-making and workload [k], allowing joint management of 16 truck drivers and cold-storage technicians [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "unlimited liability",
            "shared decision-making/workload",
            "deed of partnership",
            "shared capital/profits"
          ],
          "application_max_2": [
            "$110,000 capital",
            "16 truck drivers",
            "cold-storage technicians",
            "refrigerated fleet"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$110,000",
            "drivers",
            "technicians",
            "cold-storage",
            "truck",
            "refrigerated"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two reasons why Country Y's economy might be experiencing deindustrialization or a shift toward the tertiary sector.",
        "model_answer": "Reason 1: Rising consumer income levels [k], increasing market demand for tertiary service industries like refrigerated transport for fresh produce [app], driving sales growth [an]. Reason 2: Increased competition in agriculture and manufacturing [k], prompting businesses to shift capital into tertiary logistics to gain higher profit margins [app] and increase revenue efficiency [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "rising consumer incomes/demand for services",
            "higher profit margins/efficiency in service sector"
          ],
          "application_max_2": [
            "refrigerated transport",
            "fresh produce",
            "cold-storage",
            "tertiary logistics"
          ],
          "analysis_max_2": [
            "drives sales revenue growth",
            "increases business efficiency and profit margins"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "refrigerated",
            "transport",
            "produce",
            "cold-storage",
            "logistics",
            "tertiary",
            "trucks"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think AgroHarvest Logistics should invest $80,000 in expanding its refrigerated vehicle fleet or building a secondary food-processing factory? Justify your answer.",
        "model_answer": "Investing $80,000 in refrigerated vehicles expands core tertiary services [k], allowing 16 drivers to handle more transport routes for farm growers [app] and increasing sales revenue beyond $320,000 [an]. However, building a secondary food-processing factory achieves vertical integration [k], adding value to raw agricultural crops [app] but requiring complex new technical skills and risking high capital deficits [an]. Overall, expanding the refrigerated fleet is the better option because tertiary logistics is growing in Country Y [eval], making fleet expansion less risky and more aligned with existing business expertise than entering secondary food manufacturing [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "expands core tertiary services/revenue",
            "achieves vertical integration/risk of lack of expertise"
          ],
          "application_max_2": [
            "320,000 sales",
            "food-processing"
          ],
          "analysis_max_2": [
            "increases sales revenue and fleet utilization",
            "risks operational problems due to lack of manufacturing skills"
          ],
          "evaluation_max_2": [
            "weighs sectoral economic growth trends against diversification risks in logistics context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "320,000",
            "food-processing",
            "logistics",
            "fleet"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_13",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "BioPlastic Innovations is a private limited company (LTD) founded 2 years ago by Dr. Nadia Al-Mansoor to produce eco-friendly biodegradable packaging from cornstarch. Operating in the secondary manufacturing sector, the start-up employs 14 chemical laboratory technicians and production workers, generating $280,000 in annual output value.\n\nTo encourage sustainable enterprise, the national government provided BioPlastic Innovations with a $50,000 start-up grant alongside low-cost business advice. Nadia wants to scale up operations by investing $150,000 in automated molding machinery. However, measuring business size presents challenges: while sales revenue remains low compared to established plastic producers, workforce numbers are growing rapidly. Nadia must evaluate whether government support measures will be sufficient to prevent early business failure while transitioning from a small start-up into a large-scale commercial manufacturer.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Identify two methods of measuring business size.",
        "model_answer": "1. Number of employees [1].\n2. Value of output / sales revenue [1].",
        "mark_scheme": {
          "knowledge_max_2": [
            "number of employees",
            "value of output/sales revenue",
            "volume of output",
            "capital employed"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why the national government supports start-up businesses like BioPlastic Innovations.",
        "model_answer": "Reason 1: Reduces unemployment [k] by creating jobs for 14 chemical laboratory technicians and factory staff [app]. Reason 2: Encourages eco-friendly innovation [k] by funding sustainable cornstarch packaging production [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "creates employment/reduces unemployment",
            "encourages innovation/sustainability/economic growth"
          ],
          "application_max_2": [
            "14 lab technicians",
            "cornstarch packaging",
            "biodegradable",
            "secondary manufacturing"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "technicians",
            "cornstarch",
            "packaging",
            "biodegradable",
            "14",
            "plastic"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two problems BioPlastic Innovations might experience when measuring its business size.",
        "model_answer": "Problem 1: Different measuring methods give conflicting results [k], as having 14 technicians suggests a small start-up while $280,000 output value is high for a two-year-old firm [app], making comparisons inaccurate [an]. Problem 2: High capital intensity distorts size estimates [k] when installing $150,000 automated molding machinery [app], leading to misleading size conclusions relative to labor-intensive competitors [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "conflicting results from different measures",
            "capital intensity vs labor intensity distortion"
          ],
          "application_max_2": [
            "14 technicians",
            "150,000 machinery",
            "cornstarch packaging"
          ],
          "analysis_max_2": [
            "makes comparisons inaccurate/misleading",
            "distorts size conclusions relative to rivals"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "technicians",
            "150,000",
            "machinery",
            "cornstarch",
            "molding"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think government support measures, such as grants, are sufficient to ensure the success of BioPlastic Innovations? Justify your answer.",
        "model_answer": "Government support like a $50,000 start-up grant provides essential non-repayable capital [k] to hire 14 chemical lab technicians [app] and covers initial fixed startup costs [an]. However, grants alone do not guarantee success if there is a lack of market demand [k] or if $280,000 output cannot compete with low-cost traditional plastic producers [app], leading to cash flow problems [an]. Overall, government support is not sufficient on its own because long-term commercial survival requires strong management skills and ongoing customer sales revenue [eval], which financial grants cannot directly provide [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "provides initial non-repayable capital",
            "does not guarantee customer demand/management capability"
          ],
          "application_max_2": [
            "280,000 output",
            "cornstarch packaging"
          ],
          "analysis_max_2": [
            "covers initial startup overheads",
            "causes cash flow problems if sales revenue is inadequate"
          ],
          "evaluation_max_2": [
            "weighs external financial aid against internal management and market demand factors"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "280,000",
            "cornstarch",
            "packaging",
            "plastic"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_14",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "CleanSpace Services is an eco-friendly commercial cleaning franchise operated by franchisee Benjamin Vance for 3 years under an agreement with CleanSpace Global. CleanSpace employs 22 full-time cleaning staff to provide janitorial and sanitization services to corporate offices in the tertiary sector, generating $240,000 in annual revenue.\n\nTo acquire the franchise rights, Benjamin paid an initial license fee of $35,000 and must pay CleanSpace Global an ongoing royalty fee of 6% on annual sales. Benjamin is frustrated by these ongoing financial overheads and strict corporate rules that prevent him from setting his own cleaning contract prices. He is considering exiting the franchise system to establish an independent sole trader cleaning company, weighing the loss of recognized brand reputation against the financial benefits of total management independence.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'franchisee'.",
        "model_answer": "An individual or business that buys the rights to operate under an established brand name and business model [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "person/business buying rights to operate a franchise",
            "uses established brand name and business model"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two advantages to CleanSpace Services of operating as a franchise.",
        "model_answer": "Advantage 1: Operating under a recognized national brand image [k], attracting corporate office cleaning clients to generate $240,000 annual revenue [app]. Advantage 2: Access to franchisor training and operational support [k] for managing 22 cleaning staff and eco-friendly sanitization methods [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "recognized brand image/reputation",
            "franchisor support/training provided"
          ],
          "application_max_2": [
            "$240,000 revenue",
            "corporate offices",
            "22 cleaning staff",
            "eco-friendly sanitization"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$240,000",
            "cleaning",
            "corporate",
            "offices",
            "sanitization",
            "franchise",
            "janitorial"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two disadvantages to CleanSpace Services of operating as a franchise.",
        "model_answer": "Disadvantage 1: High financial payments to the franchisor [k], including an initial $35,000 license fee and 6% ongoing sales royalty [app], which reduces net profit margins [an]. Disadvantage 2: Lack of operational independence [k], as corporate rules prevent modifying contract prices for janitorial services [app], restricting flexibility to respond to local market changes [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "high license/royalty fees",
            "restricted operational independence/strict rules"
          ],
          "application_max_2": [
            "$35,000 license fee",
            "6% royalty fee",
            "janitorial services",
            "contract prices"
          ],
          "analysis_max_2": [
            "reduces net profit margins",
            "restricts flexibility to adapt to local market conditions"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$35,000",
            "6%",
            "royalty",
            "janitorial",
            "prices",
            "cleaning",
            "franchise"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think CleanSpace Services should exit the franchise system to become an independent sole trader business? Justify your answer.",
        "model_answer": "Exiting the franchise eliminates the 6% annual royalty fee [k], allowing the business to retain more profit from $240,000 revenue [app] and giving freedom to set competitive cleaning prices [an]. However, becoming an independent sole trader loses recognized brand trust [k] and exposes 22 cleaning staff to client loss [app], while increasing personal risk through unlimited liability [an]. Overall, remaining a franchisee is better because corporate office clients demand verified brand trust and standardized eco-friendly quality [eval], which outweighs the cost of royalty fees in securing high-value corporate cleaning contracts [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "eliminates royalty fees/gains full independence",
            "loses brand trust/exposure to unlimited liability"
          ],
          "application_max_2": [
            "6% royalty fee",
            "$240,000 revenue",
            "22 cleaning staff",
            "corporate offices",
            "sole trader"
          ],
          "analysis_max_2": [
            "increases profit retention and pricing flexibility",
            "risks customer loss due to reduced brand trust"
          ],
          "evaluation_max_2": [
            "weighs brand trust in B2B service context against royalty fee savings and unlimited liability risk"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "6%",
            "$240,000",
            "cleaning",
            "corporate",
            "offices",
            "royalty",
            "sole trader"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_15",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "Orient Textiles Ltd is a private limited company (LTD) owned by Managing Director Chen Wei and family shareholders for 12 years. Operating in the secondary sector, Orient Textiles employs 85 factory workers to produce woven cotton fabrics and garments, generating $1.8 million in annual revenue with total capital employed of $2.2 million.\n\nTo maintain profitability against low-cost foreign imports, Chen is planning a $350,000 modernizing expansion to install automated weaving looms. However, this proposal has sparked intense internal stakeholder conflicts. Shareholders demand profit growth and higher dividend payouts, whereas factory workers and trade unions oppose the expansion due to fears of job redundancies and deskilling. Chen must navigate these conflicting stakeholder objectives while trying to ensure the long-term survival of the business in a competitive global market.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'stakeholder'.",
        "model_answer": "An individual or group that has a direct interest in the activities and decisions of a business [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "individual or group with an interest in a business",
            "affected by or affects business activities/decisions"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Identify two internal stakeholder groups of Orient Textiles Ltd and outline their objectives.",
        "model_answer": "Group 1: Shareholders [k], who aim to maximize dividend returns and profit growth on their $2.2 million capital employed [app]. Group 2: Employees / Factory workers [k], who aim for job security and fair wages for operating weaving looms [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "shareholders (higher profits/dividends)",
            "employees/workers (job security/higher wages)"
          ],
          "application_max_2": [
            "1.8 million revenue"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "shareholders",
            "$2.2 million",
            "weaving",
            "looms",
            "workers",
            "garment",
            "textiles"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two reasons why stakeholder objectives might conflict at Orient Textiles Ltd.",
        "model_answer": "Reason 1: Profit maximization vs employee job security [k], as spending $350,000 on automated weaving looms increases shareholder returns [app] but threatens 85 garment workers with job redundancies [an]. Reason 2: Lowering prices for customers vs maintaining fair worker wages [k], as cutting cotton fabric prices to beat foreign imports [app] puts downward pressure on factory wage levels [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "profit/automation vs job security",
            "low prices vs fair wages"
          ],
          "application_max_2": [
            "$350,000 automated looms",
            "85 garment workers",
            "cotton fabric",
            "foreign imports"
          ],
          "analysis_max_2": [
            "threatens employees with job redundancies",
            "puts downward pressure on factory worker wage levels"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$350,000",
            "looms",
            "garment",
            "workers",
            "cotton",
            "fabric",
            "imports"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think Orient Textiles Ltd should proceed with the $350,000 automated machinery expansion despite opposition from factory workers? Justify your answer.",
        "model_answer": "Proceeding with the $350,000 investment introduces automated weaving technology [k], which increases output productivity and lowers unit costs [app], allowing the business to compete against low-cost foreign imports and secure $1.8 million revenue [an]. However, worker opposition can cause trade union strikes and labor unrest [k], demotivating 85 factory workers [app] and lowering overall operational efficiency [an]. Overall, Orient Textiles should proceed with the automation expansion because long-term business survival against cheap imports requires lower unit costs [eval]; without automated looms, the business faces closure, destroying all factory jobs [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "lowers unit costs/increases productivity",
            "causes worker demotivation/strike risk"
          ],
          "application_max_2": [
            "1.8 million revenue",
            "85 workers",
            "foreign imports"
          ],
          "analysis_max_2": [
            "allows competing with low-cost foreign imports",
            "demotivates staff and reduces short-term output efficiency"
          ],
          "evaluation_max_2": [
            "weighs long-term business survival against short-term labor conflict in manufacturing context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "1.8 million",
            "workers",
            "imports",
            "garment"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_16",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "SolarFleet Mobility is a joint venture established 3 years ago between commercial vehicle manufacturer EcoDrive Motors and urban transit operator CityTransport Group. Operating in the secondary manufacturing sector, SolarFleet employs 50 assembly line technicians to produce specialized electric commercial delivery vans, generating $1.1 million in annual output value.\n\nBoth parent companies contributed $300,000 in financial capital, sharing management decisions, risks, and operational control equally on a 50/50 basis. SolarFleet is experiencing rapid growth, but requires $500,000 in new financial capital to expand its assembly factory. Disagreements have emerged between the partners: EcoDrive insists on raising capital by converting SolarFleet into a private limited company (LTD), while CityTransport prefers taking out a long-term bank loan, creating strategic gridlock and management friction.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'private limited company'.",
        "model_answer": "A business owned by shareholders with limited liability, whose shares cannot be sold to the general public [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "owned by shareholders with limited liability",
            "shares cannot be sold to general public/sold privately"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two disadvantages to SolarFleet Mobility of operating as a joint venture.",
        "model_answer": "Disadvantage 1: Shared management control and slow decision making [k], caused by 50/50 disagreement over raising $500,000 expansion capital [app]. Disadvantage 2: Shared profits between parent companies [k], reducing the financial returns available from $1.1 million van output [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "shared management control/conflict",
            "profits must be shared between partner firms"
          ],
          "application_max_2": [
            "1.1 million van output",
            "electric delivery vans"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "1.1 million",
            "vans",
            "delivery",
            "joint venture",
            "electric"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to SolarFleet Mobility of converting into a private limited company (LTD).",
        "model_answer": "Benefit 1: Ability to sell shares to private investors [k] to raise the full $500,000 needed for factory expansion [app] without taking on high interest debt [an]. Benefit 2: Limited liability protection for new investors [k] manufacturing electric delivery vans [app], which encourages external equity investment and reduces individual risk [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "raising share capital without interest",
            "limited liability encourages investment"
          ],
          "application_max_2": [
            "$500,000 factory expansion",
            "electric delivery vans",
            "50 technicians"
          ],
          "analysis_max_2": [
            "avoids high interest debt expenses",
            "encourages external equity investment"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$500,000",
            "expansion",
            "vans",
            "electric",
            "technicians",
            "shares",
            "factory"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think SolarFleet Mobility should raise $500,000 by converting into a Private Limited Company (LTD) or taking out a long-term bank loan? Justify your answer.",
        "model_answer": "Converting into an LTD raises $500,000 in equity capital [k], funding assembly factory expansion for 50 technicians [app] without creating mandatory monthly interest repayments [an]. However, taking out a long-term bank loan maintains current 50/50 parent ownership [k] over $1.1 million vehicle output [app], avoiding share dilution [an]. Overall, converting into an LTD is the better decision because electric vehicle manufacturing requires high capital investment with uncertain payback periods [eval], making interest-free share capital safer than heavy bank debt repayments [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "raises equity capital without interest",
            "retains ownership control/avoids share dilution"
          ],
          "application_max_2": [
            "1.1 million output",
            "electric vans"
          ],
          "analysis_max_2": [
            "avoids fixed monthly interest expenses",
            "prevents loss of ownership control to outside shareholders"
          ],
          "evaluation_max_2": [
            "weighs interest-free share capital against ownership dilution in capital-intensive sector"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "1.1 million",
            "vans",
            "electric",
            "loan",
            "shares",
            "factory"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_17",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "GreenCycle Tech is a social enterprise founded 4 years ago by Lucas Rossi to recycle electronic waste and refurbish used computer hardware. Operating in the tertiary service sector, GreenCycle employs 15 technicians who were previously long-term unemployed individuals, providing them with technical IT skills, accredited vocational training, and fair living wages. GreenCycle generates $220,000 in annual sales revenue.\n\nIn alignment with its social enterprise model, GreenCycle reinvests 75% of its financial surplus into local community digital literacy programs. Lucas faces an operational challenge: he must decide whether to allocate $60,000 of accumulated capital reserves toward purchasing an automated diagnostic circuit scanner to boost output or spending the funds to hire and train 6 additional unemployed youth, balancing business survival against core social objectives.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Identify two objectives of a social enterprise.",
        "model_answer": "1. Social welfare objective (creating jobs for marginalized groups) [1].\n2. Environmental objective (reducing pollution/e-waste) [1].",
        "mark_scheme": {
          "knowledge_max_2": [
            "social welfare/community support",
            "environmental protection/sustainability",
            "financial survival/reinvesting surplus"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two features of operating GreenCycle Tech as a social enterprise.",
        "model_answer": "Feature 1: Reinvesting surplus profits back into social causes [k], as 75% of financial returns fund community digital literacy schemes [app]. Feature 2: Prioritizing social impact over owner profit maximization [k] by employing 15 previously long-term unemployed individuals as technicians [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "reinvests surplus/profits into social goals",
            "social/community purpose over private owner profits"
          ],
          "application_max_2": [
            "75% surplus reinvested",
            "15 unemployed technicians",
            "e-waste recycling",
            "refurbished hardware"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "75%",
            "surplus",
            "technicians",
            "unemployed",
            "e-waste",
            "refurbished",
            "recycling"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two reasons why social objectives might conflict with business survival objectives for GreenCycle Tech.",
        "model_answer": "Reason 1: High labor wage expenses vs financial liquidity [k], as paying living wages to 15 technicians reduces surplus cash reserves needed to maintain $220,000 annual revenue [app], increasing insolvency risk [an]. Reason 2: Capital allocation disputes [k], as spending $60,000 to train 6 additional unemployed youth satisfies social goals [app] but limits funding for automated diagnostic equipment needed to boost productivity [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "high social wage costs reduce liquidity",
            "spending on social programs limits productivity investments"
          ],
          "application_max_2": [
            "15 technicians",
            "60,000 reserves",
            "6 unemployed youth",
            "diagnostic equipment"
          ],
          "analysis_max_2": [
            "increases risk of business insolvency",
            "limits operational productivity and efficiency"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "technicians",
            "60,000",
            "unemployed",
            "youth",
            "diagnostic",
            "refurbished"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think GreenCycle Tech should allocate its $60,000 capital reserves to purchase an automated diagnostic scanner or hire 6 additional unemployed youth? Justify your answer.",
        "model_answer": "Purchasing an automated diagnostic scanner improves hardware testing efficiency [k], increasing refurbished computer output beyond $220,000 [app] and strengthening long-term financial survival [an]. However, hiring 6 additional unemployed youth directly achieves social targets [k], expanding vocational training for marginalized individuals [app] and fulfilling stakeholder expectations [an]. Overall, GreenCycle Tech should choose hiring additional youth because fulfilling social objectives is its primary reason for existing [eval]; maintaining social impact secures community support, which is more fundamental to a social enterprise than expanding automated diagnostic capacity [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "improves operational efficiency/revenue",
            "directly fulfills social/community objectives"
          ],
          "application_max_2": [
            "220,000 revenue",
            "social enterprise"
          ],
          "analysis_max_2": [
            "increases output efficiency and revenue",
            "fulfills core social impact targets"
          ],
          "evaluation_max_2": [
            "weighs core social mission against operational efficiency gains in social enterprise context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "220,000",
            "social enterprise",
            "refurbished"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_18",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "Coastal Seafoods Ltd is a private limited company (LTD) managed by Chief Executive Amara Eze for 9 years in a coastal industrial port. Coastal Seafoods employs 40 factory workers in the secondary sector to process and freeze fresh ocean fish, generating $900,000 in annual sales revenue.\n\nTo secure future growth and protect profit margins, the board of directors has allocated an expansion budget of $280,000. Amara is evaluating two growth strategies: backward vertical integration by acquiring a fleet of ocean fishing trawlers in the primary sector, or forward vertical integration by establishing a chain of retail seafood shops in the tertiary sector. Amara must evaluate the relative advantages and risks of each integration method while addressing concern from existing raw fish suppliers.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'vertical integration'.",
        "model_answer": "When one business merges with or takes over another business in the same industry but at a different stage of production [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "merger or takeover of another business",
            "same industry but at a different stage of production"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two advantages to Coastal Seafoods Ltd of achieving business growth.",
        "model_answer": "Advantage 1: Achieving economies of scale [k], lowering average processing costs for 40 factory workers freezing ocean fish [app]. Advantage 2: Gaining higher market power and sales revenue [k], expanding beyond its current $900,000 annual sales baseline [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "economies of scale/lower unit costs",
            "higher market power/increased sales revenue"
          ],
          "application_max_2": [
            "40 factory workers",
            "ocean fish",
            "$900,000 sales",
            "freezing factory"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "workers",
            "fish",
            "$900,000",
            "seafood",
            "freezing",
            "factory"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two differences between backward vertical integration and forward vertical integration for Coastal Seafoods Ltd.",
        "model_answer": "Difference 1: Backward vertical integration involves expanding into the primary sector [k] by acquiring fishing trawlers to secure raw ocean fish supplies [app], whereas forward vertical integration involves moving into the tertiary sector [an]. Difference 2: Forward vertical integration involves controlling direct customer distribution [k] by opening retail seafood shops [app], whereas backward integration focuses on controlling raw material supply costs [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "backward enters primary sector/raw materials vs forward enters tertiary sector/retail",
            "backward controls supply costs vs forward controls customer distribution"
          ],
          "application_max_2": [
            "fishing trawlers",
            "ocean fish supplies",
            "retail seafood shops",
            "secondary processing factory"
          ],
          "analysis_max_2": [
            "secures raw material availability and costs",
            "gains direct control over retail customer sales and pricing"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "trawlers",
            "fish",
            "shops",
            "seafood",
            "retail",
            "primary",
            "tertiary"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think Coastal Seafoods Ltd should choose backward vertical integration by acquiring fishing trawlers or forward vertical integration by opening retail seafood shops? Justify your answer.",
        "model_answer": "Backward vertical integration by spending $280,000 on fishing trawlers secures reliable raw fish supplies [k] for 40 processing factory workers [app], cutting out supplier markups and protecting profit margins [an]. However, forward vertical integration into retail shops provides direct access to final consumers [k], increasing $900,000 sales revenue [app] but requiring unfamiliar retail management expertise [an]. Overall, backward vertical integration is the better choice because guaranteeing high-quality raw fish supply is critical for secondary processing operations [eval]; securing cheap raw inputs builds a sustainable competitive advantage before expanding into retail distribution [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "secures raw material supply/lowers input costs",
            "direct customer access/higher sales revenue"
          ],
          "application_max_2": [
            "900,000 revenue"
          ],
          "analysis_max_2": [
            "cuts supplier markups and protects profit margins",
            "increases sales revenue but risks lack of retail expertise"
          ],
          "evaluation_max_2": [
            "weighs securing raw material supply against expanding into retail distribution in processing context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "900,000",
            "fish",
            "processing"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_19",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "Precision Furniture Works is a sole trader business established 5 years ago by master carpenter Viktor Kowalski. Based in a light industrial district, Precision Furniture employs 5 skilled woodworkers to craft custom wooden office furniture and specialized cabinetry, generating $140,000 in annual sales revenue in the secondary sector.\n\nViktor is experiencing severe scarcity of workshop space and financial capital. Demand for high-quality wooden furniture is growing, but Viktor needs $65,000 to purchase a computerized wood-router machine. To raise this capital, Viktor is considering taking on a financial investor as a partner, converting the business into a partnership. However, he is hesitant about losing complete decision-making control and sharing future profits, weighing these drawbacks against the risks of operating with unlimited liability.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'unlimited liability'.",
        "model_answer": "The legal responsibility where business owners are personally liable for all business debts, placing personal assets at risk [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "owners personally responsible for business debts",
            "personal assets can be taken to pay liabilities"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two drawbacks to Viktor Kowalski of operating Precision Furniture Works as a sole trader.",
        "model_answer": "Drawback 1: Unlimited liability risk [k], exposing personal wealth if debts occur while purchasing $65,000 router machinery [app]. Drawback 2: Limited source of finance [k], making it difficult to raise capital beyond $140,000 annual sales to expand workshop space [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "unlimited liability exposure",
            "limited access to capital/sources of finance",
            "heavy workload/lack of continuity"
          ],
          "application_max_2": [
            "140,000 sales",
            "5 woodworkers",
            "wooden furniture"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "140,000",
            "woodworkers",
            "furniture",
            "cabinetry",
            "carpenter"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to Precision Furniture Works of converting from a sole trader to a partnership.",
        "model_answer": "Benefit 1: Injecting additional financial capital [k] from the new investor to finance the $65,000 wood-router machine [app] without borrowing high-interest loans [an]. Benefit 2: Shared management responsibilities and specialization [k], allowing a new partner to handle finance while master carpenters focus on furniture production [app], increasing operational efficiency [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "injection of extra capital",
            "shared management workload/specialization"
          ],
          "application_max_2": [
            "$65,000 wood-router machine",
            "5 skilled woodworkers",
            "custom wooden furniture"
          ],
          "analysis_max_2": [
            "avoids high interest bank debt",
            "improves operational management efficiency"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$65,000",
            "router",
            "woodworkers",
            "furniture",
            "partnership",
            "carpenter"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think Viktor Kowalski should take on a business partner to raise $65,000 for the router machine or remain a sole trader? Justify your answer.",
        "model_answer": "Taking on a partner provides the $65,000 capital required [k] to install computerized router machinery for 5 woodworkers [app], increasing output capacity and raising sales revenue beyond $140,000 [an]. However, remaining a sole trader preserves complete independence [k], allowing Viktor to retain full profits from custom cabinetry sales [app] and make fast operational decisions without partner conflicts [an]. Overall, taking on a partner is the better choice because capital scarcity restricts business growth as a sole trader [eval]; securing equity capital allows Viktor to acquire automated technology and expand safely without heavy debt burdens [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "raises equity capital/enables technology investment",
            "retains full control/avoids profit sharing"
          ],
          "application_max_2": [
            "140,000 revenue",
            "cabinetry",
            "partner"
          ],
          "analysis_max_2": [
            "increases production capacity and sales revenue",
            "avoids partner conflict and maintains fast decision making"
          ],
          "evaluation_max_2": [
            "weighs equity capital benefits against loss of control and profit sharing in sole trader expansion context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "140,000",
            "cabinetry",
            "partner",
            "sole trader",
            "furniture"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U1_SET_20",
    "unit": "Unit 1: Understanding Business Activity",
    "scenario_stem": "Bella Moda Boutique is a private limited company (LTD) founded 6 years ago by Isabella Santos. Operating in the tertiary retail service sector, Bella Moda employs 12 retail sales assistants across two high-street fashion stores, generating $510,000 in annual sales revenue.\n\nOver the past two years, Bella Moda's revenue has dropped by 15% due to aggressive price competition from online fashion e-commerce retailers, shifting the company's core objective from business growth to business survival. Isabella must decide whether to secure a $120,000 bank loan to launch a digital e-commerce platform and downsize physical stores, or close one high-street shop to reduce fixed overhead costs. Isabella must navigate this strategic dilemma while managing severe cash flow pressures and avoiding total business failure.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define the term 'business objective'.",
        "model_answer": "A specific target or goal that a business aims to achieve in the short or long term [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "target or goal set by a business",
            "guides decision making and measures performance"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why a business objective might change from growth to survival for Bella Moda Boutique.",
        "model_answer": "Reason 1: Falling sales revenue [k], caused by a 15% drop in customer purchases across its two high-street fashion stores [app]. Reason 2: Increased external competition [k] from aggressive online e-commerce clothing retailers [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "falling sales revenue/cash flow problems",
            "increased external market competition"
          ],
          "application_max_2": [
            "15% revenue drop",
            "two high-street stores",
            "online e-commerce retailers",
            "fashion apparel"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "15%",
            "stores",
            "e-commerce",
            "fashion",
            "high-street",
            "clothing",
            "boutique"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two reasons why business failure might occur for Bella Moda Boutique.",
        "model_answer": "Reason 1: Poor cash flow management and high fixed store rent overheads [k], leaving insufficient cash to pay 12 retail sales assistants as revenue falls [app], causing liquidity crises [an]. Reason 2: Failure to adapt to changing consumer buying habits [k] as fashion shoppers shift away from physical high-street boutiques toward online shopping [app], resulting in lost market share [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "poor cash flow management/high fixed costs",
            "failure to adapt to market changes/consumer trends"
          ],
          "application_max_2": [
            "12 sales assistants",
            "high-street boutiques",
            "online shopping",
            "15% revenue drop"
          ],
          "analysis_max_2": [
            "causes liquidity crises and insolvency",
            "leads to lost market share and unprofitability"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "assistants",
            "high-street",
            "boutiques",
            "online",
            "15%",
            "fashion",
            "retail"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think Bella Moda Boutique should secure a $120,000 bank loan to launch an e-commerce platform or close one high-street shop to ensure survival? Justify your answer.",
        "model_answer": "Securing a $120,000 loan to launch an e-commerce platform adapts to modern consumer habits [k], enabling fashion sales online to offset the 15% revenue drop [app] and restoring business growth [an]. However, closing one high-street shop immediately cuts fixed rent overheads [k], reducing wage costs for 12 sales assistants [app] and improving short-term cash flow without debt risk [an]. Overall, closing one high-street shop is the better immediate choice for survival because taking on a $120,000 bank loan increases interest liabilities during a cash flow crisis [eval]; cutting fixed costs first stabilizes financial liquidity before investing in digital e-commerce expansion [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "adapts to market trends/restores growth",
            "cuts fixed costs immediately/improves cash flow without debt"
          ],
          "application_max_2": [
            "$120,000 bank loan",
            "e-commerce platform",
            "15% revenue drop",
            "12 sales assistants",
            "high-street shop"
          ],
          "analysis_max_2": [
            "restores sales revenue potential",
            "reduces fixed overheads and protects short-term liquidity"
          ],
          "evaluation_max_2": [
            "weighs immediate fixed cost reduction against taking on additional loan debt during a survival crisis"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$120,000",
            "loan",
            "e-commerce",
            "15%",
            "assistants",
            "high-street",
            "fashion",
            "boutique"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_01",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A commercial gym network operates 4 health centers as a Private Limited Company, employing 12 location managers and 48 hourly-paid fitness trainers. Founded 6 years ago, the business generates $1.2m in annual sales revenue, with labor expenses accounting for $450,000 of total operating costs. However, annual trainer turnover has reached 30% due to heavy reliance on unpredictable hourly wages without guaranteed income security.\n\nFitness trainers report feeling demotivated during off-peak seasons when fewer gym classes are scheduled, leading to poor customer engagement and frequent member complaints regarding class cancellations. The HR director is evaluating whether to replace hourly wages with a fixed monthly salary or introduce an 'Employee of the Month' bonus scheme offering a $50 monetary award. Additionally, expansion plans to open 2 new gym centers require appointing new head trainers while maintaining high customer service standards across all branches.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'job enrichment'.",
        "model_answer": "Adding tasks that require higher responsibility and complexity to make work more rewarding [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "adding higher responsibility/complexity tasks",
            "making work more rewarding"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why high employee turnover might be a problem for this business.",
        "model_answer": "Reason 1: Increased recruitment expenses [k] to advertise and hire replacement fitness trainers [app]. Reason 2: Reduced customer satisfaction [k] as gym members lose familiarity with class instructors [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "increased recruitment expenses",
            "reduced customer satisfaction/service quality"
          ],
          "application_max_2": [
            "fitness trainers",
            "gym members",
            "class instructors",
            "4 health centers"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "trainers",
            "instructors",
            "gym",
            "members",
            "hourly",
            "health centers"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this business of offering fixed monthly salaries instead of hourly wages.",
        "model_answer": "Benefit 1: Improved income security for instructors [k], reducing financial anxiety during off-peak gym seasons [app], which increases motivation and lowers resignation rates [an]. Benefit 2: Better budget predictability [k], allowing labor expenses of $450,000 to be calculated accurately across 4 health centers [app], reducing cash flow uncertainty [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "income security/predictable pay",
            "better financial predictability/budgeting"
          ],
          "application_max_2": [
            "off-peak gym seasons",
            "4 health centers",
            "$450,000 labor expenses",
            "instructors"
          ],
          "analysis_max_2": [
            "increases motivation/lowers resignations",
            "reduces cash flow uncertainty"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "instructors",
            "gym",
            "fitness",
            "wages",
            "salary",
            "off-peak",
            "$450,000"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think introducing fixed monthly salaries is a better motivation method for this business than an 'Employee of the Month' bonus scheme? Justify your answer.",
        "model_answer": "A fixed monthly salary provides guaranteed income security [k], motivating hourly-paid gym trainers during off-peak seasons [app] and reducing trainer turnover costs [an]. However, an 'Employee of the Month' bonus scheme creates competitive drive [k] for individual instructors teaching gym classes [app], but may demotivate non-winning staff who feel the $50 award is unfairly distributed [an]. Overall, fixed salaries are better because 30% turnover stems from basic financial insecurity [eval], which a small $50 bonus cannot resolve [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "guaranteed income security",
            "competitive drive/demotivation of non-winners"
          ],
          "application_max_2": [
            "gym trainers",
            "off-peak seasons",
            "30% turnover",
            "$50 bonus"
          ],
          "analysis_max_2": [
            "reduces turnover costs",
            "creates demotivation/jealousy among staff"
          ],
          "evaluation_max_2": [
            "weighs basic financial security against small individual bonus in high-turnover gym context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "trainers",
            "instructors",
            "gym",
            "turnover",
            "bonus",
            "salary",
            "$50",
            "off-peak"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_02",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A custom furniture manufacturing enterprise operates as a Partnership with 2 workshop facilities, employing 35 skilled carpenters and 10 warehouse staff. Operating for 8 years, the firm generates $2.1m in annual revenue and pays carpenters using a piece-rate system ($45 per completed wooden table). While daily output volume is high, customer product returns due to poor finishing and flawed wood assembly have increased by 25% over the past year.\n\nCarpenters rush through assembly work to maximize individual piece-rate earnings, ignoring safety guidelines and quality inspection checks. According to Herzberg's two-factor theory, hygiene factors like workplace safety and working conditions are failing, while motivators like job recognition are absent. The partners must decide whether to replace piece-rate wages with profit-sharing schemes or implement job enrichment by giving carpenters full responsibility for entire furniture design and assembly projects from raw timber to final polish.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'piece-rate payment'.",
        "model_answer": "A payment system where workers are paid a fixed amount for each unit of output produced [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "fixed payment per unit produced",
            "wage tied directly to output volume"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two hygiene factors according to Herzberg's theory that might be demotivating workers in this workshop.",
        "model_answer": "Factor 1: Poor working conditions and safety [k], as carpenters ignore safety guidelines in workshop facilities [app]. Factor 2: Unfair wage structure [k], as $45 piece-rate wages encourage rushing rather than fair compensation for quality woodworking [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "working conditions/safety",
            "wage structure/pay conditions"
          ],
          "application_max_2": [
            "workshop facilities",
            "$45 piece-rate",
            "carpenters",
            "wooden tables"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "carpenters",
            "workshop",
            "$45",
            "piece-rate",
            "wooden",
            "tables",
            "timber"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this business of introducing job enrichment for its carpenters.",
        "model_answer": "Benefit 1: Higher job satisfaction and pride in work [k], as carpenters oversee entire custom furniture projects from raw timber to final polish [app], leading to greater attention to detail and higher craftsmanship quality [an]. Benefit 2: Reduced customer returns [k] by eliminating rushed assembly of wooden tables [app], which lowers waste expenses and protects business reputation [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "higher job satisfaction/pride in craftsmanship",
            "reduced product returns/waste"
          ],
          "application_max_2": [
            "raw timber to final polish",
            "wooden tables",
            "carpenters",
            "custom furniture"
          ],
          "analysis_max_2": [
            "improves craftsmanship quality",
            "lowers waste expenses/protects reputation"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "carpenters",
            "timber",
            "polish",
            "furniture",
            "tables",
            "returns",
            "craftsmanship"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think this business should replace piece-rate wages with profit-sharing schemes or implement job enrichment to reduce product quality returns? Justify your answer.",
        "model_answer": "Implementing job enrichment gives carpenters responsibility for full furniture design and assembly [k], encouraging pride in completed wooden tables [app] and reducing product return rates [an]. Replacing piece-rate pay with profit-sharing encourages teamwork and quality focus [k] across 35 workshop staff [app], but individual workers may feel their personal effort does not directly alter total firm profit [an]. Overall, job enrichment is better because the 25% increase in product returns stems directly from rushed work under piece-rate pay [eval], making complete project responsibility more effective at restoring craftsmanship than sharing annual profits [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "encourages pride in craftsmanship/reduces defects",
            "promotes teamwork/lack of direct link to individual effort"
          ],
          "application_max_2": [
            "wooden tables",
            "35 workshop staff",
            "25% return rate",
            "carpenters"
          ],
          "analysis_max_2": [
            "reduces customer returns",
            "dilutes individual accountability for quality"
          ],
          "evaluation_max_2": [
            "weighs direct quality ownership against collective financial incentives in craft manufacturing context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "carpenters",
            "tables",
            "furniture",
            "piece-rate",
            "profit-sharing",
            "enrichment",
            "returns"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_03",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "An electronics manufacturing company operates 2 factories as a Public Limited Company, employing 120 assembly line workers managed by 4 floor supervisors. Established 10 years ago, the firm generates $5.5m in annual revenue. The organizational structure features a very wide span of control, with each supervisor overseeing 30 workers, alongside a tall hierarchy of 6 management levels.\n\nConsequently, assembly line workers experience long delays when seeking approval for circuit board repairs, leading to production line downtime and severe operational bottlenecks. Workers complain about a strict autocratic leadership style, where upper management issues top-down commands without delegating operational authority. The board of directors is considering restructuring the hierarchy by delegating quality control authority directly to assembly line teams or adopting a democratic leadership style to improve worker participation and assembly line speed.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'span of control'.",
        "model_answer": "The number of subordinates directly working under and reporting to a manager or supervisor [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "number of subordinates reporting directly to a manager/supervisor"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Outline two problems for this business of having a tall organizational hierarchy.",
        "model_answer": "Problem 1: Slow communication and decision-making [k] through 6 management levels when reporting circuit board repairs [app]. Problem 2: High managerial salary overheads [k] required to maintain multiple management tiers across 2 factories [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "slow decision-making/communication delays",
            "high managerial salary overheads"
          ],
          "application_max_2": [
            "6 management levels",
            "circuit board repairs",
            "2 factories",
            "30 workers per supervisor"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "circuit board",
            "repairs",
            "factories",
            "supervisors",
            "assembly",
            "hierarchy"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this business of delegating quality control authority to assembly line workers.",
        "model_answer": "Benefit 1: Faster problem resolution on the factory floor [k], as 120 assembly workers fix faulty circuit boards immediately without supervisor approval [app], reducing production line downtime [an]. Benefit 2: Increased worker motivation and job satisfaction [k] from trust and added responsibility [app], reducing absenteeism and operational delays [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "faster problem resolution/reduced downtime",
            "increased worker motivation/job satisfaction"
          ],
          "application_max_2": [
            "120 assembly workers",
            "circuit boards",
            "supervisor approval",
            "factory floor"
          ],
          "analysis_max_2": [
            "reduces production line downtime",
            "lowers absenteeism and operational delays"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "assembly",
            "circuit boards",
            "supervisors",
            "factory",
            "downtime",
            "delegation"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think adopting a democratic leadership style is better for this electronics firm than delegating quality control authority to assembly line teams? Justify your answer.",
        "model_answer": "Adopting a democratic leadership style encourages worker participation [k], allowing floor supervisors to consult 120 assembly workers on production targets [app] and boosting workforce morale [an]. However, delegating quality control authority grants direct operational power [k] to fix circuit board defects immediately [app], directly eliminating factory downtime bottlenecks [an]. Overall, delegating authority is better because operational delays stem from waiting for approvals across a wide span of 30 workers per supervisor [eval]; direct delegation solves downtime instantly, whereas democratic consultation alone cannot speed up technical repair approvals [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "boosts morale/worker participation",
            "direct operational empowerment/instant bottleneck resolution"
          ],
          "application_max_2": [
            "120 assembly workers",
            "circuit board defects",
            "30 workers per supervisor",
            "factory downtime"
          ],
          "analysis_max_2": [
            "improves employee morale and input",
            "eliminates factory downtime bottlenecks"
          ],
          "evaluation_max_2": [
            "weighs consultative leadership against direct operational empowerment in high-volume assembly context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "assembly",
            "circuit board",
            "supervisors",
            "autocratic",
            "democratic",
            "delegation",
            "downtime"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_04",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A boutique hotel chain operates 3 luxury properties as a Private Limited Company, employing 60 hotel staff including front-desk receptionists, housekeepers, and kitchen staff. Operating for 5 years, the company generates $3.2m in annual revenue, with wage overheads totaling $1.1m. The organizational structure is currently flat, with each hotel general manager holding a wide span of control over 20 staff members across multiple operational departments.\n\nRecent customer satisfaction ratings have fallen significantly because general managers are overwhelmed with routine administrative tasks, leaving them insufficient time to supervise guest room services or respond to customer complaints. Managing directors are analyzing whether to create a taller organizational hierarchy by appointing departmental supervisors or increase delegation by empowering front-desk receptionists and housekeeping staff to resolve guest complaints independently.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'chain of command'.",
        "model_answer": "The structure within an organization through which orders and information are passed down from senior management to lower ranks [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "pathway through which authority/instructions pass down",
            "from top management to lower level employees"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Outline two disadvantages to this business of general managers having a wide span of control.",
        "model_answer": "Disadvantage 1: Loss of supervisory control [k] when overseeing 20 staff across reception, housekeeping, and kitchen departments [app]. Disadvantage 2: Work overload for general managers [k], leading to delayed responses to guest complaints in luxury properties [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "loss of supervisory control/lack of close supervision",
            "work overload for managers/delayed decisions"
          ],
          "application_max_2": [
            "20 staff per manager",
            "reception/housekeeping/kitchen",
            "luxury properties",
            "guest complaints"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "receptionists",
            "housekeepers",
            "kitchen",
            "span of control",
            "hotel",
            "guest"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this hotel business of increasing delegation to front-desk receptionists.",
        "model_answer": "Benefit 1: Faster response to customer complaints [k], as receptionists resolve guest room issues immediately without manager sign-off [app], improving hotel customer satisfaction ratings [an]. Benefit 2: Reduced workload for general managers [k], freeing time from administrative tasks across 3 luxury properties [app] to focus on strategic hotel expansion [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "quicker complaint resolution/better customer service",
            "reduced manager workload/time for strategic tasks"
          ],
          "application_max_2": [
            "front-desk receptionists",
            "guest room issues",
            "3 luxury properties",
            "administrative tasks"
          ],
          "analysis_max_2": [
            "improves customer satisfaction ratings",
            "allows focus on strategic hotel expansion"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "receptionists",
            "housekeeping",
            "guest",
            "hotel",
            "delegation",
            "managers"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think appointing departmental supervisors (creating a taller hierarchy) is better for this hotel chain than increasing delegation to front-desk staff? Justify your answer.",
        "model_answer": "Appointing departmental supervisors provides close supervision [k] over housekeepers and kitchen staff across 3 properties [app], ensuring consistent room cleaning standards and reducing guest service errors [an]. However, adding a layer of middle management increases wage overheads beyond $1.1m [k] and lengthens the chain of command [app], slowing down decision speed [an]. Overall, increasing delegation to front-desk staff is better because it resolves guest complaints instantly at zero extra wage cost [eval], directly addressing falling satisfaction ratings without swelling management overheads [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "close supervision/consistent standards",
            "increased management wage costs/slower communication"
          ],
          "application_max_2": [
            "housekeepers and kitchen staff",
            "3 properties",
            "$1.1m wage overheads",
            "front-desk staff"
          ],
          "analysis_max_2": [
            "ensures consistent room standards",
            "increases wage overheads and lengthens chain of command"
          ],
          "evaluation_max_2": [
            "weighs close supervisory control against cost savings and rapid service response in luxury hospitality context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "receptionists",
            "supervisors",
            "housekeepers",
            "hotel",
            "hierarchy",
            "delegation",
            "wage"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_05",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A food processing factory operates as a Private Limited Company, employing 80 production line workers and 8 quality control managers. Founded 12 years ago, the enterprise generates $4.8m in annual sales revenue supplying packaged canned foods to supermarket chains. Following the unexpected retirement of 3 senior quality control managers, the factory faces critical leadership vacancies that threaten operational continuity.\n\nSenior executive managers are debating recruitment strategies to fill these positions quickly to maintain food safety standards. External recruitment through specialized employment agencies would attract experienced food technicians with fresh industry ideas, but involves high recruitment agency fees ($15,000 per hire) and lengthy advertising delays. Alternatively, internal recruitment would promote existing production line workers, boosting workforce morale and reducing recruitment costs, but requires extensive retraining in technical quality assurance procedures.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'job specification'.",
        "model_answer": "A document that outlines the qualifications, skills, experience, and personal qualities required for a specific job [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "document detailing qualifications/skills/experience required",
            "for a specific job candidate"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why this factory might create a job description before recruiting quality control managers.",
        "model_answer": "Reason 1: Clarifies specific duties and responsibilities [k], such as inspecting canned food packaging and monitoring hygiene standards [app]. Reason 2: Helps draft accurate job advertisements [k] to attract suitable applicants with food safety experience [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "clarifies duties/responsibilities",
            "helps draft accurate job advertisements/attract suitable candidates"
          ],
          "application_max_2": [
            "canned food packaging",
            "hygiene standards",
            "food safety",
            "quality control managers"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "canned",
            "food",
            "hygiene",
            "packaging",
            "quality control",
            "factory"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this business of using internal recruitment to fill quality control manager vacancies.",
        "model_answer": "Benefit 1: Cost and time savings [k], avoiding $15,000 per hire agency fees and long advertising delays [app], allowing vacancies to be filled rapidly [an]. Benefit 2: Known abilities and familiarity [k], as existing line workers already understand factory safety rules [app], reducing the risk of appointing unsuitable candidates [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "cost/time savings in recruitment",
            "candidate is known to business/familiar with culture"
          ],
          "application_max_2": [
            "$15,000 agency fee",
            "production line workers",
            "factory safety rules",
            "canned food"
          ],
          "analysis_max_2": [
            "allows rapid vacancy filling",
            "reduces risk of hiring unsuitable staff"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "production line",
            "$15,000",
            "canned food",
            "internal recruitment",
            "factory",
            "agency"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think this food processing factory should use external recruitment agencies or internal recruitment to fill the quality control manager vacancies? Justify your answer.",
        "model_answer": "External recruitment brings in experienced food technicians with fresh industry ideas [k], ensuring advanced food safety standards for canned products [app] without requiring extensive internal retraining [an]. However, external agencies charge $15,000 per hire [k] and take months to recruit [app], increasing cash outflows and delaying vacancy replacement [an]. Overall, internal recruitment is better because promoting existing line workers boosts factory morale and saves $45,000 in agency fees [eval], while existing staff's prior knowledge of canned food assembly lines ensures smoother operational transition [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "fresh ideas/external expertise",
            "lower recruitment costs/boosts workforce morale"
          ],
          "application_max_2": [
            "food technicians",
            "canned products",
            "$15,000 per hire",
            "assembly lines"
          ],
          "analysis_max_2": [
            "ensures advanced safety without retraining",
            "increases recruitment cash outflows and delays vacancy filling"
          ],
          "evaluation_max_2": [
            "weighs agency fees and recruitment speed against external technical expertise in food processing context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "technicians",
            "canned",
            "food",
            "$15,000",
            "recruitment",
            "agency",
            "internal",
            "morale"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_06",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A software development studio operates as a Private Limited Company, employing 40 software engineers and 5 technical project managers. Operating for 4 years, the business generates $2.8m in annual sales revenue developing mobile application software, paying engineers fixed annual salaries of $65,000. Rapid expansion and new client contracts require hiring 10 additional senior software developers within two months.\n\nThe HR department must design an effective candidate selection process to evaluate applicant competence. Management is debating whether to rely primarily on structured job interviews combined with curriculum vitae (CV) screening or implement practical coding assessment centers where candidates build live software prototypes. HR managers must balance recruitment speed and candidate screening costs against the risk of hiring underqualified developers who could introduce coding bugs and delay software delivery schedules.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Identify two items typically included in a curriculum vitae (CV).",
        "model_answer": "1. Educational qualifications [1].\n2. Previous work experience [1].",
        "mark_scheme": {
          "knowledge_max_2": [
            "educational qualifications",
            "work experience/employment history",
            "contact details",
            "skills/referees"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Outline two reasons why using person specifications is important when hiring software developers.",
        "model_answer": "Reason 1: Identifies essential technical skills [k], such as proficiency in mobile app coding languages [app]. Reason 2: Enables objective screening of candidates [k] to filter through applications for $65,000 salary roles efficiently [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "identifies essential skills/qualifications",
            "enables objective screening/filtering of candidates"
          ],
          "application_max_2": [
            "mobile app coding",
            "$65,000 salary",
            "software developers",
            "engineers"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "software",
            "engineers",
            "developers",
            "coding",
            "mobile apps",
            "$65,000"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two advantages to this software studio of using job interviews during candidate selection.",
        "model_answer": "Benefit 1: Assesses communication skills and personality fit [k], evaluating how developers interact with project managers on mobile app projects [app], ensuring good team collaboration [an]. Benefit 2: Low-cost and fast screening [k] compared to hosting coding assessment centers [app], allowing 10 developers to be hired quickly to meet client deadlines [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "assesses interpersonal skills/personality fit",
            "low cost and fast screening method"
          ],
          "application_max_2": [
            "project managers",
            "mobile app projects",
            "coding assessment centers",
            "10 developers"
          ],
          "analysis_max_2": [
            "ensures effective team collaboration",
            "allows meeting tight client project deadlines"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "developers",
            "engineers",
            "software",
            "interviews",
            "coding",
            "assessment center"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think this software studio should use practical coding assessment centers or structured job interviews to select 10 new software developers? Justify your answer.",
        "model_answer": "Practical coding assessment centers test real technical competency [k], ensuring applicants can write bug-free mobile app code [app] and reducing project delivery failure risks [an]. On the other hand, structured job interviews are quicker and cheaper to organize [k] for 40-engineer firms [app], helping recruit 10 developers within the two-month target [an]. Overall, coding assessment centers are better because hiring underqualified engineers at $65,000 salaries creates severe financial damage through software bugs [eval]; practical testing ensures technical capability before offering expensive contracts [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "verifies technical competency/reduces performance risk",
            "faster and cheaper selection process"
          ],
          "application_max_2": [
            "bug-free mobile app code",
            "10 developers in 2 months",
            "$65,000 salaries",
            "software bugs"
          ],
          "analysis_max_2": [
            "reduces project failure risks",
            "meets tight hiring deadlines"
          ],
          "evaluation_max_2": [
            "weighs selection speed/cost against technical competency verification in software development context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "developers",
            "coding",
            "assessment center",
            "interviews",
            "$65,000",
            "bugs",
            "software"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_07",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A retail supermarket chain operates 6 store locations as a Public Limited Company, employing 150 checkout cashiers and floor assistants. Operating for 9 years, the company generates $8.5m in annual sales revenue. The business recently invested $400,000 in modern self-service checkout terminals and automated inventory scanning systems to lower store operating expenses and improve checkout speed.\n\nHowever, cashiers are making frequent operating errors on the new barcode scanners, causing long customer queues and frequent system freezes. The HR director must decide on the most effective training method to upskill retail staff. Options include implementing on-the-job training led by experienced store supervisors during daily trading hours or enrolling cashiers in off-the-job training courses hosted at an external technical training center during non-working days.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'on-the-job training'.",
        "model_answer": "Training that takes place at the workplace while the employee is actively performing their normal job duties [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "training conducted at the workplace/job site",
            "while actively performing normal work duties"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why training employees is important for this supermarket business.",
        "model_answer": "Reason 1: Reduces operational error rates [k] when cashiers scan barcodes on self-service checkout terminals [app]. Reason 2: Improves customer service standards [k] by reducing cashier delays and checkout queue times [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "reduces operational errors/improves accuracy",
            "improves customer service quality/speed"
          ],
          "application_max_2": [
            "barcode scanners",
            "self-service checkouts",
            "cashiers",
            "checkout queues"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "cashiers",
            "barcode",
            "scanners",
            "supermarket",
            "checkouts",
            "queues"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this business of providing off-the-job training at an external technical center.",
        "model_answer": "Benefit 1: Training is delivered by specialized instructors [k], ensuring cashiers master complex $400,000 scanning technology without work distractions [app], leading to higher scanning accuracy [an]. Benefit 2: Prevents customer disruption [k] because staff learn terminal software outside trading hours [app], maintaining normal supermarket store operations [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "expert instruction/focused learning environment",
            "prevents workplace disruption during training"
          ],
          "application_max_2": [
            "$400,000 scanning technology",
            "supermarket trading hours",
            "cashiers",
            "terminal software"
          ],
          "analysis_max_2": [
            "increases scanning accuracy/reduces errors",
            "maintains normal store trading operations"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "cashiers",
            "off-the-job",
            "scanners",
            "supermarket",
            "terminals",
            "external center"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think on-the-job training led by store supervisors is better for this supermarket chain than off-the-job training at an external center? Justify your answer.",
        "model_answer": "On-the-job training is cost-effective and practical [k], as 150 cashiers practice scanning items directly at store checkouts [app], lowering training travel expenses [an]. However, training during daily trading hours distracts store supervisors [k] and slows down customer queues [app], increasing customer dissatisfaction [an]. Overall, off-the-job training at an external center is better because learning complex $400,000 self-service technology requires dedicated focus away from busy checkout lanes [eval], preventing cashier mistakes during live store trading [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "lower costs/learning in real work context",
            "supervisor distraction/workplace disruption"
          ],
          "application_max_2": [
            "150 cashiers",
            "store checkouts",
            "customer queues",
            "$400,000 self-service technology"
          ],
          "analysis_max_2": [
            "lowers travel and venue expenses",
            "causes cashier delays and customer queue congestion"
          ],
          "evaluation_max_2": [
            "weighs cost efficiency against distraction-free learning environment for new technology implementation"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "cashiers",
            "supervisors",
            "on-the-job",
            "off-the-job",
            "scanners",
            "checkouts",
            "queues"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_08",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "An express logistics and courier company operates a central parcel distribution depot as a Private Limited Company, employing 90 delivery drivers and warehouse handlers. Operating for 7 years, the firm generates $6.0m in annual revenue. Annual staff turnover among newly hired delivery drivers has reached 40% within their first 3 months of employment, creating operational disruption across urban delivery routes.\n\nExit interviews reveal that new drivers receive minimal initial job guidance, leading to frequent parcel delivery errors, traffic accidents, and severe job stress. Executive managers are evaluating whether to introduce a comprehensive 3-day induction training program covering depot safety procedures and route navigation software or implement a 2-week on-the-job mentorship scheme pairing new drivers with senior delivery staff during active delivery shifts.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'induction training'.",
        "model_answer": "An introductory training program given to new employees to familiarize them with the business, working environment, safety rules, and colleagues [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "introductory training for new employees",
            "familiarizes staff with workplace/culture/safety/colleagues"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two consequences for this logistics company of providing inadequate employee training.",
        "model_answer": "Consequence 1: High driver turnover rates [k], reaching 40% among new drivers in urban delivery routes [app]. Consequence 2: Increased operational errors [k], leading to mislaid parcel deliveries and traffic accidents [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "high employee turnover/resignation rates",
            "increased operational errors/accident risks"
          ],
          "application_max_2": [
            "40% turnover",
            "urban delivery routes",
            "mislaid parcels",
            "traffic accidents"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "drivers",
            "parcels",
            "delivery",
            "depot",
            "routes",
            "turnover"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this express courier firm of implementing an on-the-job mentorship scheme.",
        "model_answer": "Benefit 1: Practical navigation learning [k], as senior drivers guide recruits through complex urban delivery routes during live shifts [app], reducing parcel delivery errors [an]. Benefit 2: Immediate feedback and support [k], helping new drivers manage job stress [app], which increases worker confidence and lowers early resignation rates [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "practical learning in real work environment",
            "immediate feedback/support from senior staff"
          ],
          "application_max_2": [
            "urban delivery routes",
            "parcel delivery errors",
            "senior drivers",
            "live shifts"
          ],
          "analysis_max_2": [
            "reduces parcel delivery errors",
            "boosts worker confidence and lowers early resignations"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "drivers",
            "mentorship",
            "courier",
            "routes",
            "parcels",
            "depot"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think introducing a 3-day induction training program is better for this logistics company than a 2-week on-the-job mentorship scheme? Justify your answer.",
        "model_answer": "A 3-day induction training program quickly familiarizes new drivers with depot safety procedures and navigation software [k], settling recruits fast [app] and reducing initial job anxiety [an]. However, induction training alone lacks extended real-world driving practice [k] on busy urban delivery routes [app], which may not prevent parcel loading errors [an]. Overall, a 2-week on-the-job mentorship scheme is better because 40% driver turnover is driven by daily route stress [eval]; pairing recruits with senior drivers on live delivery shifts provides ongoing support that builds long-term competence [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "quick orientation/software familiarity",
            "ongoing practical guidance/stress reduction"
          ],
          "application_max_2": [
            "depot safety procedures",
            "navigation software",
            "urban delivery routes",
            "40% driver turnover"
          ],
          "analysis_max_2": [
            "reduces initial job anxiety",
            "provides practical support on live delivery shifts"
          ],
          "evaluation_max_2": [
            "weighs introductory orientation against sustained practical mentoring in high-stress logistics context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "drivers",
            "induction",
            "mentorship",
            "depot",
            "parcels",
            "routes",
            "turnover"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_09",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "An architectural design firm operates as a Partnership, employing 25 architects and 10 administrative assistants across 2 regional office locations. Operating for 11 years, the firm generates $3.6m in annual fee revenue. Internal communication barriers between senior partners and project architects have caused severe project delays and costly blueprint errors on commercial building designs.\n\nPartners currently rely on formal written memos and lengthy email chains to communicate client design changes, leading to information overload and technical misunderstandings regarding building specifications. Architects report feeling isolated and demotivated due to one-way, top-down communication without opportunities for immediate feedback. The partners are deciding whether to replace formal written memos with weekly face-to-face staff meetings or introduce a digital instant messaging software platform to streamline project communications.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'communication barrier'.",
        "model_answer": "Anything that prevents or hinders the clear transmission and understanding of a message between sender and receiver [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "factor preventing/hindering clear transmission or understanding of messages",
            "between sender and receiver"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why effective internal communication is important for this architectural firm.",
        "model_answer": "Reason 1: Reduces design errors [k] when communicating client blueprint changes to 25 architects [app]. Reason 2: Improves project completion speed [k] across 2 regional office locations [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "reduces operational/design errors",
            "improves decision speed/coordination across offices"
          ],
          "application_max_2": [
            "client blueprint changes",
            "25 architects",
            "2 regional offices",
            "commercial building designs"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "architects",
            "blueprints",
            "memos",
            "offices",
            "building designs",
            "partners"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two problems caused by relying on formal written memos and email chains in this firm.",
        "model_answer": "Problem 1: Information overload and technical misunderstandings [k], as complex building specifications sent in lengthy emails are misread [app], resulting in expensive blueprint revisions [an]. Problem 2: Lack of immediate feedback [k], leaving architects feeling isolated [app], which demotivates staff and delays project completion [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "information overload/misunderstandings",
            "lack of two-way feedback/demotivation"
          ],
          "application_max_2": [
            "building specifications",
            "lengthy emails",
            "architects",
            "blueprint revisions"
          ],
          "analysis_max_2": [
            "results in expensive redesign costs",
            "demotivates staff and delays project completion"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "architects",
            "memos",
            "emails",
            "blueprints",
            "specifications",
            "communication"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think holding weekly face-to-face staff meetings is a better communication method for this architectural firm than introducing a digital instant messaging platform? Justify your answer.",
        "model_answer": "Weekly face-to-face meetings allow direct two-way discussion [k], enabling architects to clarify complex building specifications directly with partners [app] and reducing blueprint errors [an]. However, scheduling physical meetings across 2 regional offices requires travel time [k] for 25 architects [app], taking time away from client design work [an]. Overall, digital instant messaging is better because architectural project changes occur daily [eval]; messaging software enables instant multi-office sharing of updated blueprints, providing faster clarification than waiting for weekly meetings [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "allows immediate two-way discussion/clarification",
            "instant real-time communication/no travel time"
          ],
          "application_max_2": [
            "building specifications",
            "2 regional offices",
            "25 architects",
            "updated blueprints"
          ],
          "analysis_max_2": [
            "reduces technical blueprint errors",
            "saves productive design time and travel costs"
          ],
          "evaluation_max_2": [
            "weighs face-to-face depth against instant digital accessibility in multi-office professional service context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "architects",
            "blueprints",
            "meetings",
            "messaging",
            "memos",
            "offices",
            "specifications"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_10",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A commercial airline catering supplier operates a processing facility near an international airport as a Private Limited Company, employing 110 kitchen preparation workers and delivery drivers. Operating for 8 years, the company generates $7.2m in annual sales revenue supplying flight meals. Internal communication breakdowns between night-shift kitchen staff and morning delivery drivers have resulted in incorrect meal trolley loadings, flight departure delays, and $120,000 in annual food waste expenses.\n\nJargon-heavy written shift schedules and language barriers among multicultural kitchen workers cause meal preparation instructions to be misunderstood. Executive directors are evaluating solutions: installing visual digital noticeboards displaying real-time meal assembly graphics in food preparation areas or conducting daily face-to-face shift briefing meetings between shift supervisors and delivery driver teams.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Identify two internal communication channels a business could use.",
        "model_answer": "1. Face-to-face briefing meetings [1].\n2. Visual noticeboards / digital displays [1].",
        "mark_scheme": {
          "knowledge_max_2": [
            "face-to-face meetings/briefings",
            "visual noticeboards/displays",
            "company emails",
            "written memos/reports"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two communication barriers present in this catering supplier.",
        "model_answer": "Barrier 1: Language barriers [k] among multicultural kitchen preparation staff [app]. Barrier 2: Use of technical jargon [k] in written flight meal shift schedules [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "language barriers/multicultural workforce",
            "use of jargon/complex language"
          ],
          "application_max_2": [
            "multicultural kitchen staff",
            "flight meal shift schedules",
            "catering facility",
            "trolley loadings"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "kitchen",
            "flight meals",
            "catering",
            "trolley",
            "drivers",
            "jargon",
            "shift schedules"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two consequences to this catering business of poor internal communication between shift teams.",
        "model_answer": "Consequence 1: Increased operational waste expenses [k], as incorrect meal trolley loadings cause $120,000 in spoiled flight food [app], lowering profit margins [an]. Consequence 2: Service delivery delays [k], causing flight departure disruptions at the airport [app], damaging client relationships with commercial airlines [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "increased financial waste/expenses",
            "service delays/damaged client relationships"
          ],
          "application_max_2": [
            "$120,000 food waste",
            "meal trolley loadings",
            "flight departure disruptions",
            "commercial airlines"
          ],
          "analysis_max_2": [
            "lowers business profit margins",
            "damages client relationships with airline customers"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "meals",
            "$120,000",
            "trolley",
            "flight",
            "catering",
            "waste",
            "drivers",
            "kitchen"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think installing visual digital noticeboards displaying meal graphics is a better communication method for this catering business than conducting daily face-to-face shift briefing meetings? Justify your answer.",
        "model_answer": "Visual digital noticeboards display clear graphics [k], overcoming language barriers for multicultural kitchen workers [app] and reducing $120,000 food waste expenses [an]. However, noticeboards provide one-way communication [k] and cannot answer immediate questions from delivery drivers loading meal trolleys [app], risking unaddressed confusion [an]. Overall, visual digital noticeboards are better because technical jargon and language barriers cause miscommunication during meal preparation [eval]; graphics provide universally understood, continuous instructions on the kitchen floor without needing spoken translations [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "overcomes language barriers through visual clarity",
            "lacks immediate two-way feedback/questions"
          ],
          "application_max_2": [
            "multicultural kitchen workers",
            "$120,000 food waste",
            "delivery drivers loading meal trolleys",
            "visual graphics"
          ],
          "analysis_max_2": [
            "reduces food waste expenses",
            "risks unaddressed worker confusion"
          ],
          "evaluation_max_2": [
            "weighs universal visual clarity against verbal two-way feedback in multicultural manufacturing context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "noticeboards",
            "briefings",
            "kitchen",
            "drivers",
            "flight meals",
            "jargon",
            "$120,000",
            "trolley"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_11",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "An automobile dealership operates 3 showroom locations as a Private Limited Company, employing 22 sales consultants and 8 finance managers. Operating for 7 years, the business generates $4.5m in annual sales revenue selling luxury electric vehicles and maintenance packages. Sales consultants are paid purely on a commission basis ($1,200 per vehicle sold), with total annual commission payouts reaching $800,000.\n\nHowever, reliance on commission pay has created aggressive internal competition, where sales consultants pressure customers and refuse to share showroom duties. Customer service ratings have dropped by 35%, and annual staff turnover among sales consultants has reached 40%. According to Taylor's scientific management theory, financial rewards drive effort, but sales staff report severe income insecurity during low-demand winter months. The HR director must decide whether to replace pure commission pay with a basic fixed salary plus lower sales bonuses or introduce a team profit-sharing scheme based on quarterly showroom targets.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'commission'.",
        "model_answer": "Payment made to an employee based on a percentage of sales value or number of units sold [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "payment based on percentage of sales value",
            "payment per unit/vehicle sold"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two disadvantages to this dealership of paying sales consultants purely on commission.",
        "model_answer": "Disadvantage 1: Income insecurity during low-demand periods [k], as sales consultants earn lower commission in winter months when electric vehicle sales drop [app]. Disadvantage 2: Poor customer service quality [k], as sales staff rush customers to close sales quickly rather than explaining maintenance packages [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "income insecurity/unpredictable pay",
            "poor customer service/aggressive tactics"
          ],
          "application_max_2": [
            "electric vehicle sales",
            "maintenance packages",
            "winter months",
            "sales consultants"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "consultants",
            "electric vehicles",
            "showroom",
            "winter",
            "commission",
            "dealership"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this business of introducing a basic fixed salary alongside lower sales bonuses.",
        "model_answer": "Benefit 1: Improved job and income security [k], reducing financial anxiety for 22 sales consultants during slow winter months [app], which lowers annual staff turnover rates [an]. Benefit 2: Encourages better customer engagement [k], as staff are willing to perform non-selling showroom duties [app], raising customer satisfaction ratings and brand loyalty [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "income security/lower staff turnover",
            "encourages non-selling duties/better customer service"
          ],
          "application_max_2": [
            "22 sales consultants",
            "showroom duties",
            "winter months",
            "customer satisfaction ratings"
          ],
          "analysis_max_2": [
            "lowers staff turnover rates",
            "raises customer satisfaction and brand loyalty"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "consultants",
            "salary",
            "bonuses",
            "showroom",
            "winter",
            "turnover"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think introducing a basic fixed salary plus lower bonuses is better for this dealership than a team profit-sharing scheme? Justify your answer.",
        "model_answer": "A basic fixed salary plus bonuses provides guaranteed financial stability [k], reducing 40% consultant turnover during slow sales periods [app] and lowering recruitment expenses [an]. On the other hand, a team profit-sharing scheme encourages teamwork across 3 showrooms [k], motivating consultants to share vehicle lead details [app], but individual high-performing staff may feel unrewarded if team profits fall [an]. Overall, a basic salary plus lower bonuses is better because pure commission creates severe income anxiety [eval]; providing basic financial security directly resolves the 40% staff turnover problem while preserving individual incentive [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "guaranteed financial stability/lower turnover",
            "promotes teamwork/lack of individual reward link"
          ],
          "application_max_2": [
            "40% consultant turnover",
            "3 showrooms",
            "electric vehicle sales",
            "commission payouts"
          ],
          "analysis_max_2": [
            "lowers recruitment expenses",
            "demotivates top sales performers"
          ],
          "evaluation_max_2": [
            "weighs basic income security against collective team incentives in high-value retail context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "consultants",
            "salary",
            "bonuses",
            "profit-sharing",
            "turnover",
            "showrooms",
            "commission"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_12",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A commercial bakery enterprise operates 2 production facilities as a Partnership, employing 30 bakery line workers and 6 delivery drivers. Operating for 5 years, the business generates $1.8m in annual sales revenue producing artisan sourdough bread and baked pastries, with wage overheads totaling $600,000.\n\nBakery line workers perform repetitive slicing and packaging tasks while paid hourly wages ($18 per hour). Due to extreme boredom and lack of job satisfaction, worker absenteeism has reached 18%, and production line flours and dough are frequently wasted due to careless handling. Applying Herzberg's two-factor theory, hygiene factors like basic hourly pay are satisfied, but motivators like achievement and meaningful work are lacking. The partners are evaluating whether to introduce job rotation across mixing, baking, and packaging stations or implement job enrichment by training line workers to create new pastry recipes and manage quality assurance inspections.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'job rotation'.",
        "model_answer": "Swapping workers between different tasks of similar difficulty levels to reduce monotony and boredom [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "swapping workers between different tasks",
            "tasks at similar skill/responsibility level to reduce boredom"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two motivators according to Herzberg's theory that are missing for bakery line workers in this business.",
        "model_answer": "Motivator 1: Meaningful work and responsibility [k], as workers perform repetitive slicing and packaging of sourdough bread without decision-making input [app]. Motivator 2: Sense of achievement and recognition [k], as line staff receive no praise for reducing flour waste in the bakery [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "meaningful work/responsibility",
            "sense of achievement/recognition"
          ],
          "application_max_2": [
            "sourdough bread",
            "slicing and packaging",
            "bakery line workers",
            "flour waste"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "bakery",
            "sourdough",
            "bread",
            "pastries",
            "slicing",
            "packaging",
            "flour"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this bakery business of implementing job rotation.",
        "model_answer": "Benefit 1: Reduced workplace boredom and monotony [k], as 30 line workers rotate between dough mixing, baking, and packaging stations [app], lowering the 18% absenteeism rate [an]. Benefit 2: Greater workforce flexibility [k], allowing line staff to cover for absent colleagues across both production facilities [app], preventing bakery output delays [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "reduces boredom/monotony",
            "increases workforce flexibility/multiskilling"
          ],
          "application_max_2": [
            "30 line workers",
            "mixing, baking, packaging",
            "18% absenteeism",
            "production facilities"
          ],
          "analysis_max_2": [
            "lowers absenteeism rates",
            "prevents output delays and production bottlenecks"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "baking",
            "mixing",
            "packaging",
            "bakery",
            "rotation",
            "absenteeism"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think implementing job enrichment is better for this bakery partnership than introducing job rotation? Justify your answer.",
        "model_answer": "Job enrichment grants higher responsibility [k], empowering workers to design pastry recipes and manage quality checks [app], which increases pride in work and cuts flour waste [an]. However, job rotation swaps staff across mixing and packaging stations [k], reducing task boredom for 30 line workers [app] without requiring expensive retraining expenses [an]. Overall, job enrichment is better because simple task rotation does not add true responsibility [eval]; giving workers genuine ownership over baking quality directly provides Herzberg motivators, solving high absenteeism and dough waste [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "adds genuine responsibility/pride in craftsmanship",
            "reduces boredom at low cost/increases flexibility"
          ],
          "application_max_2": [
            "pastry recipes",
            "quality assurance checks",
            "mixing and packaging stations",
            "18% absenteeism"
          ],
          "analysis_max_2": [
            "cuts raw material flour waste",
            "avoids expensive retraining overheads"
          ],
          "evaluation_max_2": [
            "weighs psychological job ownership against low-cost task variety in food production context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "bakery",
            "enrichment",
            "rotation",
            "pastries",
            "recipes",
            "mixing",
            "packaging",
            "absenteeism"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_13",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "An architectural engineering consultancy operates as a Private Limited Company, employing 35 senior structural engineers and 10 junior CAD draftsmen. Operating for 8 years, the firm generates $5.2m in annual fee revenue providing building designs and structural audits for commercial construction developers.\n\nThe managing director practices a strict autocratic leadership style, insisting on approving every structural drawing and CAD blueprint personally. This central authority creates severe project bottlenecks, delaying client deliverables by an average of 4 weeks and causing $150,000 in penalty fees over the past year. Senior structural engineers report feeling demotivated and undervalued because their professional expertise is ignored. The board of directors is considering two options: transitioning to a democratic leadership style through weekly consultative design meetings or delegating formal blueprint sign-off authority directly to senior engineering project leads.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'delegation'.",
        "model_answer": "Passing authority down the organizational hierarchy to subordinates to perform tasks and make decisions [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "passing authority down organizational hierarchy",
            "to subordinates to make decisions/perform tasks"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two features of an autocratic leadership style in this consultancy firm.",
        "model_answer": "Feature 1: Centralized decision-making [k], as the managing director insists on personally approving every CAD blueprint [app]. Feature 2: One-way communication [k], where top-down instructions are issued to 35 senior engineers without consulting their technical opinions [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "centralized decision-making/no worker input",
            "one-way top-down communication"
          ],
          "application_max_2": [
            "CAD blueprint approval",
            "35 senior structural engineers",
            "structural audits",
            "managing director"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "engineers",
            "CAD",
            "blueprints",
            "autocratic",
            "consultancy",
            "drawings"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this business of delegating blueprint sign-off authority to senior engineering leads.",
        "model_answer": "Benefit 1: Faster operational decision-making [k], allowing senior leads to approve CAD drawings immediately without waiting for director sign-off [app], eliminating 4-week project delays [an]. Benefit 2: Increased engineer motivation and job satisfaction [k] from added trust and professional responsibility [app], reducing staff resignation rates [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "faster decision-making/reduced bottlenecks",
            "increased worker motivation/job satisfaction"
          ],
          "application_max_2": [
            "CAD drawings",
            "4-week project delays",
            "senior engineering leads",
            "structural audits"
          ],
          "analysis_max_2": [
            "eliminates project delays and penalty fees",
            "reduces staff resignation rates"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "engineers",
            "delegation",
            "blueprints",
            "drawings",
            "CAD",
            "delays"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think delegating blueprint sign-off authority to senior engineering leads is better for this consultancy than adopting a democratic leadership style? Justify your answer.",
        "model_answer": "Delegating sign-off authority empowers senior engineers directly [k], enabling instant sign-off on structural drawings [app] and eliminating $150,000 in late delivery penalty fees [an]. Conversely, adopting a democratic leadership style introduces consultative weekly design meetings [k], gathering ideas from 35 structural engineers [app], but group discussions can slow down urgent decision-making [an]. Overall, delegating sign-off authority is better because project bottlenecks stem from centralized approval delays [eval]; passing authority directly to qualified leads solves delivery delays immediately without waiting for weekly meetings [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "direct empowerment/instant bottleneck resolution",
            "consultative input/risk of slow group decisions"
          ],
          "application_max_2": [
            "structural drawings",
            "$150,000 penalty fees",
            "weekly design meetings",
            "35 structural engineers"
          ],
          "analysis_max_2": [
            "eliminates late delivery penalty fees",
            "slows down urgent decision-making through group discussion"
          ],
          "evaluation_max_2": [
            "weighs direct operational authority against consultative leadership in time-sensitive professional service context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "engineers",
            "delegation",
            "democratic",
            "autocratic",
            "blueprints",
            "drawings",
            "penalties"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_14",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A regional department store chain operates 5 retail stores as a Public Limited Company, employing 200 shop floor assistants and 25 middle managers across 5 hierarchical management levels. Operating for 15 years, the company generates $12m in annual sales revenue, but fixed wage overheads have surged to $4.2m.\n\nDue to aggressive price competition from online e-commerce retailers, store profits have fallen by 20%. The tall organizational hierarchy results in a long chain of command and narrow spans of control (4 subordinates per manager), causing customer feedback on product pricing to take weeks to reach executive directors. Store managers report being micro-managed and unable to launch local sales promotions without head-office authorization. To lower fixed costs and speed up market response, the board is evaluating delayering (removing 2 middle management levels to flatten the structure) versus downsizing shop floor assistants.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'delayering'.",
        "model_answer": "Removing one or more management levels from an organizational hierarchy to create a flatter structure [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "removing management levels/layers",
            "creating a flatter organizational structure"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two problems for this business of having a long chain of command.",
        "model_answer": "Problem 1: Slow communication speed [k], as customer feedback on pricing takes weeks to pass through 5 management levels [app]. Problem 2: Message distortion [k], as instructions regarding local sales promotions are altered as they pass down to 200 shop floor staff [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "slow communication speed",
            "message distortion/misinterpretation"
          ],
          "application_max_2": [
            "pricing feedback",
            "5 management levels",
            "local sales promotions",
            "200 shop floor staff"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "department stores",
            "chain of command",
            "shop floor",
            "middle managers",
            "hierarchy",
            "pricing"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this retail business of delayering its management structure.",
        "model_answer": "Benefit 1: Substantial reduction in fixed wage expenses [k], as removing 2 middle management tiers cuts redundant executive salaries from $4.2m overheads [app], directly improving store profitability [an]. Benefit 2: Wider spans of control and greater delegation [k], allowing store managers to approve local promotions quickly [app], improving responsiveness to e-commerce competitors [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "reduces management salary costs",
            "shortens communication chain/speeds up decision-making"
          ],
          "application_max_2": [
            "2 middle management tiers",
            "$4.2m wage overheads",
            "local sales promotions",
            "e-commerce competitors"
          ],
          "analysis_max_2": [
            "directly improves store profitability",
            "improves competitive responsiveness to e-commerce rivals"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "delayering",
            "middle managers",
            "wage overheads",
            "span of control",
            "retail",
            "stores"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think delayering middle management is better for this department store chain than downsizing shop floor assistants to cut wage expenses? Justify your answer.",
        "model_answer": "Delayering middle management removes expensive salary layers [k], directly reducing $4.2m wage overheads while widening spans of control [app] and speeding up pricing decisions [an]. On the other hand, downsizing shop floor assistants cuts lower-wage headcount [k], reducing floor coverage across 5 retail stores [app], but leads to longer customer queues and poorer service quality [an]. Overall, delayering middle management is better because falling profits stem from bureaucratic delay against e-commerce competitors [eval]; cutting middle managers lowers wage costs without damaging direct shop floor customer service [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "cuts expensive overheads/speeds up decisions",
            "lowers headcount costs/damages customer service"
          ],
          "application_max_2": [
            "$4.2m wage overheads",
            "5 retail stores",
            "shop floor coverage",
            "e-commerce competitors"
          ],
          "analysis_max_2": [
            "speeds up pricing decisions",
            "causes customer queues and poorer service quality"
          ],
          "evaluation_max_2": [
            "weighs administrative cost reduction against customer-facing operational impact in retail sector"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "delayering",
            "downsizing",
            "middle managers",
            "shop floor",
            "assistants",
            "wage overheads",
            "stores"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_15",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A medical equipment manufacturing plant operates as a Private Limited Company, employing 90 factory technicians and 6 research scientists. Operating for 10 years, the business generates $6.8m in annual sales revenue producing specialized surgical tools and diagnostic imaging devices.\n\nFollowing the unexpected resignation of the Chief Research Scientist, the company faces an urgent need to hire a qualified replacement offering an annual salary package of $95,000. Executive directors are preparing a person specification detailing required qualifications, including a doctorate in biomedical engineering and at least 5 years of diagnostic product development experience. Management is debating recruitment strategies: using internal recruitment to promote an existing senior research scientist or external recruitment via specialized executive headhunter agencies to attract candidates from competitor medical device firms.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'person specification'.",
        "model_answer": "A document listing the required qualifications, skills, experience, and personal qualities for a job candidate [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "document detailing candidate requirements",
            "qualifications, skills, experience, personal qualities needed"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two items that should be included in the person specification for the Chief Research Scientist role.",
        "model_answer": "Item 1: Specialized educational qualification [k], specifically a doctorate degree in biomedical engineering [app]. Item 2: Specific work experience [k], requiring at least 5 years developing diagnostic imaging devices [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "educational qualifications",
            "relevant work experience/technical skills"
          ],
          "application_max_2": [
            "doctorate in biomedical engineering",
            "5 years diagnostic product experience",
            "surgical tools",
            "Chief Research Scientist"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "doctorate",
            "biomedical",
            "scientists",
            "diagnostic",
            "surgical",
            "specification"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this medical firm of using internal recruitment to fill the scientist vacancy.",
        "model_answer": "Benefit 1: Lower recruitment costs and time savings [k], avoiding expensive executive headhunter agency fees for the $95,000 role [app], allowing rapid replacement [an]. Benefit 2: Known abilities and culture fit [k], as promoting an existing research scientist ensures prior understanding of surgical tool production safety standards [app], reducing performance risk [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "lower recruitment costs/time savings",
            "candidate capability is known/familiar with culture"
          ],
          "application_max_2": [
            "$95,000 salary package",
            "existing research scientist",
            "surgical tool safety standards",
            "headhunter fees"
          ],
          "analysis_max_2": [
            "allows rapid vacancy replacement",
            "reduces candidate failure/performance risk"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "scientists",
            "internal recruitment",
            "$95,000",
            "surgical",
            "biomedical",
            "headhunter"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think this medical equipment firm should use external recruitment agencies or internal recruitment to fill the Chief Research Scientist position? Justify your answer.",
        "model_answer": "External recruitment brings in fresh industry ideas and specialized diagnostic expertise [k], attracting top talent from rival medical firms [app] and driving new product innovation [an]. However, external headhunter agencies charge high placement fees [k] for $95,000 salary roles [app], and external hires take months to adapt to factory operations [an]. Overall, external recruitment is better because developing cutting-edge medical devices requires top-tier scientific expertise [eval]; bringing in fresh biomedical innovation outweighs agency recruitment fees when developing patented medical devices [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "brings fresh ideas/external technical expertise",
            "high recruitment agency fees/longer induction time"
          ],
          "application_max_2": [
            "rival medical firms",
            "$95,000 salary package",
            "diagnostic devices",
            "biomedical innovation"
          ],
          "analysis_max_2": [
            "drives new product innovation",
            "increases cash outflows and extends induction period"
          ],
          "evaluation_max_2": [
            "weighs external technical innovation against recruitment cost and onboarding delays in high-tech manufacturing context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "scientists",
            "external recruitment",
            "internal recruitment",
            "$95,000",
            "headhunter",
            "diagnostic",
            "biomedical"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_16",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A commercial banking network operates 12 regional branch offices as a Public Limited Company, employing 140 bank tellers and customer service representatives. Operating for 14 years, the financial institution generates $11.5m in annual revenue providing personal bank accounts and commercial mortgage loans.\n\nRecent internal compliance audits revealed a 25% increase in loan processing errors and customer complaints regarding incorrect financial advice. To solve these operational quality issues, the bank is recruiting 15 new financial advisory specialists ($48,000 annual salary). The HR manager must select an effective selection procedure. Option 1 involves conducting short, structured job interviews combined with cv screening. Option 2 involves running 2-day selection assessment centers featuring role-play financial advice scenarios, numerical aptitude tests, and group problem-solving exercises. HR must balance selection costs and recruitment speed against compliance risks.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Identify two selection methods a business could use when hiring employees.",
        "model_answer": "1. Job interviews [1].\n2. Selection assessment centers / Aptitude testing [1].",
        "mark_scheme": {
          "knowledge_max_2": [
            "job interviews",
            "assessment centers",
            "aptitude/psychometric testing",
            "CV/application screening"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two reasons why thorough candidate selection is important for this banking institution.",
        "model_answer": "Reason 1: Reduces financial loan processing errors [k], ensuring advisory specialists comply with mortgage regulations across 12 branch offices [app]. Reason 2: Improves customer satisfaction [k] by providing accurate advice on personal bank accounts [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "reduces operational errors/regulatory breach risks",
            "improves customer service quality/satisfaction"
          ],
          "application_max_2": [
            "loan processing errors",
            "12 branch offices",
            "mortgage regulations",
            "personal bank accounts"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "bank",
            "advisory",
            "mortgage",
            "tellers",
            "loan processing",
            "compliance"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two advantages to this bank of using selection assessment centers with role-play scenarios.",
        "model_answer": "Benefit 1: Tests practical problem-solving and communication skills under pressure [k], evaluating how applicants handle realistic financial advice scenarios [app], reducing compliance failure risks [an]. Benefit 2: Measures numerical and analytical accuracy [k] through aptitude tests [app], ensuring candidates possess required competence for $48,000 advisory roles [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "evaluates practical skills under pressure",
            "accurately measures numerical/analytical competence"
          ],
          "application_max_2": [
            "role-play financial advice scenarios",
            "numerical aptitude tests",
            "$48,000 advisory roles",
            "loan compliance"
          ],
          "analysis_max_2": [
            "reduces compliance failure risks",
            "ensures candidates possess necessary technical competence"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "bank",
            "assessment centers",
            "role-play",
            "aptitude",
            "advisory",
            "mortgage"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think using selection assessment centers is better for this bank than relying on structured job interviews? Justify your answer.",
        "model_answer": "Selection assessment centers rigorously evaluate candidate competence through role-play advice scenarios and aptitude tests [k], selecting candidates who avoid loan processing errors [app] and lowering compliance risks [an]. However, assessment centers are expensive and time-consuming to organize [k] across 12 branch locations [app], taking weeks longer than short interviews [an]. Overall, assessment centers are better because loan processing errors have increased by 25% [eval]; thorough testing of financial advice competence justifies higher selection costs to protect bank compliance reputation [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "rigorous skills evaluation/reduces compliance risks",
            "high financial cost/slow recruitment process"
          ],
          "application_max_2": [
            "role-play scenarios",
            "25% error increase",
            "12 branch locations",
            "mortgage advice"
          ],
          "analysis_max_2": [
            "lowers compliance breach risks",
            "delays recruitment completion"
          ],
          "evaluation_max_2": [
            "weighs selection rigor against time and financial expense in regulated financial services context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "assessment centers",
            "interviews",
            "bank",
            "advisory",
            "mortgage",
            "compliance",
            "role-play"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_17",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "An industrial robotics manufacturing plant operates as a Private Limited Company, employing 70 assembly line technicians and 12 mechanical engineers. Operating for 6 years, the enterprise generates $8.4m in annual sales revenue manufacturing automated assembly arms for commercial car manufacturers, paying technicians fixed annual salaries of $52,000.\n\nThe plant recently invested $1.5m in advanced 3D laser-welding technology to increase factory output speed. However, technicians lack technical experience with the new equipment, leading to high defect rates (12% of welded robotic arms fail quality control) and frequent emergency machine shutdowns. The HR director must implement a comprehensive technical training strategy. Option 1 is implementing on-the-job training led by senior mechanical engineers on the factory floor during active shifts. Option 2 is enrolling technicians in off-the-job training courses hosted at an external engineering technical institute.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'off-the-job training'.",
        "model_answer": "Training that takes place away from the normal workplace, such as at a college or external training center [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "training taking place away from normal work station",
            "at external college, training institute, or venue"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two benefits to this business of training its assembly line technicians.",
        "model_answer": "Benefit 1: Reduced product defect rates [k] when operating 3D laser-welding machinery to build automated robotic arms [app]. Benefit 2: Improved workplace safety and reduced shutdowns [k], preventing emergency machine downtime on $52,000 salary production lines [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "reduces defect rates/improves quality",
            "improves workplace safety/reduces machine downtime"
          ],
          "application_max_2": [
            "3D laser-welding machinery",
            "robotic arms",
            "emergency machine shutdowns",
            "technicians"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "technicians",
            "welding",
            "robotic arms",
            "defects",
            "laser-welding",
            "factory"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two disadvantages to this robotics plant of using on-the-job training on the factory floor.",
        "model_answer": "Disadvantage 1: Disruption to active production [k], as senior mechanical engineers must pause welding automated arms to instruct technicians [app], slowing factory output [an]. Disadvantage 2: Risk of bad working habits being passed on [k] if senior engineers use informal shortcuts on $1.5m laser-welding equipment [app], causing ongoing product defects [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "workplace disruption/slower production during training",
            "risk of passing on bad habits/informal shortcuts"
          ],
          "application_max_2": [
            "senior mechanical engineers",
            "welding automated arms",
            "$1.5m laser-welding equipment",
            "factory floor"
          ],
          "analysis_max_2": [
            "slows overall factory production output",
            "causes ongoing product defects and quality failures"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "technicians",
            "on-the-job",
            "engineers",
            "welding",
            "robotic arms",
            "factory floor"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think enrolling technicians in off-the-job training at an external technical institute is better for this robotics firm than providing on-the-job training? Justify your answer.",
        "model_answer": "Off-the-job training provides expert instruction in a dedicated environment [k], allowing 70 technicians to master complex 3D laser-welding software without work distractions [app], directly lowering 12% defect rates [an]. On the other hand, on-the-job training is cheaper and practical [k], as technicians practice directly on car robotic assembly arms [app], but disrupts senior engineers during active shifts [an]. Overall, off-the-job training at an external institute is better because $1.5m welding equipment requires precise technical mastery [eval]; dedicated training eliminates expensive quality defects before technicians operate factory machinery [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "expert instruction/no workplace disruption",
            "lower cost/learning in real work environment"
          ],
          "application_max_2": [
            "70 technicians",
            "12% defect rates",
            "3D laser-welding software",
            "robotic assembly arms"
          ],
          "analysis_max_2": [
            "lowers product defect rates",
            "disrupts senior engineers during active factory shifts"
          ],
          "evaluation_max_2": [
            "weighs specialized external instruction against cost and disruption in high-tech manufacturing context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "technicians",
            "off-the-job",
            "on-the-job",
            "welding",
            "robotic arms",
            "defects",
            "institute"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_18",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A customer service call center operates as a Private Limited Company, employing 180 customer support agents and 15 team leaders. Operating for 4 years, the company generates $5.0m in annual revenue handling telecommunications account queries, with wage expenses totaling $2.2m.\n\nThe call center suffers from a 50% agent turnover rate within the first 60 days of employment. Exit interviews reveal that new hires receive minimal initial orientation, leading to confusion over billing software, customer complaints, and job stress. Simultaneously, the introduction of automated AI chat systems requires downsizing workforce numbers by 30 agents. The HR director must resolve two pressing issues: evaluating whether to implement a structured 1-week induction training program to reduce new agent resignations and selecting criteria for voluntary vs compulsory redundancy to downsize the workforce fairly.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'redundancy'.",
        "model_answer": "When an employee's job position is no longer needed by the business, leading to termination of employment [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "when a job position is no longer required",
            "employee is dismissed because job role ceases to exist"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two contents that should be included in an induction training program for customer support agents.",
        "model_answer": "Content 1: Navigation of company software [k], teaching recruits how to operate telecommunications billing software [app]. Content 2: Overview of health and safety and workplace facilities [k], introducing agents to call center emergency procedures and team leaders [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "company software/systems instruction",
            "health & safety/workplace rules and facilities orientation"
          ],
          "application_max_2": [
            "telecommunications billing software",
            "call center emergency procedures",
            "15 team leaders",
            "support agents"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "agents",
            "billing",
            "telecommunications",
            "call center",
            "induction",
            "software"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two benefits to this business of implementing a structured 1-week induction training program.",
        "model_answer": "Benefit 1: Settles new recruits quickly [k], helping 180 support agents navigate telecommunications billing software efficiently [app], reducing initial job stress and early resignations [an]. Benefit 2: Improves customer service accuracy [k], reducing handling errors during account queries [app], which increases client retention and lowers recruitment expenses [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "settles recruits quickly/reduces early turnover",
            "improves service accuracy/customer satisfaction"
          ],
          "application_max_2": [
            "180 support agents",
            "telecommunications billing software",
            "account queries",
            "50% turnover rate"
          ],
          "analysis_max_2": [
            "reduces job stress and early resignations",
            "lowers recruitment expenses and improves retention"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "agents",
            "induction",
            "billing",
            "telecommunications",
            "turnover",
            "queries"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think offering voluntary redundancy packages is a better method for downsizing 30 call center agents than compulsory redundancy? Justify your answer.",
        "model_answer": "Offering voluntary redundancy allows staff to choose to leave in exchange for financial payout [k], preserving morale among remaining telecommunications agents [app] and maintaining goodwill [an]. However, voluntary redundancy may lead to top-performing agents leaving [k], depriving the call center of experienced support staff [app] and increasing severance payout expenses [an]. Overall, voluntary redundancy is better because compulsory layoffs cause widespread anxiety and union resistance [eval]; voluntary packages protect workforce motivation among remaining agents operating alongside new AI chat systems [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "protects workforce morale/avoids union conflict",
            "risk of losing key skilled staff/higher severance costs"
          ],
          "application_max_2": [
            "telecommunications agents",
            "30 agents",
            "AI chat systems",
            "$2.2m wage expenses"
          ],
          "analysis_max_2": [
            "maintains goodwill and remaining staff morale",
            "deprives business of experienced support staff"
          ],
          "evaluation_max_2": [
            "weighs workforce morale protection against loss of key skilled personnel in call center downsizing context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "agents",
            "redundancy",
            "voluntary",
            "compulsory",
            "telecommunications",
            "call center",
            "AI"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_19",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "An international seaport logistics company operates across 4 container terminals as a Public Limited Company, employing 160 dock supervisors and crane operators. Operating for 12 years, the business generates $14m in annual revenue loading and offloading maritime cargo vessels.\n\nInternal communication breakdowns between seaport logistics managers and crane operators have caused severe container loading delays, resulting in $300,000 in annual port penalty fees. Managers currently rely on formal written memos and lengthy technical email chains to communicate cargo loading schedules. Operators report information overload and technical misunderstandings regarding container weight specifications. Language barriers among multicultural dock workers further aggravate miscommunication. The board of directors is deciding between two communication solutions: introducing daily 15-minute face-to-face shift briefing meetings or equipping crane operators with 2-way digital radio headsets for instant verbal communication.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'internal communication'.",
        "model_answer": "The exchange of information and messages between people or departments within the same business [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "exchange of information/messages",
            "between employees/departments inside the same business"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two communication barriers present in this seaport logistics company.",
        "model_answer": "Barrier 1: Information overload and technical jargon [k], as lengthy email chains containing complex container weight specifications confuse operators [app]. Barrier 2: Language barriers [k], as multicultural dock workers misinterpret written shift memos [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "information overload/technical jargon",
            "language barriers/multicultural workforce"
          ],
          "application_max_2": [
            "container weight specifications",
            "lengthy email chains",
            "multicultural dock workers",
            "written shift memos"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "seaport",
            "crane operators",
            "memos",
            "container",
            "dock workers",
            "cargo"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two consequences to this company of ineffective internal communication.",
        "model_answer": "Consequence 1: Increased financial penalty expenses [k], as container loading delays result in $300,000 in annual port fees [app], reducing profit margins [an]. Consequence 2: Operational inefficiency and cargo delays [k], causing maritime cargo vessels to miss departure windows [app], damaging relationships with shipping clients [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "increased penalty costs/financial loss",
            "operational delays/damaged customer relationships"
          ],
          "application_max_2": [
            "$300,000 port penalty fees",
            "container loading delays",
            "maritime cargo vessels",
            "shipping clients"
          ],
          "analysis_max_2": [
            "reduces business profit margins",
            "damages client relationships with shipping firms"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "$300,000",
            "penalty",
            "crane operators",
            "container",
            "cargo",
            "seaport",
            "delays"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think equipping crane operators with 2-way digital radio headsets is a better communication method for this seaport firm than holding daily face-to-face shift briefings? Justify your answer.",
        "model_answer": "Equipping crane operators with 2-way digital radios allows real-time verbal communication [k], enabling immediate clarification of container weight changes while operating cranes [app] and reducing $300,000 port delays [an]. However, radio headsets can be disrupted by loud seaport machinery noise [k] across 4 terminals [app], leading to misheard verbal commands [an]. Overall, 2-way digital radio headsets are better because container loading is a continuous, real-time operation [eval]; instant verbal updates while operating cranes prevent costly delays far better than a single briefing held before the shift starts [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "real-time instant communication/no delay",
            "background noise disruption/risk of mishearing"
          ],
          "application_max_2": [
            "2-way digital radios",
            "container weight changes",
            "$300,000 port delays",
            "4 terminals"
          ],
          "analysis_max_2": [
            "prevents container loading delays",
            "causes misheard verbal commands in noisy dock environments"
          ],
          "evaluation_max_2": [
            "weighs real-time operational feedback against static pre-shift briefings in fast-paced logistics context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "headsets",
            "briefings",
            "crane operators",
            "seaport",
            "container",
            "cargo",
            "radios",
            "$300,000"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  },
  {
    "scenario_id": "P1_U2_SET_20",
    "unit": "Unit 2: People in Business",
    "scenario_stem": "A hospital equipment maintenance business operates as a Private Limited Company, employing 45 field service engineers and 8 customer dispatch controllers. Operating for 9 years, the company generates $4.1m in annual sales revenue repairing MRI scanners and X-ray machines for public hospitals.\n\nField service engineers operate remotely across the country, paid hourly rates ($35 per hour). Inadequate external communication between dispatch controllers and field engineers has caused severe service delays. Dispatchers currently send emergency repair orders via written SMS text messages, but engineers frequently miss messages while working inside shielded hospital imaging rooms. Hospital clients complain that emergency breakdown response times exceed 6 hours, breaching service contracts. Management is deciding between launching a dedicated mobile service app with automated push notifications or establishing a 24/7 centralized telephone call dispatch center.",
    "questions": [
      {
        "part": "a",
        "mark_value": 2,
        "question_text": "Define 'external communication'.",
        "model_answer": "The exchange of information and messages between a business and external individuals or organizations [2].",
        "mark_scheme": {
          "knowledge_max_2": [
            "exchange of information/messages",
            "between business and outside stakeholders/customers/suppliers"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": []
        }
      },
      {
        "part": "b",
        "mark_value": 4,
        "question_text": "Explain two communication barriers present in this equipment maintenance business.",
        "model_answer": "Barrier 1: Physical environment barriers [k], as MRI scanner shielded rooms block mobile phone signals for field engineers [app]. Barrier 2: Inappropriate communication medium [k], as unread SMS text messages fail to alert staff to emergency hospital repairs [app].",
        "mark_scheme": {
          "knowledge_max_2": [
            "physical environment/technical signal barriers",
            "inappropriate choice of communication medium"
          ],
          "application_max_2": [
            "MRI scanner shielded rooms",
            "45 field engineers",
            "unread SMS text messages",
            "emergency hospital repairs"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "engineers",
            "MRI",
            "X-ray",
            "SMS",
            "hospital",
            "dispatch"
          ]
        }
      },
      {
        "part": "c",
        "mark_value": 6,
        "question_text": "Explain two consequences to this maintenance firm of poor communication between dispatchers and field engineers.",
        "model_answer": "Consequence 1: Service level contract breaches [k], as emergency repair response times exceed 6 hours for hospital clients [app], leading to financial penalty fines [an]. Consequence 2: Loss of customer goodwill and contracts [k], as public hospitals cancel maintenance agreements for X-ray machines [app], reducing annual sales revenue below $4.1m [an].",
        "mark_scheme": {
          "knowledge_max_2": [
            "contractual breaches/financial penalties",
            "loss of customer goodwill/cancelled contracts"
          ],
          "application_max_2": [
            "6-hour response times",
            "public hospital clients",
            "X-ray machines",
            "$4.1m sales revenue"
          ],
          "analysis_max_2": [
            "results in financial penalty fines",
            "reduces annual sales revenue and market share"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "engineers",
            "MRI",
            "X-ray",
            "hospitals",
            "$4.1m",
            "dispatch",
            "contract"
          ]
        }
      },
      {
        "part": "d",
        "mark_value": 8,
        "question_text": "Do you think launching a dedicated mobile service app with push notifications is better for this business than establishing a 24/7 centralized telephone dispatch center? Justify your answer.",
        "model_answer": "Launching a mobile service app provides automated push notifications and job tracking [k], sending job alerts to 45 engineers instantly when they leave hospital imaging rooms [app] and lowering response times below 6 hours [an]. However, a mobile app still relies on cellular data connections [k] inside hospital buildings [app], which may delay urgent breakdown alerts [an]. Overall, a 24/7 centralized telephone dispatch center is better because direct telephone calls allow personal confirmation [eval]; dispatchers can verbally confirm an engineer has received an emergency MRI repair order, ensuring immediate response without relying solely on unread app notifications [eval].",
        "mark_scheme": {
          "knowledge_max_2": [
            "instant automated tracking/lower operating cost",
            "verbal confirmation/direct two-way contact"
          ],
          "application_max_2": [
            "45 field engineers",
            "hospital imaging rooms",
            "6-hour response times",
            "MRI repair orders"
          ],
          "analysis_max_2": [
            "lowers emergency response times",
            "ensures immediate confirmation of urgent jobs"
          ],
          "evaluation_max_2": [
            "weighs automated digital notifications against direct verbal confirmation in critical medical repair context"
          ]
        },
        "qwen_marking_keys": {
          "valid_app_words": [
            "engineers",
            "app",
            "telephone",
            "dispatch",
            "MRI",
            "X-ray",
            "hospitals",
            "notifications"
          ],
          "deterministic_rules": {
            "if_app_words_missing": "Cap AO2 Application score at 0",
            "if_no_eval_word": "Cap AO4 Evaluation score at 0"
          }
        }
      }
    ]
  }
];

export function getPaper1ScenariosByUnit(unitNum: 1 | 2): Paper1ScenarioSet[] {
  const matchStr = unitNum === 1 ? "Unit 1" : "Unit 2";
  return PAPER1_DATABASE.filter((s) => s.unit.includes(matchStr));
}

export function getPaper1ScenarioById(id: string): Paper1ScenarioSet | undefined {
  return PAPER1_DATABASE.find((s) => s.scenario_id === id);
}

export function getRandomPaper1Scenario(unitNum?: 1 | 2): Paper1ScenarioSet {
  const pool = unitNum ? getPaper1ScenariosByUnit(unitNum) : PAPER1_DATABASE;
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex] || PAPER1_DATABASE[0];
}
