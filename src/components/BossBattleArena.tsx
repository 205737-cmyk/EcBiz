import React, { useState, useEffect, useRef, useMemo } from "react";
import { awardBonusStudyCoins, loadSubmissions } from "../lib/cookies";
import { ArrowLeft, Shield, Zap, Sparkles, Heart, Award, RefreshCw, Volume2, VolumeX, Crosshair, ShoppingBag } from "lucide-react";

interface BossQuestion {
  id: string;
  syllabus: "0264" | "0450" | "0455";
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const BOSS_QUESTIONS: BossQuestion[] = [
  {
    id: "bq_1",
    syllabus: "0455",
    topic: "Factors of Production",
    question: "What is the factor reward earned by owners of Capital?",
    options: ["Rent", "Wages", "Interest", "Profit"],
    correctIndex: 2,
    explanation: "Capital earns Interest as its factor reward (Land earns Rent, Labour earns Wages, Enterprise earns Profit).",
  },
  {
    id: "bq_2",
    syllabus: "0264",
    topic: "Cash Flow vs Profit",
    question: "Which of the following is an immediate cash outflow that does NOT appear in the Income Statement?",
    options: ["Purchase of non-current asset with cash", "Cost of sales", "Staff salaries", "Depreciation expense"],
    correctIndex: 0,
    explanation: "Purchasing a capital machine with cash is a cash outflow immediately, but appears on the Balance Sheet, not Income Statement.",
  },
  {
    id: "bq_3",
    syllabus: "0455",
    topic: "Opportunity Cost",
    question: "A government chooses to build a new airport instead of five modern hospitals. What is the opportunity cost?",
    options: ["The money cost of the airport", "The five modern hospitals forgone", "The taxes paid by citizens", "Future inflation"],
    correctIndex: 1,
    explanation: "Opportunity cost is the next best alternative forgone when making an economic decision.",
  },
  {
    id: "bq_4",
    syllabus: "0264",
    topic: "Marketing Mix (4Ps)",
    question: "Which pricing strategy sets a high initial price to target early adopters before lowering it later?",
    options: ["Penetration pricing", "Price skimming", "Cost-plus pricing", "Competitive pricing"],
    correctIndex: 1,
    explanation: "Price skimming skims high profit margins from enthusiastic early adopters before lowering price for mass market.",
  },
  {
    id: "bq_5",
    syllabus: "0455",
    topic: "Fiscal Policy",
    question: "If an economy enters recession with high unemployment, which fiscal policy intervention stimulates aggregate demand?",
    options: ["Increasing income tax rates", "Decreasing public spending", "Lowering taxes and increasing government spending", "Raising interest rates"],
    correctIndex: 2,
    explanation: "Expansionary fiscal policy involves lowering tax rates and raising government infrastructure/healthcare spending.",
  },
  {
    id: "bq_6",
    syllabus: "0264",
    topic: "Economies of Scale",
    question: "Purchasing materials in bulk at significant supplier discounts is an example of which economy of scale?",
    options: ["Financial economy", "Purchasing / Commercial economy", "Managerial economy", "Risk-bearing economy"],
    correctIndex: 1,
    explanation: "Bulk-buying discounts reduce the average cost per unit, forming a Purchasing / Commercial economy of scale.",
  },
  {
    id: "bq_7",
    syllabus: "0455",
    topic: "Price Elasticity of Demand",
    question: "If PED for petrol is -0.3, demand is classified as:",
    options: ["Price elastic", "Unitary elastic", "Price inelastic", "Perfectly elastic"],
    correctIndex: 2,
    explanation: "Since |PED| < 1 (0.3 < 1), quantity demanded changes by a smaller proportion than price, so demand is price inelastic.",
  },
  {
    id: "bq_8",
    syllabus: "0264",
    topic: "Working Capital",
    question: "What is the formula for Working Capital?",
    options: ["Total Assets - Total Liabilities", "Current Assets - Current Liabilities", "Gross Profit - Overheads", "Sales Revenue - Cost of Sales"],
    correctIndex: 1,
    explanation: "Working Capital = Current Assets minus Current Liabilities, measuring day-to-day liquidity.",
  },
  {
    id: "bq_9",
    syllabus: "0455",
    topic: "Monetary Policy",
    question: "To combat high inflation of 12%, a Central Bank will typically:",
    options: ["Lower the base interest rate", "Raise the base interest rate", "Print more money", "Reduce bank reserve ratios"],
    correctIndex: 1,
    explanation: "Raising base interest rates increases borrowing costs and encourages saving, dampening consumer expenditure and inflation.",
  },
  {
    id: "bq_10",
    syllabus: "0264",
    topic: "Organisational Structure",
    question: "A wide span of control typically leads to:",
    options: ["Many hierarchical layers", "A flat organisational structure with fewer management tiers", "Tighter individual supervision", "Slower communication"],
    correctIndex: 1,
    explanation: "When managers supervise many subordinates (wide span), the organisation requires fewer layers, creating a flat structure.",
  },
  {
    id: "bq_11",
    syllabus: "0455",
    topic: "Trade Balance",
    question: "A trade deficit occurs when a nation's:",
    options: ["Exports of goods and services exceed imports", "Imports of goods and services exceed exports", "Tax receipts exceed expenditure", "Currency appreciates"],
    correctIndex: 1,
    explanation: "When visible and invisible imports exceed export earnings, the current account experiences a trade deficit.",
  },
  {
    id: "bq_12",
    syllabus: "0264",
    topic: "Production Methods",
    question: "Which production method produces one unique product specifically to customer specifications from start to finish?",
    options: ["Flow production", "Batch production", "Job production", "Mass customisation"],
    correctIndex: 2,
    explanation: "Job production produces single, bespoke, or customized items from start to completion before starting another.",
  },
];

interface ArmourItem {
  id: string;
  name: string;
  icon: string;
  damagePerHit: number;
  cost: number;
  description: string;
}

const ARMOUR_TIERS: ArmourItem[] = [
  { id: "starter", name: "Candidate Uniform", icon: "🥋", damagePerHit: 30, cost: 0, description: "Standard exam uniform. Takes 30 damage per hit." },
  { id: "bronze", name: "Prefect Blazer", icon: "🛡️", damagePerHit: 22, cost: 40, description: "Sturdy woven polyester. Takes 22 damage per hit." },
  { id: "iron", name: "Kevlar Formula Sheet", icon: "📜", damagePerHit: 14, cost: 100, description: "Laminated syllabus equations absorb kinetic impact. Takes 14 damage." },
  { id: "diamond", name: "Cambridge Diamond Robe", icon: "💎", damagePerHit: 6, cost: 220, description: "Mythic examiner regalia. Deflects almost all damage (6 damage)." },
];

interface CharacterSkin {
  id: string;
  name: string;
  icon: string;
  cost: number;
}

const CHARACTERS: CharacterSkin[] = [
  { id: "dino", name: "Dino Scholar", icon: "🦖", cost: 0 },
  { id: "knight", name: "Adam Smith Knight", icon: "🤺", cost: 30 },
  { id: "wizard", name: "Keynesian Mage", icon: "🧙‍♂️", cost: 80 },
  { id: "cyber", name: "Audit Cyborg", icon: "🤖", cost: 150 },
];

interface BossConfig {
  id: string;
  name: string;
  title: string;
  icon: string;
  color: string;
  maxHp: number;
  attackIntervalMs: number;
  bgGradient: string;
}

const BOSSES: BossConfig[] = [
  {
    id: "tariff_troll",
    name: "Tariff Troll",
    title: "Guardian of Protectionism",
    icon: "🧌",
    color: "#e11d48",
    maxHp: 200,
    attackIntervalMs: 12000,
    bgGradient: "from-rose-950/60 via-neutral-900 to-black",
  },
  {
    id: "cashflow_kraken",
    name: "Cash-Flow Kraken",
    title: "Terror of Insolvency",
    icon: "🐙",
    color: "#0284c7",
    maxHp: 320,
    attackIntervalMs: 10500,
    bgGradient: "from-cyan-950/60 via-neutral-900 to-black",
  },
  {
    id: "inflation_behemoth",
    name: "Inflation Behemoth",
    title: "Double-Digit Price Spiral",
    icon: "👹",
    color: "#ea580c",
    maxHp: 450,
    attackIntervalMs: 9000,
    bgGradient: "from-amber-950/60 via-neutral-900 to-black",
  },
  {
    id: "grand_examiner",
    name: "Cambridge Grand Examiner",
    title: "Final Boss · Grade Boundary 9",
    icon: "👑",
    color: "#9333ea",
    maxHp: 600,
    attackIntervalMs: 8000,
    bgGradient: "from-purple-950/60 via-neutral-900 to-black",
  },
];

interface BossBattleArenaProps {
  onBackToStudio: () => void;
  onOpenPracticeQuestion?: () => void;
}

export const BossBattleArena: React.FC<BossBattleArenaProps> = ({
  onBackToStudio,
}) => {
  // Sound synthesizer using Web Audio API
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const playTone = (freq: number, type: OscillatorType, duration: number, gainVal: number = 0.15) => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === "suspended") {
        audioCtxRef.current.resume();
      }
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {}
  };

  const playJumpSound = () => playTone(340, "square", 0.15, 0.1);
  const playShootSound = () => playTone(600, "sawtooth", 0.12, 0.1);
  const playHitSound = () => playTone(140, "triangle", 0.25, 0.2);
  const playCorrectSound = () => {
    playTone(523, "sine", 0.1, 0.2);
    setTimeout(() => playTone(659, "sine", 0.1, 0.2), 100);
    setTimeout(() => playTone(784, "sine", 0.25, 0.2), 200);
  };
  const playBossHurtSound = () => playTone(180, "sawtooth", 0.2, 0.15);

  // Coins persistent state
  const [coins, setCoins] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("ecbiz_study_coins");
      return saved ? parseInt(saved, 10) || 50 : 50;
    }
    return 50;
  });

  // Calculate real study time to calculate Pokemon-style Scholar Level
  const studyStats = useMemo(() => {
    const subs = loadSubmissions();
    const totalSubSeconds = subs.reduce((acc, s) => acc + (s.timeSpentSeconds || 60), 0);
    const scholarLevel = Math.max(1, Math.min(50, 1 + Math.floor(totalSubSeconds / 180)));
    const damageMultiplier = 1 + (scholarLevel - 1) * 0.1; // +10% attack power per level
    const maxHpBonus = (scholarLevel - 1) * 10;
    return {
      totalSubmissions: subs.length,
      totalStudyMinutes: Math.round(totalSubSeconds / 60),
      scholarLevel,
      damageMultiplier,
      maxHpBonus,
    };
  }, []);

  // Mod Upgrades
  const [equippedArmourId, setEquippedArmourId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("ecbiz_armour_id") || "starter";
    }
    return "starter";
  });

  const [equippedCharId, setEquippedCharId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("ecbiz_char_id") || "dino";
    }
    return "dino";
  });

  const [maxAmmo, setMaxAmmo] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("ecbiz_max_ammo");
      return saved ? parseInt(saved, 10) || 20 : 20;
    }
    return 20;
  });

  const [unlockedArmour, setUnlockedArmour] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("ecbiz_unlocked_armour");
        return saved ? JSON.parse(saved) : ["starter"];
      } catch {}
    }
    return ["starter"];
  });

  const [unlockedChars, setUnlockedChars] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("ecbiz_unlocked_chars");
        return saved ? JSON.parse(saved) : ["dino"];
      } catch {}
    }
    return ["dino"];
  });

  // Active equipped items
  const currentArmour = ARMOUR_TIERS.find((a) => a.id === equippedArmourId) || ARMOUR_TIERS[0];
  const currentChar = CHARACTERS.find((c) => c.id === equippedCharId) || CHARACTERS[0];

  // Battle State
  const [currentBossIndex, setCurrentBossIndex] = useState<number>(0);
  const activeBoss = BOSSES[currentBossIndex % BOSSES.length];

  const maxPlayerHp = 100 + studyStats.maxHpBonus;
  const [playerHp, setPlayerHp] = useState<number>(maxPlayerHp);
  const [bossHp, setBossHp] = useState<number>(activeBoss.maxHp);
  const [ammo, setAmmo] = useState<number>(maxAmmo);

  // Live Tokens mechanic: 3 Tokens = +1 Extra Life/Continue
  const [liveTokens, setLiveTokens] = useState<number>(0);
  const [extraLives, setExtraLives] = useState<number>(1);

  // Game flow states
  const [gameState, setGameState] = useState<"idle" | "playing" | "question_attack" | "game_over" | "boss_defeated" | "shop">("idle");
  const [activeQuestion, setActiveQuestion] = useState<BossQuestion | null>(null);
  const [questionTimer, setQuestionTimer] = useState<number>(15);
  const [questionFeedback, setQuestionFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);
  const [score, setScore] = useState<number>(0);
  const [bossAttackCharging, setBossAttackCharging] = useState<boolean>(false);
  const [floatingDamage, setFloatingDamage] = useState<{ id: number; text: string; x: number; y: number; color: string }[]>([]);

  // 2D Canvas Runner state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerRef = useRef({
    x: 80,
    y: 190,
    vy: 0,
    isJumping: false,
    width: 38,
    height: 48,
    frame: 0,
  });

  const projectilesRef = useRef<{ x: number; y: number; vx: number; isPlayer: boolean; color: string; id: number }[]>([]);
  const obstaclesRef = useRef<{ x: number; y: number; width: number; height: number; speed: number; id: number }[]>([]);
  const animationFrameRef = useRef<number | null>(null);
  const lastBossAttackTimeRef = useRef<number>(Date.now());

  // Trigger floating damage text
  const addFloatingText = (text: string, x: number, y: number, color: string = "#ef4444") => {
    const id = Date.now() + Math.random();
    setFloatingDamage((prev) => [...prev, { id, text, x, y, color }]);
    setTimeout(() => {
      setFloatingDamage((prev) => prev.filter((item) => item.id !== id));
    }, 1200);
  };

  // Start / Restart Battle
  const handleStartGame = (bossIdx: number = currentBossIndex) => {
    setCurrentBossIndex(bossIdx);
    const b = BOSSES[bossIdx % BOSSES.length];
    setPlayerHp(maxPlayerHp);
    setBossHp(b.maxHp);
    setAmmo(maxAmmo);
    setGameState("playing");
    setQuestionFeedback(null);
    setBossAttackCharging(false);
    projectilesRef.current = [];
    obstaclesRef.current = [];
    playerRef.current.y = 190;
    playerRef.current.vy = 0;
    lastBossAttackTimeRef.current = Date.now();
  };

  // Handle jump
  const handleJump = () => {
    if (gameState !== "playing") return;
    if (!playerRef.current.isJumping) {
      playerRef.current.vy = -13.5;
      playerRef.current.isJumping = true;
      playJumpSound();
    }
  };

  // Handle shoot
  const handleShoot = () => {
    if (gameState !== "playing") return;
    if (ammo <= 0) {
      addFloatingText("NO AMMO! Refill with Coins 🎯", 150, 100, "#f59e0b");
      return;
    }
    setAmmo((prev) => prev - 1);
    playShootSound();

    projectilesRef.current.push({
      x: playerRef.current.x + playerRef.current.width,
      y: playerRef.current.y + 16,
      vx: 12,
      isPlayer: true,
      color: "#38bdf8",
      id: Math.random(),
    });
  };

  // Handle Refill Ammo using coins
  const handleRefillAmmo = () => {
    const refillCost = 15;
    if (coins < refillCost) {
      addFloatingText("Need 15 Coins to Refill!", 150, 100, "#ef4444");
      return;
    }
    const newCoins = coins - refillCost;
    setCoins(newCoins);
    localStorage.setItem("ecbiz_study_coins", String(newCoins));
    setAmmo(maxAmmo);
    playCorrectSound();
    addFloatingText(`+${maxAmmo} Ammo Refilled! 🎯`, 100, 120, "#10b981");
  };

  // Trigger Prodigy Question Attack
  const triggerQuestionAttack = () => {
    setGameState("question_attack");
    setQuestionFeedback(null);
    setQuestionTimer(15);
    const randomQ = BOSS_QUESTIONS[Math.floor(Math.random() * BOSS_QUESTIONS.length)];
    setActiveQuestion(randomQ);
    playTone(400, "square", 0.3, 0.2);
  };

  // Answer question attack
  const handleSelectQuestionOption = (selectedIndex: number) => {
    if (!activeQuestion || questionFeedback) return;

    if (selectedIndex === activeQuestion.correctIndex) {
      // Correct! Massive counter attack + 1 Live Token + coins
      playCorrectSound();
      const critDamage = Math.round(55 * studyStats.damageMultiplier);
      const newBossHp = Math.max(0, bossHp - critDamage);
      setBossHp(newBossHp);

      // Earn +1 Live Token
      const updatedTokens = liveTokens + 1;
      let extraLivesAdded = 0;
      let finalTokens = updatedTokens;

      if (updatedTokens >= 3) {
        extraLivesAdded = Math.floor(updatedTokens / 3);
        finalTokens = updatedTokens % 3;
        setExtraLives((prev) => prev + extraLivesAdded);
        playCorrectSound();
      }
      setLiveTokens(finalTokens);

      // Earn coins & score
      const earnedCoins = 30;
      const updatedTotalCoins = awardBonusStudyCoins(earnedCoins);
      setCoins(updatedTotalCoins);
      setScore((prev) => prev + 250);

      setQuestionFeedback({
        isCorrect: true,
        text: `CRITICAL COUNTER-STRIKE! -${critDamage} HP dealt! +${earnedCoins} Coins & +1 Live Token earned! ${
          extraLivesAdded > 0 ? "✨ 3 TOKENS FORGED +1 EXTRA LIFE!" : ""
        }`,
      });

      setTimeout(() => {
        if (newBossHp <= 0) {
          setGameState("boss_defeated");
        } else {
          setGameState("playing");
          lastBossAttackTimeRef.current = Date.now();
        }
      }, 1800);
    } else {
      // Incorrect! Boss unleashes unmitigated blast
      playHitSound();
      const rawDamage = 40;
      const mitigatedDamage = Math.max(5, rawDamage - (30 - currentArmour.damagePerHit));
      const nextPlayerHp = Math.max(0, playerHp - mitigatedDamage);
      setPlayerHp(nextPlayerHp);

      setQuestionFeedback({
        isCorrect: false,
        text: `INCORRECT! Boss struck through defense! -${mitigatedDamage} HP. (Armour absorbed ${
          rawDamage - mitigatedDamage
        } damage). ${activeQuestion.explanation}`,
      });

      setTimeout(() => {
        if (nextPlayerHp <= 0) {
          if (extraLives > 0) {
            setExtraLives((prev) => prev - 1);
            setPlayerHp(maxPlayerHp);
            setGameState("playing");
            addFloatingText("REVIVED BY EXTRA LIFE! ❤️", 150, 100, "#10b981");
          } else {
            setGameState("game_over");
          }
        } else {
          setGameState("playing");
          lastBossAttackTimeRef.current = Date.now();
        }
      }, 2500);
    }
  };

  // Keyboard controls listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        handleJump();
      } else if (e.code === "KeyF" || e.code === "Enter") {
        e.preventDefault();
        handleShoot();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState, ammo]);

  // Question Attack countdown timer
  useEffect(() => {
    let timer: any = null;
    if (gameState === "question_attack" && questionTimer > 0 && !questionFeedback) {
      timer = setInterval(() => {
        setQuestionTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            // Timeout counts as incorrect
            handleSelectQuestionOption(-1);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameState, questionTimer, questionFeedback]);

  // Main 2D Canvas Loop (Dino Runner & Boss Arcade)
  useEffect(() => {
    if (gameState !== "playing") {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let running = true;
    const groundY = 230;

    const gameLoop = () => {
      if (!running) return;

      // Clear Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Grid / Arena Background
      ctx.fillStyle = "#0c1322";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Scrolling Grid Floor lines
      ctx.strokeStyle = "rgba(56, 189, 248, 0.15)";
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, groundY);
        ctx.lineTo(x - 20, canvas.height);
        ctx.stroke();
      }

      // Ground Line
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(canvas.width, groundY);
      ctx.stroke();

      // Update Player Physics
      const p = playerRef.current;
      p.vy += 0.65; // Gravity
      p.y += p.vy;

      if (p.y >= groundY - p.height) {
        p.y = groundY - p.height;
        p.vy = 0;
        p.isJumping = false;
      }

      // Draw Player Character (Sprite / Icon)
      ctx.save();
      ctx.font = "34px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(currentChar.icon, p.x + p.width / 2, p.y + p.height - 4);

      // Player Shadow
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(p.x + p.width / 2, groundY + 4, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw Boss on the Right
      const bossX = canvas.width - 90;
      const bossY = groundY - 80 + Math.sin(Date.now() / 250) * 8; // Floating animation

      ctx.save();
      ctx.font = "64px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(activeBoss.icon, bossX, bossY + 40);

      // Boss HP Mini Bar
      const bossBarWidth = 90;
      const bossBarX = bossX - bossBarWidth / 2;
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(bossBarX, bossY - 30, bossBarWidth, 8);
      ctx.fillStyle = activeBoss.color;
      const bossHpPct = Math.max(0, bossHp / activeBoss.maxHp);
      ctx.fillRect(bossBarX, bossY - 30, bossBarWidth * bossHpPct, 8);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      ctx.strokeRect(bossBarX, bossY - 30, bossBarWidth, 8);
      ctx.restore();

      // Spawn Obstacles (Exam Traps / Audit Missiles)
      if (Math.random() < 0.015 && obstaclesRef.current.length < 3) {
        obstaclesRef.current.push({
          x: canvas.width,
          y: groundY - 32,
          width: 24,
          height: 32,
          speed: 4.5,
          id: Math.random(),
        });
      }

      // Update & Draw Obstacles
      for (let i = obstaclesRef.current.length - 1; i >= 0; i--) {
        const obs = obstaclesRef.current[i];
        obs.x -= obs.speed;

        // Draw Obstacle (Red Exam Paper / Trap)
        ctx.save();
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeStyle = "#fca5a5";
        ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
        ctx.font = "14px sans-serif";
        ctx.fillText("⚠️", obs.x + 3, obs.y + 20);
        ctx.restore();

        // Collision with Player
        if (
          p.x < obs.x + obs.width &&
          p.x + p.width > obs.x &&
          p.y < obs.y + obs.height &&
          p.y + p.height > obs.y
        ) {
          // Obstacle Hit! Takes armour-reduced damage
          obstaclesRef.current.splice(i, 1);
          playHitSound();
          const dmg = currentArmour.damagePerHit;
          setPlayerHp((prev) => {
            const next = Math.max(0, prev - dmg);
            if (next <= 0) {
              if (extraLives > 0) {
                setExtraLives((el) => el - 1);
                addFloatingText("REVIVED BY EXTRA LIFE! ❤️", 150, 100, "#10b981");
                return maxPlayerHp;
              } else {
                setGameState("game_over");
              }
            }
            return next;
          });
          addFloatingText(`-${dmg} HP! (Armour: ${currentArmour.name})`, p.x, p.y - 10, "#ef4444");
          continue;
        }

        // Remove offscreen
        if (obs.x + obs.width < 0) {
          obstaclesRef.current.splice(i, 1);
          setScore((s) => s + 10);
        }
      }

      // Update & Draw Projectiles
      for (let i = projectilesRef.current.length - 1; i >= 0; i--) {
        const proj = projectilesRef.current[i];
        proj.x += proj.vx;

        // Draw projectile
        ctx.save();
        ctx.fillStyle = proj.color;
        ctx.shadowColor = proj.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Hit Boss
        if (proj.isPlayer && proj.x >= bossX - 30) {
          projectilesRef.current.splice(i, 1);
          playBossHurtSound();
          const baseDamage = Math.round(18 * studyStats.damageMultiplier);
          const nextBossHp = Math.max(0, bossHp - baseDamage);
          setBossHp(nextBossHp);
          setScore((s) => s + 35);
          addFloatingText(`-${baseDamage} Hit!`, bossX - 20, bossY - 20, "#38bdf8");

          if (nextBossHp <= 0) {
            setGameState("boss_defeated");
            return;
          }
          continue;
        }

        // Remove offscreen
        if (proj.x > canvas.width || proj.x < 0) {
          projectilesRef.current.splice(i, 1);
        }
      }

      // Check Boss Attack Interval -> Triggers Prodigy Question Attack!
      const timeSinceLastBossAttack = Date.now() - lastBossAttackTimeRef.current;
      if (timeSinceLastBossAttack >= activeBoss.attackIntervalMs) {
        lastBossAttackTimeRef.current = Date.now();
        triggerQuestionAttack();
        return;
      }

      // Show charging aura if question attack is approaching (within 2s)
      if (timeSinceLastBossAttack >= activeBoss.attackIntervalMs - 2000) {
        setBossAttackCharging(true);
      } else {
        setBossAttackCharging(false);
      }

      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animationFrameRef.current = requestAnimationFrame(gameLoop);
    return () => {
      running = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gameState, bossHp, currentArmour, currentChar, activeBoss, studyStats, extraLives, maxPlayerHp]);

  // Mod Purchase Handlers
  const handleBuyArmour = (armour: ArmourItem) => {
    if (coins < armour.cost) return;
    const newCoins = coins - armour.cost;
    setCoins(newCoins);
    localStorage.setItem("ecbiz_study_coins", String(newCoins));

    const updated = [...unlockedArmour, armour.id];
    setUnlockedArmour(updated);
    localStorage.setItem("ecbiz_unlocked_armour", JSON.stringify(updated));

    setEquippedArmourId(armour.id);
    localStorage.setItem("ecbiz_armour_id", armour.id);
    playCorrectSound();
  };

  const handleEquipArmour = (id: string) => {
    setEquippedArmourId(id);
    localStorage.setItem("ecbiz_armour_id", id);
    playJumpSound();
  };

  const handleBuyCharacter = (char: CharacterSkin) => {
    if (coins < char.cost) return;
    const newCoins = coins - char.cost;
    setCoins(newCoins);
    localStorage.setItem("ecbiz_study_coins", String(newCoins));

    const updated = [...unlockedChars, char.id];
    setUnlockedChars(updated);
    localStorage.setItem("ecbiz_unlocked_chars", JSON.stringify(updated));

    setEquippedCharId(char.id);
    localStorage.setItem("ecbiz_char_id", char.id);
    playCorrectSound();
  };

  const handleEquipChar = (id: string) => {
    setEquippedCharId(id);
    localStorage.setItem("ecbiz_char_id", id);
    playJumpSound();
  };

  const handleUpgradeMaxAmmo = () => {
    const cost = maxAmmo === 20 ? 60 : 140;
    if (coins < cost) return;
    const newCoins = coins - cost;
    setCoins(newCoins);
    localStorage.setItem("ecbiz_study_coins", String(newCoins));

    const newMax = maxAmmo + 15;
    setMaxAmmo(newMax);
    localStorage.setItem("ecbiz_max_ammo", String(newMax));
    setAmmo(newMax);
    playCorrectSound();
  };

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 font-sans">
      {/* Top Banner Navigation & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToStudio}
            className="p-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 transition"
            title="Return to Studio"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-600 dark:text-rose-400 text-[10px] font-mono font-bold uppercase tracking-wider">
                Cambridge Retro Arena
              </span>
              <span className="text-xs text-neutral-500 font-mono">Pokemon & Prodigy Study Battler</span>
            </div>
            <h1 className="font-academic-serif text-2xl sm:text-3xl font-extrabold text-[#0F2042] dark:text-white">
              Boss Battle Arena ⚔️
            </h1>
          </div>
        </div>

        {/* Player Stats Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Study XP Pokemon Level Boost */}
          <div
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/15 to-orange-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold flex items-center gap-1.5"
            title={`Studied ${studyStats.totalStudyMinutes} mins on this site! +${Math.round((studyStats.damageMultiplier - 1) * 100)}% Attack Power`}
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Scholar Lv. {studyStats.scholarLevel}</span>
            <span className="text-[10px] font-mono opacity-80">(+{Math.round((studyStats.damageMultiplier - 1) * 100)}% DMG)</span>
          </div>

          {/* Study Coins */}
          <div className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-700 dark:text-amber-300 text-xs font-bold font-mono flex items-center gap-1.5">
            <span>🪙 {coins} Coins</span>
          </div>

          {/* Live Tokens (3 Tokens = 1 Life) */}
          <div
            className="px-3 py-1.5 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-xs font-semibold flex items-center gap-1.5"
            title="Answer question attacks to earn Live Tokens! 3 tokens = 1 Extra Life"
          >
            <Award className="w-4 h-4 text-purple-500" />
            <span>Tokens: {liveTokens}/3</span>
            <span className="text-[10px] bg-purple-500/20 px-1.5 py-0.5 rounded-full font-mono">
              ❤️ {extraLives} Lives
            </span>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-700 text-neutral-600 dark:text-neutral-300 transition"
            title={soundEnabled ? "Mute Game Audio" : "Unmute Game Audio"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Mod Shop Toggle */}
          <button
            onClick={() => setGameState(gameState === "shop" ? "idle" : "shop")}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Mod Shop</span>
          </button>
        </div>
      </div>

      {/* MOD UPGRADE SHOP MODAL / VIEW */}
      {gameState === "shop" ? (
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-xl space-y-6 animate-fade-in">
          <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                <span>🛒 Armour & Mods Upgrades</span>
                <span className="text-xs bg-amber-500/20 text-amber-600 dark:text-amber-300 px-2.5 py-0.5 rounded-full font-mono">
                  Balance: {coins} Coins
                </span>
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Better armour reduces hit damage taken from boss strikes and traps. Upgrade max ammo and skins!
              </p>
            </div>
            <button
              onClick={() => setGameState("idle")}
              className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-xl text-xs font-semibold text-neutral-800 dark:text-white"
            >
              Exit Shop
            </button>
          </div>

          {/* Armour Shop */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              🛡️ Protection Armour (Hit Damage Reduction)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ARMOUR_TIERS.map((armour) => {
                const isUnlocked = unlockedArmour.includes(armour.id);
                const isEquipped = equippedArmourId === armour.id;
                const canAfford = coins >= armour.cost;

                return (
                  <div
                    key={armour.id}
                    className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                      isEquipped
                        ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 shadow-md ring-2 ring-emerald-500/20"
                        : isUnlocked
                        ? "border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/40"
                        : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 opacity-90"
                    }`}
                  >
                    <div>
                      <div className="text-3xl mb-2">{armour.icon}</div>
                      <div className="font-bold text-sm text-neutral-900 dark:text-white">{armour.name}</div>
                      <div className="text-xs text-rose-600 dark:text-rose-400 font-mono font-semibold mt-1">
                        Takes {armour.damagePerHit} Dmg / Hit
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-2">{armour.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                      {isEquipped ? (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                          ✓ Equipped
                        </span>
                      ) : isUnlocked ? (
                        <button
                          onClick={() => handleEquipArmour(armour.id)}
                          className="px-3 py-1.5 bg-neutral-200 dark:bg-neutral-700 hover:bg-neutral-300 dark:hover:bg-neutral-600 text-xs font-semibold rounded-lg text-neutral-900 dark:text-white transition"
                        >
                          Equip
                        </button>
                      ) : (
                        <button
                          disabled={!canAfford}
                          onClick={() => handleBuyArmour(armour)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                            canAfford
                              ? "bg-amber-500 hover:bg-amber-600 text-white shadow-xs"
                              : "bg-neutral-200 dark:bg-neutral-800 text-neutral-400 cursor-not-allowed"
                          }`}
                        >
                          <span>Buy for {armour.cost} 🪙</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ammo & Bandolier Shop */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              🎯 Ammo Capacity & Refills
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/40 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                    <span>Expanded Ammo Bandolier</span>
                    <span className="text-xs bg-sky-500/20 text-sky-600 dark:text-sky-300 px-2 py-0.5 rounded-full font-mono">
                      Current: {maxAmmo} Max
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    Increases maximum carried ink darts by +15 per upgrade.
                  </p>
                </div>
                <button
                  disabled={coins < (maxAmmo === 20 ? 60 : 140)}
                  onClick={handleUpgradeMaxAmmo}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition shrink-0 ml-4"
                >
                  Upgrade (+15) · {maxAmmo === 20 ? 60 : 140} 🪙
                </button>
              </div>

              <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/40 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-neutral-900 dark:text-white">
                    Emergency Full Ammo Refill
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    Refill all {maxAmmo} ammo immediately for battle.
                  </p>
                </div>
                <button
                  disabled={coins < 15 || ammo >= maxAmmo}
                  onClick={handleRefillAmmo}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition shrink-0 ml-4"
                >
                  Refill Ammo · 15 🪙
                </button>
              </div>
            </div>
          </div>

          {/* Character Skins */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              🦖 Scholar Character Skins
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CHARACTERS.map((char) => {
                const isUnlocked = unlockedChars.includes(char.id);
                const isEquipped = equippedCharId === char.id;
                const canAfford = coins >= char.cost;

                return (
                  <div
                    key={char.id}
                    className={`p-3.5 rounded-xl border text-center transition ${
                      isEquipped
                        ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 ring-2 ring-indigo-500/20"
                        : "border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
                    }`}
                  >
                    <div className="text-4xl mb-1">{char.icon}</div>
                    <div className="font-bold text-xs text-neutral-900 dark:text-white">{char.name}</div>
                    <div className="mt-3">
                      {isEquipped ? (
                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">Equipped</span>
                      ) : isUnlocked ? (
                        <button
                          onClick={() => handleEquipChar(char.id)}
                          className="px-2.5 py-1 bg-neutral-200 dark:bg-neutral-700 hover:bg-neutral-300 text-[11px] font-semibold rounded-lg text-neutral-900 dark:text-white"
                        >
                          Select
                        </button>
                      ) : (
                        <button
                          disabled={!canAfford}
                          onClick={() => handleBuyCharacter(char)}
                          className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white text-[11px] font-bold rounded-lg"
                        >
                          {char.cost} 🪙
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* MAIN BATTLE DISPLAY */
        <div className="space-y-4">
          {/* Boss Selector Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {BOSSES.map((boss, idx) => {
              const isActive = currentBossIndex === idx;
              return (
                <button
                  key={boss.id}
                  onClick={() => handleStartGame(idx)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap border cursor-pointer ${
                    isActive
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 border-transparent shadow-md"
                      : "bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400"
                  }`}
                >
                  <span className="text-base">{boss.icon}</span>
                  <span>{boss.name}</span>
                  <span className="text-[10px] opacity-75 font-mono">Lv.{idx + 1}</span>
                </button>
              );
            })}
          </div>

          {/* HUD Status Bar: Player HP vs Boss HP */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-4 shadow-sm">
            {/* Player Status */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="flex items-center gap-1.5 text-neutral-900 dark:text-white">
                  <span>{currentChar.icon}</span>
                  <span>{currentChar.name}</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                    ({currentArmour.name} · -{30 - currentArmour.damagePerHit} Dmg Def)
                  </span>
                </span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  {playerHp} / {maxPlayerHp} HP
                </span>
              </div>
              <div className="w-full h-3.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden border border-neutral-200 dark:border-neutral-700">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
                  style={{ width: `${Math.max(0, (playerHp / maxPlayerHp) * 100)}%` }}
                />
              </div>

              {/* Ammo and Lives Under HP */}
              <div className="flex items-center justify-between text-xs mt-2 text-neutral-500 font-mono">
                <div className="flex items-center gap-2">
                  <span>Ammo:</span>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: Math.min(10, ammo) }).map((_, i) => (
                      <span key={i} className="text-sky-500 font-bold">|</span>
                    ))}
                    {ammo > 10 && <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400">+{ammo - 10}</span>}
                  </div>
                  <span className="text-neutral-700 dark:text-neutral-300">({ammo}/{maxAmmo})</span>
                  {ammo <= 3 && (
                    <button
                      onClick={handleRefillAmmo}
                      className="px-2 py-0.5 bg-amber-500 text-white rounded text-[10px] font-bold hover:bg-amber-600"
                    >
                      Refill 15🪙
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-bold">
                  <span>❤️ x{extraLives}</span>
                  <span className="text-[10px] text-neutral-400">({liveTokens}/3 tokens)</span>
                </div>
              </div>
            </div>

            {/* Boss Status */}
            <div>
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="flex items-center gap-1.5 text-neutral-900 dark:text-white">
                  <span>{activeBoss.icon}</span>
                  <span>{activeBoss.name}</span>
                  <span className="text-[10px] text-neutral-400 font-normal">{activeBoss.title}</span>
                </span>
                <span className="font-mono text-rose-600 dark:text-rose-400">
                  {bossHp} / {activeBoss.maxHp} HP
                </span>
              </div>
              <div className="w-full h-3.5 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden border border-neutral-200 dark:border-neutral-700">
                <div
                  className="h-full bg-rose-500 transition-all duration-300 rounded-full"
                  style={{ width: `${Math.max(0, (bossHp / activeBoss.maxHp) * 100)}%` }}
                />
              </div>

              {/* Boss Attack countdown / special alert */}
              <div className="flex items-center justify-between text-xs mt-2 text-neutral-500">
                <span className="text-[11px] font-mono">
                  {bossAttackCharging ? (
                    <span className="text-amber-500 font-bold animate-pulse">
                      ⚠️ BOSS SPECIAL ATTACK CHARGING!
                    </span>
                  ) : (
                    <span>Special Attack: Timed Exam Question Strike</span>
                  )}
                </span>
                <span className="font-mono text-neutral-400 text-[11px]">Score: {score}</span>
              </div>
            </div>
          </div>

          {/* 2D CANVAS ARENA VIEW */}
          <div className="relative rounded-2xl overflow-hidden border-2 border-neutral-800 shadow-2xl bg-black">
            <canvas
              ref={canvasRef}
              width={760}
              height={270}
              className="w-full h-[270px] sm:h-[300px] block"
            />

            {/* Floating Damage Text Overlay */}
            {floatingDamage.map((fd) => (
              <div
                key={fd.id}
                style={{ left: `${fd.x}px`, top: `${fd.y}px` }}
                className="absolute pointer-events-none font-extrabold text-sm sm:text-base animate-bounce"
              >
                <span style={{ color: fd.color }} className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  {fd.text}
                </span>
              </div>
            ))}

            {/* IDLE / START OVERLAY */}
            {gameState === "idle" && (
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center text-white">
                <div className="text-5xl mb-3">{activeBoss.icon}</div>
                <h3 className="text-2xl font-black mb-1">{activeBoss.name}</h3>
                <p className="text-xs text-neutral-300 max-w-md mb-4">
                  Boss attacks are timed Cambridge questions! Answer correctly to parry, earn Live Tokens (3 = 1 Life), and deal critical damage.
                </p>
                <button
                  onClick={() => handleStartGame()}
                  className="px-6 py-3 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-black text-sm rounded-xl shadow-lg transform active:scale-95 transition"
                >
                  START BOSS FIGHT ⚔️
                </button>
                <div className="mt-4 text-[11px] text-neutral-400 font-mono">
                  Spacebar / Tap: Jump & Dodge · 'F' / Fire: Shoot Ink Dart · Refill with Coins
                </div>
              </div>
            )}

            {/* GAME OVER OVERLAY */}
            {gameState === "game_over" && (
              <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center text-white animate-fade-in">
                <div className="text-5xl mb-2">💀</div>
                <h3 className="text-2xl font-black text-rose-500 mb-1">DEFEATED BY {activeBoss.name.toUpperCase()}</h3>
                <p className="text-xs text-neutral-300 max-w-md mb-4">
                  Your knowledge barrier broke! Review the mark schemes, upgrade your armour in the Mod Shop, or answer questions to revive.
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleStartGame()}
                    className="px-5 py-2.5 bg-white text-black hover:bg-neutral-200 font-bold text-xs rounded-xl transition"
                  >
                    ↺ Retry Boss Fight
                  </button>
                  <button
                    onClick={() => setGameState("shop")}
                    className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl transition"
                  >
                    🛒 Upgrade Armour ({coins} Coins)
                  </button>
                </div>
              </div>
            )}

            {/* BOSS DEFEATED OVERLAY */}
            {gameState === "boss_defeated" && (
              <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center text-white animate-fade-in">
                <div className="text-5xl mb-2">🏆</div>
                <h3 className="text-2xl font-black text-emerald-400 mb-1">BOSS VANQUISHED!</h3>
                <p className="text-xs text-emerald-200 max-w-md mb-4">
                  Brilliant economic deduction! You defeated {activeBoss.name} and proved full Cambridge mastery.
                </p>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleStartGame((currentBossIndex + 1) % BOSSES.length)}
                    className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-lg transition"
                  >
                    Next Boss Challenge →
                  </button>
                  <button
                    onClick={() => setGameState("shop")}
                    className="px-5 py-2.5 bg-white text-black hover:bg-neutral-200 font-bold text-xs rounded-xl transition"
                  >
                    Spend Coins in Shop 🛒
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* TIMED PRODIGY QUESTION ATTACK MODAL / OVERLAY */}
          {gameState === "question_attack" && activeQuestion && (
            <div className="bg-gradient-to-br from-neutral-900 via-neutral-950 to-black border-2 border-rose-500 rounded-2xl p-5 sm:p-6 text-white shadow-2xl animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                <div className="flex items-center gap-2">
                  <span className="text-2xl animate-bounce">⚡</span>
                  <div>
                    <div className="text-[10px] font-mono text-rose-400 font-bold uppercase tracking-wider">
                      PRODIGY BATTLE ENCOUNTER · BOSS ATTACK INCOMING
                    </div>
                    <div className="text-xs font-semibold text-neutral-300">
                      Answer correctly to execute Critical Counter-Strike & Earn 1 Live Token!
                    </div>
                  </div>
                </div>

                {/* Countdown Timer */}
                <div
                  className={`px-3 py-1.5 rounded-xl font-mono text-sm font-black flex items-center gap-1.5 border ${
                    questionTimer <= 5
                      ? "bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse"
                      : "bg-neutral-800 border-neutral-700 text-neutral-200"
                  }`}
                >
                  <span>⏱️</span>
                  <span>{questionTimer}s</span>
                </div>
              </div>

              {/* Question Text */}
              <div className="py-4">
                <div className="text-xs font-mono text-sky-400 mb-1">
                  [{activeQuestion.syllabus} · {activeQuestion.topic}]
                </div>
                <h3 className="font-academic-serif text-base sm:text-lg font-bold text-white leading-snug">
                  {activeQuestion.question}
                </h3>
              </div>

              {/* Question Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeQuestion.options.map((opt, i) => {
                  const isAnswered = questionFeedback !== null;
                  const isCorrect = i === activeQuestion.correctIndex;

                  let btnStyle = "bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border-neutral-700";
                  if (isAnswered) {
                    if (isCorrect) {
                      btnStyle = "bg-emerald-600 text-white border-emerald-400 shadow-md font-bold";
                    } else {
                      btnStyle = "bg-neutral-900 text-neutral-500 border-neutral-800 opacity-60";
                    }
                  }

                  return (
                    <button
                      key={i}
                      disabled={isAnswered}
                      onClick={() => handleSelectQuestionOption(i)}
                      className={`text-left p-3.5 rounded-xl border text-xs sm:text-sm font-medium transition cursor-pointer ${btnStyle}`}
                    >
                      <span className="font-mono text-sky-400 mr-2 font-bold">{String.fromCharCode(65 + i)}.</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Feedback Banner */}
              {questionFeedback && (
                <div
                  className={`mt-4 p-3.5 rounded-xl border text-xs leading-relaxed animate-fade-in ${
                    questionFeedback.isCorrect
                      ? "bg-emerald-950/60 border-emerald-500 text-emerald-200"
                      : "bg-rose-950/60 border-rose-500 text-rose-200"
                  }`}
                >
                  <strong className="block font-bold mb-0.5">
                    {questionFeedback.isCorrect ? "🎯 CRITICAL PARRY SUCCESS!" : "💥 ATTACK CONNECTED!"}
                  </strong>
                  <span>{questionFeedback.text}</span>
                </div>
              )}
            </div>
          )}

          {/* ONSCREEN CONTROLS (Ideal for Touch / Mobile / Tablet) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            <button
              onClick={handleJump}
              className="py-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 border border-neutral-700 cursor-pointer active:scale-95 shadow-sm"
            >
              <span>⬆️ Spacebar: JUMP</span>
            </button>

            <button
              onClick={handleShoot}
              className="py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer active:scale-95 shadow-sm"
            >
              <Crosshair className="w-4 h-4" />
              <span>'F' Key: SHOOT ({ammo} Left)</span>
            </button>

            <button
              onClick={handleRefillAmmo}
              className="py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refill Ammo (15 🪙)</span>
            </button>

            <button
              onClick={() => setGameState("shop")}
              className="py-3 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-sm"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Armour & Mods</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
