'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  ShoppingBag,
  Flame,
  Coins,
  KeyRound,
  Check,
  Copy,
  ChevronRight,
  RefreshCw,
  Sliders,
  Music,
  CloudRain,
  Flame as FireIcon,
  Trees,
  CheckCircle2,
  Lock,
  ExternalLink,
  Laptop,
  Minimize2,
  Maximize2,
  GripVertical,
  X,
  ArrowRight
} from 'lucide-react';

// Visual themes definition with Roblox study game aesthetic
const THEMES = {
  default: {
    id: 'default',
    name: 'Midnight Lo-Fi',
    subtitle: 'Cozy nocturnal vibes with purple ambient glow',
    price: 0,
    background: 'bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100',
    card: 'bg-slate-900/60 border-indigo-500/20 backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(79,70,229,0.15)]',
    accent: 'from-indigo-500 to-purple-600',
    accentText: 'text-indigo-400',
    accentBorder: 'border-indigo-500/40',
    button: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30',
    badge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
    ring: 'ring-indigo-500/40',
    glow: 'rgba(99, 102, 241, 0.25)',
  },
  greenhouse: {
    id: 'greenhouse',
    name: 'Emerald Greenhouse',
    subtitle: 'Soothing botanical sanctum surrounded by lush rain foliage',
    price: 50,
    background: 'bg-gradient-to-br from-stone-950 via-emerald-950/70 to-teal-950 text-emerald-50',
    card: 'bg-emerald-950/40 border-emerald-500/25 backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(16,185,129,0.18)]',
    accent: 'from-emerald-400 to-teal-500',
    accentText: 'text-emerald-400',
    accentBorder: 'border-emerald-500/40',
    button: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30',
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    ring: 'ring-emerald-500/40',
    glow: 'rgba(16, 185, 129, 0.25)',
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    subtitle: 'Futuristic night-city arcade with pulsating neon glow',
    price: 100,
    background: 'bg-gradient-to-br from-zinc-950 via-purple-950/80 to-neutral-950 text-pink-50',
    card: 'bg-zinc-900/60 border-pink-500/30 backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(236,72,153,0.22)] ring-1 ring-cyan-500/20',
    accent: 'from-pink-500 via-purple-500 to-cyan-400',
    accentText: 'text-pink-400',
    accentBorder: 'border-pink-500/40',
    button: 'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white shadow-lg shadow-pink-600/35',
    badge: 'bg-pink-500/10 text-pink-300 border-pink-500/30',
    ring: 'ring-pink-500/50',
    glow: 'rgba(236, 72, 153, 0.3)',
  },
};

// Default Ambient Sound Catalog
const SOUND_TRACKS = [
  {
    id: 'rain',
    name: 'Gentle Rain',
    icon: CloudRain,
    src: 'https://actions.google.com/sounds/v1/weather/rain_heavy.ogg',
    type: 'rain',
  },
  {
    id: 'lofi',
    name: 'Lo-Fi Chill',
    icon: Music,
    src: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
    type: 'lofi',
  },
  {
    id: 'fire',
    name: 'Cozy Hearth',
    icon: FireIcon,
    src: 'https://actions.google.com/sounds/v1/ambiences/fireplace.ogg',
    type: 'noise',
  },
  {
    id: 'nature',
    name: 'Forest Birds',
    icon: Trees,
    src: 'https://actions.google.com/sounds/v1/ambiences/forest_birds.ogg',
    type: 'nature',
  },
];

// Helper to generate a random 6-character study token (e.g., STUDY-X9F2)
const generateRandomToken = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `STUDY-${rand}`;
};

export default function StudySpace({
  isExpanded: externalIsExpanded,
  onToggleExpand,
  isVisible: externalIsVisible = true,
  onClose,
}) {
  // Controlled or uncontrolled expanded mode
  const [internalExpanded, setInternalExpanded] = useState(true);
  const isExpanded = externalIsExpanded !== undefined ? externalIsExpanded : internalExpanded;

  const handleSetExpanded = (val) => {
    if (onToggleExpand) {
      onToggleExpand(val);
    } else {
      setInternalExpanded(val);
    }
  };

  // Movable mini widget position state
  const [position, setPosition] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ecbiz_study_pos');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
            return parsed;
          }
        } catch {}
      }
      const w = window.innerWidth || 1024;
      const h = window.innerHeight || 768;
      return { x: Math.max(16, w - 360), y: Math.max(16, h - 230) };
    }
    return { x: 30, y: 30 };
  });

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, startPosX: 0, startPosY: 0 });

  // Session & anonymous access code state
  const [accessCode, setAccessCode] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [coins, setCoins] = useState(0);
  const [streak, setStreak] = useState(0);
  const [unlockedThemes, setUnlockedThemes] = useState(['default']);
  const [activeThemeId, setActiveThemeId] = useState('default');

  // UI Panels state
  const [isStoreOpen, setIsStoreOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSoundMixerOpen, setIsSoundMixerOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Pomodoro Focus Timer state
  const FOCUS_TIME = 25 * 60; // 25 minutes (1500s)
  const BREAK_TIME = 5 * 60;  // 5 minutes (300s)
  const [timerMode, setTimerMode] = useState('focus'); // 'focus' | 'break'
  const [timeLeft, setTimeLeft] = useState(FOCUS_TIME);
  const [isRunning, setIsRunning] = useState(false);

  // Sound mixer state (playing tracks + volumes)
  const [activeSounds, setActiveSounds] = useState({});
  const [masterVolume, setMasterVolume] = useState(0.65);
  const audioRefs = useRef({});
  const webAudioCtxRef = useRef(null);
  const webAudioNodesRef = useRef({});

  // Active theme object
  const currentTheme = THEMES[activeThemeId] || THEMES.default;

  // Show temporary toast notification
  const showToast = useCallback((msg, duration = 3000) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, duration);
  }, []);

  // Sync state to Supabase API
  const syncToSupabase = useCallback(async (codeToSync, currentCoins, currentStreak, currentThemes) => {
    if (!codeToSync) return;
    try {
      setIsSyncing(true);
      const res = await fetch('/api/study-space', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_code: codeToSync,
          coins: currentCoins,
          streak: currentStreak,
          unlocked_themes: currentThemes,
        }),
      });

      if (!res.ok) {
        console.warn('API sync returned non-200 status');
      }
    } catch (err) {
      console.warn('Could not sync to API:', err.message);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Fetch session data from Supabase API
  const fetchSessionData = useCallback(async (code) => {
    if (!code) return;
    try {
      setIsSyncing(true);
      const res = await fetch(`/api/study-space?code=${encodeURIComponent(code)}`);
      if (!res.ok) throw new Error('Failed to fetch session');
      const data = await res.json();

      if (data) {
        setCoins(data.coins ?? 0);
        setStreak(data.streak ?? 0);
        const themes = Array.isArray(data.unlocked_themes) && data.unlocked_themes.length > 0 
          ? data.unlocked_themes 
          : ['default'];
        setUnlockedThemes(themes);

        // Save local backup
        localStorage.setItem('ecbiz_study_code', code);
        localStorage.setItem('ecbiz_study_coins', String(data.coins ?? 0));
        localStorage.setItem('ecbiz_study_streak', String(data.streak ?? 0));
        localStorage.setItem('ecbiz_study_themes', JSON.stringify(themes));

        showToast(`Connected profile: ${code}`);
      }
    } catch (err) {
      console.error(err);
      showToast('Offline or using local profile');
    } finally {
      setIsSyncing(false);
    }
  }, [showToast]);

  // Initial load: check localStorage for existing code or generate a fresh one
  useEffect(() => {
    let savedCode = localStorage.getItem('ecbiz_study_code');
    if (!savedCode) {
      savedCode = generateRandomToken();
      localStorage.setItem('ecbiz_study_code', savedCode);
    }
    setAccessCode(savedCode);
    setCodeInput(savedCode);

    const savedCoins = parseInt(localStorage.getItem('ecbiz_study_coins') || '0', 10);
    const savedStreak = parseInt(localStorage.getItem('ecbiz_study_streak') || '0', 10);
    const savedThemes = JSON.parse(localStorage.getItem('ecbiz_study_themes') || '["default"]');
    const savedActiveTheme = localStorage.getItem('ecbiz_study_active_theme') || 'default';

    setCoins(Number.isFinite(savedCoins) ? savedCoins : 0);
    setStreak(Number.isFinite(savedStreak) ? savedStreak : 0);
    setUnlockedThemes(Array.isArray(savedThemes) ? savedThemes : ['default']);
    if (THEMES[savedActiveTheme]) {
      setActiveThemeId(savedActiveTheme);
    }

    // Attempt remote sync with Supabase
    fetchSessionData(savedCode);
  }, [fetchSessionData]);

  // Window resize listener to keep movable widget clamped inside viewport
  useEffect(() => {
    const handleResize = () => {
      setPosition((curr) => {
        const widgetWidth = 340;
        const widgetHeight = 180;
        const maxX = Math.max(12, window.innerWidth - widgetWidth - 12);
        const maxY = Math.max(12, window.innerHeight - widgetHeight - 12);
        const clampedX = Math.max(12, Math.min(maxX, curr.x));
        const clampedY = Math.max(12, Math.min(maxY, curr.y));
        if (clampedX !== curr.x || clampedY !== curr.y) {
          return { x: clampedX, y: clampedY };
        }
        return curr;
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Pointer drag handler for the movable mini popup widget
  const handlePointerDownDrag = (e) => {
    if (e.target.closest('button') || e.target.closest('input') || e.target.closest('a')) {
      return;
    }
    e.preventDefault();
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startPosX: position.x,
      startPosY: position.y,
    };

    const handlePointerMove = (moveEvent) => {
      if (!isDraggingRef.current) return;
      const deltaX = moveEvent.clientX - dragStartRef.current.x;
      const deltaY = moveEvent.clientY - dragStartRef.current.y;

      const widgetWidth = 340;
      const widgetHeight = 180;
      const maxX = Math.max(12, window.innerWidth - widgetWidth - 12);
      const maxY = Math.max(12, window.innerHeight - widgetHeight - 12);

      const nextX = Math.max(12, Math.min(maxX, dragStartRef.current.startPosX + deltaX));
      const nextY = Math.max(12, Math.min(maxY, dragStartRef.current.startPosY + deltaY));

      setPosition({ x: nextX, y: nextY });
    };

    const handlePointerUp = () => {
      isDraggingRef.current = false;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      setPosition((curr) => {
        localStorage.setItem('ecbiz_study_pos', JSON.stringify(curr));
        return curr;
      });
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  // Switch access code handler
  const handleConnectCode = () => {
    const clean = codeInput.trim().toUpperCase();
    if (!clean) return;
    setAccessCode(clean);
    localStorage.setItem('ecbiz_study_code', clean);
    fetchSessionData(clean);
    setIsProfileOpen(false);
  };

  // Generate a brand new anonymous code
  const handleGenerateNewCode = () => {
    const fresh = generateRandomToken();
    setCodeInput(fresh);
    setAccessCode(fresh);
    setCoins(0);
    setStreak(0);
    setUnlockedThemes(['default']);
    setActiveThemeId('default');
    localStorage.setItem('ecbiz_study_code', fresh);
    localStorage.setItem('ecbiz_study_coins', '0');
    localStorage.setItem('ecbiz_study_streak', '0');
    localStorage.setItem('ecbiz_study_themes', JSON.stringify(['default']));
    localStorage.setItem('ecbiz_study_active_theme', 'default');

    syncToSupabase(fresh, 0, 0, ['default']);
    showToast(`Generated new anonymous token: ${fresh}`);
    setIsProfileOpen(false);
  };

  // Copy code to clipboard
  const handleCopyCode = () => {
    navigator.clipboard.writeText(accessCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    showToast('Token copied to clipboard!');
  };

  // Audio mixer: Web Audio synth fallback
  const initWebAudioNoise = (type) => {
    try {
      if (!webAudioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        webAudioCtxRef.current = new AudioCtx();
      }
      const ctx = webAudioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        data[i] = (b0 + b1 + b2) * 0.12;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = type === 'rain' ? 'lowpass' : 'bandpass';
      filter.frequency.value = type === 'rain' ? 800 : 440;

      const gainNode = ctx.createGain();
      gainNode.gain.value = masterVolume * 0.4;

      noise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      noise.start();

      return { source: noise, gain: gainNode };
    } catch {
      return null;
    }
  };

  // Toggle ambient track
  const toggleSoundTrack = (trackId) => {
    const isPlaying = !!activeSounds[trackId];
    const newActive = { ...activeSounds, [trackId]: !isPlaying };
    setActiveSounds(newActive);

    const track = SOUND_TRACKS.find((t) => t.id === trackId);
    if (!track) return;

    if (!isPlaying) {
      const audio = audioRefs.current[trackId];
      if (audio) {
        audio.volume = masterVolume;
        audio.play().catch(() => {
          if (!webAudioNodesRef.current[trackId]) {
            webAudioNodesRef.current[trackId] = initWebAudioNoise(track.type);
          }
        });
      }
    } else {
      const audio = audioRefs.current[trackId];
      if (audio) {
        audio.pause();
      }
      if (webAudioNodesRef.current[trackId]) {
        try {
          webAudioNodesRef.current[trackId].source.stop();
        } catch {}
        webAudioNodesRef.current[trackId] = null;
      }
    }
  };

  // Quick mute/unmute all sounds
  const toggleAllSounds = () => {
    const hasAnyActive = Object.values(activeSounds).some(Boolean);
    if (hasAnyActive) {
      // Mute all
      const muted = {};
      Object.keys(activeSounds).forEach((k) => {
        muted[k] = false;
        if (audioRefs.current[k]) audioRefs.current[k].pause();
        if (webAudioNodesRef.current[k]) {
          try {
            webAudioNodesRef.current[k].source.stop();
          } catch {}
          webAudioNodesRef.current[k] = null;
        }
      });
      setActiveSounds(muted);
    } else {
      // Play first track by default (rain)
      toggleSoundTrack('rain');
    }
  };

  // Adjust master volume
  const handleVolumeChange = (newVol) => {
    setMasterVolume(newVol);
    Object.keys(audioRefs.current).forEach((id) => {
      if (audioRefs.current[id]) {
        audioRefs.current[id].volume = newVol;
      }
    });
    Object.keys(webAudioNodesRef.current).forEach((id) => {
      if (webAudioNodesRef.current[id]?.gain) {
        webAudioNodesRef.current[id].gain.gain.value = newVol * 0.4;
      }
    });
  };

  // 1-minute ticker tracking ref
  const elapsedSecondCounter = useRef(0);

  // Main Pomodoro Countdown interval (runs continuously across both expanded & mini widget states)
  useEffect(() => {
    let timer = null;

    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });

        // Track active focus elapsed time
        if (timerMode === 'focus') {
          elapsedSecondCounter.current += 1;

          // Every 60 active seconds: award 1 coin and persist to Supabase
          if (elapsedSecondCounter.current % 60 === 0) {
            setCoins((prevCoins) => {
              const updatedCoins = prevCoins + 1;
              localStorage.setItem('ecbiz_study_coins', String(updatedCoins));
              syncToSupabase(accessCode, updatedCoins, streak, unlockedThemes);
              return updatedCoins;
            });
            showToast('+1 Study Coin earned for focused study! ✨');
          }
        }
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      if (timerMode === 'focus') {
        const bonusCoins = 25;
        const newCoins = coins + bonusCoins;
        const newStreak = streak + 1;

        setCoins(newCoins);
        setStreak(newStreak);

        localStorage.setItem('ecbiz_study_coins', String(newCoins));
        localStorage.setItem('ecbiz_study_streak', String(newStreak));

        syncToSupabase(accessCode, newCoins, newStreak, unlockedThemes);

        showToast(`🎉 Focus Session Complete! +25 Coins & Streak increased to ${newStreak}!`);
        setTimerMode('break');
        setTimeLeft(BREAK_TIME);
      } else {
        showToast('Break finished! Ready to dive back into study?');
        setTimerMode('focus');
        setTimeLeft(FOCUS_TIME);
      }
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRunning, timeLeft, timerMode, coins, streak, accessCode, unlockedThemes, syncToSupabase, showToast]);

  // Timer controls
  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    elapsedSecondCounter.current = 0;
    setTimeLeft(timerMode === 'focus' ? FOCUS_TIME : BREAK_TIME);
  };

  const switchTimerMode = (mode) => {
    setIsRunning(false);
    setTimerMode(mode);
    elapsedSecondCounter.current = 0;
    setTimeLeft(mode === 'focus' ? FOCUS_TIME : BREAK_TIME);
  };

  // Format MM:SS display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Decoration Store: Unlock theme
  const handleBuyTheme = (themeId) => {
    const theme = THEMES[themeId];
    if (!theme) return;

    if (unlockedThemes.includes(themeId)) {
      setActiveThemeId(themeId);
      localStorage.setItem('ecbiz_study_active_theme', themeId);
      showToast(`Equipped ${theme.name}!`);
      return;
    }

    if (coins < theme.price) {
      showToast(`Need ${theme.price - coins} more Study Coins to unlock this theme!`);
      return;
    }

    const updatedCoins = coins - theme.price;
    const updatedThemes = [...unlockedThemes, themeId];

    setCoins(updatedCoins);
    setUnlockedThemes(updatedThemes);
    setActiveThemeId(themeId);

    localStorage.setItem('ecbiz_study_coins', String(updatedCoins));
    localStorage.setItem('ecbiz_study_themes', JSON.stringify(updatedThemes));
    localStorage.setItem('ecbiz_study_active_theme', themeId);

    syncToSupabase(accessCode, updatedCoins, streak, updatedThemes);
    showToast(`Unlocked and equipped ${theme.name}! 🎉`);
  };

  const isVisible = externalIsVisible || isExpanded;
  if (!isVisible) {
    return null;
  }

  // Check if any sound is currently active
  const isAnySoundActive = Object.values(activeSounds).some(Boolean);

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. COMPACT MOVABLE FLOATING POPUP WIDGET (Active when shrunk / minimized) */}
      {/* ========================================================================= */}
      {!isExpanded && (
        <div
          onPointerDown={handlePointerDownDrag}
          style={{
            left: `${position.x}px`,
            top: `${position.y}px`,
            touchAction: 'none',
          }}
          className={`fixed z-[90] w-[320px] sm:w-[350px] rounded-3xl border ${currentTheme.card} select-none shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-2xl transition-shadow duration-300 animate-in fade-in zoom-in-95`}
        >
          {/* Draggable Header Handle */}
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-white/10 cursor-grab active:cursor-grabbing">
            <div className="flex items-center gap-2">
              <GripVertical className="w-3.5 h-3.5 text-white/40" />
              <div className="flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isRunning ? 'bg-emerald-400 animate-ping' : 'bg-white/40'
                  }`}
                />
                <span className="text-[11px] font-bold tracking-wide text-white/80">
                  {timerMode === 'focus' ? 'Study Focus' : 'Short Break'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Quick Sound Mute/Unmute */}
              <button
                onClick={toggleAllSounds}
                className={`p-1.5 rounded-lg border transition ${
                  isAnySoundActive
                    ? 'bg-indigo-600/30 border-indigo-400/50 text-indigo-300'
                    : 'bg-white/5 border-white/10 text-white/50 hover:text-white'
                }`}
                title={isAnySoundActive ? 'Mute Ambient Audio' : 'Play Lo-Fi/Rain Audio'}
              >
                {isAnySoundActive ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>

              {/* Maximize Button */}
              <button
                onClick={() => handleSetExpanded(true)}
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white/90 transition border border-white/10"
                title="Expand to Full Study Space"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Expand</span>
              </button>

              {/* Close Widget */}
              {onClose && (
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition"
                  title="Close Widget"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Mini Body: Live Timer Digits & Controls */}
          <div className="p-3.5 flex items-center justify-between gap-3">
            {/* Clock Digits */}
            <div
              onClick={() => handleSetExpanded(true)}
              className="cursor-pointer group flex flex-col"
              title="Click to view full room"
            >
              <div className="text-3xl font-black font-mono tracking-tight tabular-nums text-transparent bg-clip-text bg-gradient-to-b from-white to-white/80 group-hover:opacity-80 transition">
                {formatTime(timeLeft)}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-white/50">
                <span className="flex items-center gap-1 text-amber-300 font-semibold">
                  <Coins className="w-3 h-3 text-amber-400" />
                  {coins}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 text-orange-300 font-semibold">
                  <Flame className="w-3 h-3 text-orange-400" />
                  {streak}d
                </span>
              </div>
            </div>

            {/* Quick Actions (Play/Pause, Reset) */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleStartPause}
                className={`p-2.5 rounded-2xl font-bold transition transform active:scale-95 shadow-md flex items-center justify-center ${currentTheme.button}`}
                title={isRunning ? 'Pause' : 'Start Focus'}
              >
                {isRunning ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>

              <button
                onClick={handleResetTimer}
                className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white/70 hover:text-white border border-white/10 transition active:scale-95"
                title="Reset Timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mini Visualizer strip if running */}
          {isRunning && (
            <div className="h-1 bg-white/10 w-full overflow-hidden rounded-b-3xl">
              <div className="h-full bg-gradient-to-r from-emerald-400 to-indigo-500 animate-pulse w-full" />
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. FULLSCREEN AESTHETIC REALM (Active when expanded)                      */}
      {/* ========================================================================= */}
      {isExpanded && (
        <div
          className={`fixed inset-0 z-[100] w-full h-full min-h-screen overflow-y-auto transition-all duration-300 ${currentTheme.background} font-sans select-none animate-in fade-in zoom-in-95`}
        >
          {/* Background ambient lighting effects */}
          <div
            className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[550px] rounded-full blur-[140px] pointer-events-none opacity-40 transition-all duration-1000"
            style={{ background: currentTheme.glow }}
          />
          <div className="absolute -bottom-20 -left-20 w-96 h-96 rounded-full blur-[130px] bg-indigo-600/10 pointer-events-none" />
          <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full blur-[130px] bg-purple-600/10 pointer-events-none" />

          {/* Floating Header Navigation */}
          <header className="relative z-20 max-w-6xl mx-auto pt-6 px-4 sm:px-6">
            <div className={`flex items-center justify-between p-3.5 sm:p-4 rounded-3xl border ${currentTheme.card}`}>
              {/* Logo & Brand */}
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${currentTheme.accent} flex items-center justify-center shadow-lg shadow-black/30`}
                >
                  <Laptop className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold tracking-tight text-base sm:text-lg">Study Space</span>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/10 text-white/80">
                      Lo-Fi Hub
                    </span>
                  </div>
                  <p className="text-xs text-white/50 hidden sm:block">Aesthetic Roblox-inspired focus realm</p>
                </div>
              </div>

              {/* Gamified Stat Badges & Action Buttons */}
              <div className="flex items-center gap-2 sm:gap-3">
                {/* Coins Counter */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-300 font-semibold text-xs sm:text-sm">
                  <Coins className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span>{coins}</span>
                  <span className="text-[10px] text-amber-400/70 hidden sm:inline">Coins</span>
                </div>

                {/* Streak Counter */}
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-orange-500/10 border border-orange-500/25 text-orange-300 font-semibold text-xs sm:text-sm">
                  <Flame className="w-4 h-4 text-orange-400" />
                  <span>{streak}</span>
                  <span className="text-[10px] text-orange-400/70 hidden sm:inline">Day Streak</span>
                </div>

                {/* Theme Shop Button */}
                <button
                  onClick={() => setIsStoreOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-medium transition active:scale-95"
                  title="Cosmetics Shop"
                >
                  <ShoppingBag className="w-4 h-4 text-purple-300" />
                  <span className="hidden sm:inline">Shop</span>
                </button>

                {/* Sound Mixer Toggle */}
                <button
                  onClick={() => setIsSoundMixerOpen(!isSoundMixerOpen)}
                  className={`p-2 rounded-2xl border transition active:scale-95 ${
                    Object.values(activeSounds).some(Boolean)
                      ? 'bg-indigo-600/30 border-indigo-400 text-indigo-300'
                      : 'bg-white/10 hover:bg-white/15 border-white/15 text-white/80'
                  }`}
                  title="Ambient Sound Mixer"
                >
                  <Sliders className="w-4 h-4" />
                </button>

                {/* Anonymous Profile Access Button */}
                <button
                  onClick={() => setIsProfileOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-medium transition active:scale-95"
                  title="Anonymous Token Profile"
                >
                  <KeyRound className="w-4 h-4 text-cyan-300" />
                  <span className="font-mono text-xs hidden md:inline">{accessCode || 'CODE'}</span>
                </button>

                {/* SHRINK / MINIMIZE BUTTON */}
                <button
                  onClick={() => handleSetExpanded(false)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-emerald-600/30 border border-emerald-400/40 transition active:scale-95 cursor-pointer ml-1"
                  title="Shrink into a floating mini timer and continue practice questions"
                >
                  <Minimize2 className="w-4 h-4" />
                  <span>Shrink to Mini Timer ↘</span>
                </button>
              </div>
            </div>
          </header>

          {/* Main Focus Space Layout */}
          <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col items-center justify-center min-h-[calc(100vh-140px)]">
            {/* Toast Alert */}
            {toastMessage && (
              <div className="fixed top-24 z-50 animate-bounce px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-white/20 text-white text-xs sm:text-sm shadow-2xl backdrop-blur-xl flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>{toastMessage}</span>
              </div>
            )}

            {/* Central Aesthetic Study Pod */}
            <div className="w-full max-w-xl mx-auto flex flex-col items-center">
              {/* Mode Switcher Tabs */}
              <div className="flex items-center p-1.5 rounded-3xl bg-black/30 border border-white/10 backdrop-blur-xl mb-6 shadow-inner">
                <button
                  onClick={() => switchTimerMode('focus')}
                  className={`px-6 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all ${
                    timerMode === 'focus' ? `${currentTheme.button} shadow-md` : 'text-white/60 hover:text-white'
                  }`}
                >
                  Focus Session (25m)
                </button>
                <button
                  onClick={() => switchTimerMode('break')}
                  className={`px-6 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all ${
                    timerMode === 'break' ? `${currentTheme.button} shadow-md` : 'text-white/60 hover:text-white'
                  }`}
                >
                  Short Break (5m)
                </button>
              </div>

              {/* Pomodoro Timer Glass Card */}
              <div
                className={`w-full p-8 sm:p-12 rounded-[36px] border ${currentTheme.card} flex flex-col items-center justify-center relative overflow-hidden transition-all duration-500`}
              >
                {/* Visualizer Waves on Focus Running */}
                {isRunning && (
                  <div className="absolute inset-x-0 bottom-0 h-16 flex items-end justify-center gap-1.5 px-8 pb-3 opacity-25 pointer-events-none">
                    {[40, 75, 55, 90, 60, 85, 45, 100, 70, 50, 80, 65, 95, 40].map((h, i) => (
                      <span
                        key={i}
                        className="w-1.5 bg-current rounded-full animate-pulse"
                        style={{
                          height: `${h}%`,
                          animationDelay: `${(i * 0.15).toFixed(2)}s`,
                          animationDuration: '1.2s',
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Status indicator */}
                <div className="flex items-center gap-2 mb-4">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${isRunning ? 'bg-emerald-400 animate-ping' : 'bg-white/30'}`}
                  />
                  <span className="text-xs uppercase tracking-widest font-bold text-white/60">
                    {isRunning
                      ? timerMode === 'focus'
                        ? 'Studying • Earning Coins'
                        : 'Recharging...'
                      : 'Ready to Focus'}
                  </span>
                </div>

                {/* Big Aesthetic Digits */}
                <div className="text-7xl sm:text-8xl md:text-9xl font-black tracking-tighter my-2 tabular-nums text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70 drop-shadow-sm">
                  {formatTime(timeLeft)}
                </div>

                {/* Timer Control Buttons */}
                <div className="flex items-center gap-4 mt-6 z-10">
                  <button
                    onClick={handleStartPause}
                    className={`flex items-center gap-2.5 px-8 py-3.5 rounded-2xl font-bold text-sm sm:text-base transition transform active:scale-95 shadow-xl ${currentTheme.button}`}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-5 h-5 fill-current" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                        <span>Start Session</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleResetTimer}
                    className="p-3.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white/80 hover:text-white border border-white/10 transition active:scale-95"
                    title="Reset Clock"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </div>

                {/* Passive Earn Tracker Note */}
                <div className="mt-8 text-center text-xs text-white/40 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-amber-400/70" />
                  <span>
                    Earn 1 Study Coin per active minute • 25 Coins & +1 Streak per complete block
                  </span>
                </div>
              </div>

              {/* Quick Sound Mixer Ribbon */}
              <div className="w-full mt-6 flex items-center justify-between p-3.5 rounded-2xl bg-black/20 border border-white/10 backdrop-blur-xl">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-white/60" />
                  <span className="text-xs font-medium text-white/70">Ambient Lo-Fi Tracks</span>
                </div>
                <div className="flex items-center gap-2">
                  {SOUND_TRACKS.map((track) => {
                    const Icon = track.icon;
                    const isPlaying = !!activeSounds[track.id];
                    return (
                      <button
                        key={track.id}
                        onClick={() => toggleSoundTrack(track.id)}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition active:scale-95 border ${
                          isPlaying
                            ? 'bg-white/20 border-white/30 text-white'
                            : 'bg-white/5 border-transparent text-white/50 hover:text-white/80'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{track.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Helpful Hint on Minimizing to do website questions */}
              <div className="w-full mt-4 text-center">
                <button
                  onClick={() => handleSetExpanded(false)}
                  className="text-xs text-white/60 hover:text-emerald-400 transition inline-flex items-center gap-1.5 py-1 px-3 rounded-full hover:bg-white/5"
                >
                  <span>Ready to do practice questions on the website?</span>
                  <span className="font-semibold underline underline-offset-4">
                    Shrink into floating timer ↘
                  </span>
                </button>
              </div>
            </div>
          </main>

          {/* Sound Mixer Panel Modal */}
          {isSoundMixerOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
              <div className={`w-full max-w-md p-6 rounded-3xl border ${currentTheme.card} shadow-2xl`}>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-indigo-400" />
                    <h3 className="font-bold text-base">Sound Mixer</h3>
                  </div>
                  <button
                    onClick={() => setIsSoundMixerOpen(false)}
                    className="text-white/50 hover:text-white text-xs px-2.5 py-1 rounded-xl bg-white/10"
                  >
                    Close
                  </button>
                </div>

                <div className="mb-6 p-4 rounded-2xl bg-black/30 border border-white/10">
                  <div className="flex items-center justify-between text-xs text-white/70 mb-2">
                    <span className="flex items-center gap-1.5 font-medium">
                      {masterVolume > 0 ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      Master Volume
                    </span>
                    <span className="font-mono">{Math.round(masterVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={masterVolume}
                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-indigo-400"
                  />
                </div>

                <div className="space-y-2.5">
                  {SOUND_TRACKS.map((track) => {
                    const Icon = track.icon;
                    const isPlaying = !!activeSounds[track.id];
                    return (
                      <div
                        key={track.id}
                        className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`p-2 rounded-xl ${
                              isPlaying ? 'bg-indigo-500/20 text-indigo-300' : 'bg-white/5 text-white/50'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-medium">{track.name}</span>
                        </div>
                        <button
                          onClick={() => toggleSoundTrack(track.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition active:scale-95 ${
                            isPlaying
                              ? 'bg-indigo-600 text-white shadow'
                              : 'bg-white/10 text-white/70 hover:bg-white/15'
                          }`}
                        >
                          {isPlaying ? 'Playing' : 'Muted'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Anonymous Profile Modal */}
          {isProfileOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
              <div className={`w-full max-w-md p-6 sm:p-8 rounded-3xl border ${currentTheme.card} shadow-2xl`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-cyan-400" />
                    <h3 className="font-bold text-lg">Anonymous Profile Token</h3>
                  </div>
                  <button
                    onClick={() => setIsProfileOpen(false)}
                    className="text-white/50 hover:text-white text-xs px-2.5 py-1 rounded-xl bg-white/10"
                  >
                    Close
                  </button>
                </div>

                <p className="text-xs text-white/60 mb-6 leading-relaxed">
                  No logins, emails, or personal data required. Your progress, coins, and themes are safely
                  tied to this anonymous token on Supabase.
                </p>

                <div className="p-4 rounded-2xl bg-black/40 border border-white/15 flex items-center justify-between mb-6">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/40 block">
                      Your Active Token
                    </span>
                    <span className="font-mono text-xl font-bold tracking-wider text-cyan-300">
                      {accessCode}
                    </span>
                  </div>
                  <button
                    onClick={handleCopyCode}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium transition active:scale-95"
                  >
                    {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <div className="space-y-3 mb-6">
                  <label className="text-xs font-semibold text-white/70 block">
                    Load Old Token or Sync Another Device
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                      placeholder="e.g. STUDY-X9F2"
                      className="flex-1 px-4 py-2.5 rounded-2xl bg-black/30 border border-white/15 text-white placeholder-white/30 font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    />
                    <button
                      onClick={handleConnectCode}
                      disabled={isSyncing}
                      className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs sm:text-sm text-white transition active:scale-95 flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                      <span>Sync</span>
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs text-white/50">Want a clean slate?</span>
                  <button
                    onClick={handleGenerateNewCode}
                    className="text-xs font-semibold text-rose-400 hover:text-rose-300 transition"
                  >
                    Create New Token
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Decoration Store Modal */}
          {isStoreOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
              <div className={`w-full max-w-xl p-6 sm:p-8 rounded-3xl border ${currentTheme.card} shadow-2xl`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-purple-400" />
                    <h3 className="font-bold text-lg">Decoration Store</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-semibold text-xs">
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      <span>{coins} Coins Available</span>
                    </div>
                    <button
                      onClick={() => setIsStoreOpen(false)}
                      className="text-white/50 hover:text-white text-xs px-2.5 py-1 rounded-xl bg-white/10"
                    >
                      Close
                    </button>
                  </div>
                </div>

                <p className="text-xs text-white/60 mb-6">
                  Use your hard-earned study coins to unlock aesthetic study room environments inspired by
                  Roblox lo-fi spaces.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {Object.values(THEMES).map((theme) => {
                    const isUnlocked = unlockedThemes.includes(theme.id);
                    const isEquipped = activeThemeId === theme.id;

                    return (
                      <div
                        key={theme.id}
                        className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                          isEquipped
                            ? `${theme.accentBorder} bg-white/10 shadow-lg`
                            : 'border-white/10 bg-black/25 hover:border-white/20'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-sm tracking-tight">{theme.name}</span>
                            {isEquipped && (
                              <span className="p-1 rounded-full bg-emerald-500/20 text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-white/50 leading-relaxed mb-4">{theme.subtitle}</p>
                        </div>

                        <div>
                          {isUnlocked ? (
                            <button
                              onClick={() => handleBuyTheme(theme.id)}
                              className={`w-full py-2 rounded-xl text-xs font-semibold transition active:scale-95 ${
                                isEquipped ? 'bg-white/20 text-white/70 cursor-default' : `${theme.button}`
                              }`}
                            >
                              {isEquipped ? 'Equipped' : 'Equip Theme'}
                            </button>
                          ) : (
                            <button
                              onClick={() => handleBuyTheme(theme.id)}
                              disabled={coins < theme.price}
                              className={`w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 ${
                                coins >= theme.price
                                  ? `${theme.button}`
                                  : 'bg-white/5 text-white/30 border border-white/5 cursor-not-allowed'
                              }`}
                            >
                              <Lock className="w-3 h-3" />
                              <span>{theme.price} Coins</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hidden audio tags for ambient looping tracks (persistent in both modes) */}
      {SOUND_TRACKS.map((track) => (
        <audio
          key={track.id}
          ref={(el) => {
            if (el) audioRefs.current[track.id] = el;
          }}
          src={track.src}
          loop
          preload="none"
        />
      ))}
    </>
  );
}
