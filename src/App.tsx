import React, { useState, Suspense, useContext, useEffect, useRef } from 'react';
import { TreeContextType, AppState, TreeContext, PointerCoords } from './types';
import Experience from './components/Experience';
import GestureInput from './components/GestureInput';
import TechEffects from './components/TechEffects';
import { AnimatePresence, motion } from 'framer-motion';


// --- 梦幻光标组件 ---
const DreamyCursor: React.FC<{ pointer: PointerCoords | null, progress: number }> = ({ pointer, progress }) => {
    if (!pointer) return null;
    return (
        <motion.div
            className="fixed top-0 left-0 pointer-events-none z-[200]"
            initial={{ opacity: 0, scale: 0 }}
            animate={{
                opacity: 1,
                scale: 1,
                left: `${pointer.x * 100}%`,
                top: `${pointer.y * 100}%`
            }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ duration: 0.1, ease: "easeOut" }}
            style={{ x: "-50%", y: "-50%" }}
        >
            {/* 核心光点 */}
            <div className={`rounded-full transition-all duration-300 ${progress > 0.8 ? 'w-4 h-4 bg-emerald-400 shadow-[0_0_20px_#34d399]' : 'w-2 h-2 bg-amber-200 shadow-[0_0_15px_#fcd34d]'}`} />

            {/* 进度光环 - 魔法符文风格 */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border border-white/20 animate-spin-slow"></div>

            <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 -rotate-90 overflow-visible">
                <defs>
                    <linearGradient id="magicGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#34d399" />
                        <stop offset="100%" stopColor="#fbbf24" />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                        <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                </defs>
                {/* 倒计时圆环 */}
                <circle
                    cx="24" cy="24" r="20"
                    fill="none"
                    stroke="url(#magicGradient)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="125.6"
                    strokeDashoffset={125.6 * (1 - progress)}
                    filter="url(#glow)"
                    className="transition-[stroke-dashoffset] duration-75 ease-linear"
                />
            </svg>

            {/* 粒子拖尾装饰 (CSS 动画) */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-gradient-to-r from-emerald-500/10 to-amber-500/10 rounded-full blur-xl animate-pulse"></div>
        </motion.div>
    );
};

// --- 空间手势指南组件 (Gesture Guide) ---
const GestureGuide: React.FC = () => {
    return (
        <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="fixed bottom-8 left-8 p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl pointer-events-none z-[50]"
        >
            <h3 className="text-xs font-bold tracking-[0.2em] text-emerald-400/80 mb-4 uppercase">Gesture Controls</h3>
            <ul className="space-y-3 text-sm text-white/70 tracking-wide font-light">
                <li className="flex items-center gap-3"><span className="text-xl">✋</span> <span>Open Palm to Aim / Hover 1s to Select</span></li>
                <li className="flex items-center gap-3"><span className="text-xl">✊</span> <span>Fist to Rotate / Switch Mode</span></li>
                <li className="flex items-center gap-3"><span className="text-xl">✌️</span> <span>Two Fingers to Pan Camera</span></li>
                <li className="flex items-center gap-3"><span className="text-xl">🤏</span> <span>Pinch Both Hands to Zoom</span></li>
            </ul>
        </motion.div>
    );
};

// --- 毛玻璃照片弹窗组件 (Vision Pro Style) ---
const PhotoModal: React.FC<{ url: string | null, onClose: () => void }> = ({ url, onClose }) => {
    if (!url) return null;
    
    // 尝试从文件名提取日期 (例如: /photos/2024_12_01.jpg -> 2024 Dec)
    let memoryDate = "Timeless Memory";
    try {
        const filename = url.split('/').pop()?.split('.')[0];
        if (filename && filename.includes('_')) {
            const parts = filename.split('_');
            if (parts.length >= 2) {
                const year = parts[0];
                const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][parseInt(parts[1]) - 1] || parts[1];
                memoryDate = `${month}, ${year}`;
            }
        }
    } catch(e) {}

    return (
        <motion.div
            id="photo-modal-backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-8 backdrop-blur-md"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, y: 20, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0, y: 10 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="relative max-w-4xl max-h-[90vh] flex flex-col items-center bg-white/5 backdrop-blur-3xl p-4 rounded-[2rem] shadow-[0_0_80px_rgba(0,0,0,0.5)] border border-white/20"
                onClick={(e) => e.stopPropagation()}
            >
                <img src={url} alt="Memory" className="max-h-[75vh] object-contain rounded-2xl shadow-2xl" />
                <div className="mt-5 mb-2 w-full flex flex-col items-center">
                    <p className="text-white/90 text-lg font-medium tracking-widest uppercase">{memoryDate}</p>
                    <p className="text-white/40 text-xs tracking-widest mt-1 uppercase">Hold palm over image to close</p>
                </div>
            </motion.div>
        </motion.div>
    );
}

// --- 模式切换仪式感提示 (Mode Transition Toast) ---
const ModeTransitionToast: React.FC<{ state: AppState }> = ({ state }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [text, setText] = useState("");
    const prevState = useRef(state);

    useEffect(() => {
        if (prevState.current !== state) {
            setText(state === 'FORMED' ? "MEMORIES ALIGNING..." : "CHAOS RESTORED.");
            setIsVisible(true);
            const timer = setTimeout(() => setIsVisible(false), 2500);
            prevState.current = state;
            return () => clearTimeout(timer);
        }
    }, [state]);

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                    className="fixed inset-0 pointer-events-none z-[60] flex items-center justify-center bg-black/20"
                >
                    <h2 className="text-4xl md:text-6xl font-light tracking-[0.3em] text-white/90 cinzel drop-shadow-[0_0_30px_rgba(255,255,255,0.8)]">
                        {text}
                    </h2>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

const AppContent: React.FC = () => {
    const { state, setState, webcamEnabled, setWebcamEnabled, pointer, hoverProgress, selectedPhotoUrl, setSelectedPhotoUrl, clickTrigger } = useContext(TreeContext) as TreeContextType;

    useEffect(() => {
        if (selectedPhotoUrl && pointer) {
            const x = pointer.x * window.innerWidth;
            const y = pointer.y * window.innerHeight;
            const element = document.elementFromPoint(x, y);
            if (element) {
                const isImage = element.tagName === 'IMG';
                const isBackdrop = element.id === 'photo-modal-backdrop';
                if (isBackdrop || isImage) setSelectedPhotoUrl(null);
            }
        }
    }, [clickTrigger]);

    return (
        <main className="relative w-full h-screen bg-black text-white overflow-hidden cursor-none">
            {/* 摄像头背景层 (z-0) */}
            {webcamEnabled && <GestureInput />}

            {/* 3D 场景层 (z-10) */}
            <div className="absolute inset-0 z-10">
                <Suspense fallback={<div className="flex items-center justify-center h-full text-white/50 tracking-widest animate-pulse text-xl font-light">Awakening Memories...</div>}>
                    <Experience />
                </Suspense>
            </div>

            {/* 科技感特效层 (z-20) */}
            {webcamEnabled && <TechEffects />}

            {/* UI 层 (z-30) */}
            <div className="absolute inset-0 z-30 pointer-events-none flex flex-col justify-between p-8">
                <header className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-4 mb-2">
                            <h1 className="text-3xl md:text-5xl font-bold cinzel text-white/90 tracking-wide drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                                CHRISTMAS MEMORIES
                            </h1>
                            {/* AI 状态指示灯 */}
                            {webcamEnabled && (
                                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
                                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
                                    <span className="text-[10px] tracking-widest text-emerald-400/80 uppercase font-bold">AI Active</span>
                                </div>
                            )}
                        </div>
                        <p className="text-white/60 cinzel tracking-[0.2em] text-xs font-light">
                            {state === 'CHAOS' ? 'SCATTERED FRAGMENTS IN TIME' : 'THE TIMELINE OF LOVE'}
                        </p>
                    </div>
                </header>
            </div>

            {/* 模式切换提示层 (z-60) */}
            <ModeTransitionToast state={state} />

            {/* 手势指南 (z-50) */}
            <GestureGuide />

            {/* 光标层 (z-200) */}
            <DreamyCursor pointer={pointer} progress={hoverProgress} />

            {/* 弹窗层 (z-100) */}
            <AnimatePresence>
                {selectedPhotoUrl && <PhotoModal url={selectedPhotoUrl} onClose={() => setSelectedPhotoUrl(null)} />}
            </AnimatePresence>
        </main>
    );
};

const App: React.FC = () => {
    const [state, setState] = useState<AppState>('CHAOS');
    const [rotationSpeed, setRotationSpeed] = useState<number>(0.3); // 固定基础旋转速度
    const [rotationBoost, setRotationBoost] = useState<number>(0); // 额外加速度
    const [webcamEnabled, setWebcamEnabled] = useState<boolean>(true);
    const [pointer, setPointer] = useState<PointerCoords | null>(null);
    const [hoverProgress, setHoverProgress] = useState<number>(0);
    const [clickTrigger, setClickTrigger] = useState<number>(0);
    const [selectedPhotoUrl, setSelectedPhotoUrl] = useState<string | null>(null);
    const [panOffset, setPanOffset] = useState<{ x: number, y: number }>({ x: 0, y: 0 });
    const [zoomOffset, setZoomOffset] = useState<number>(0);

    return (
        <TreeContext.Provider value={{
            state, setState,
            rotationSpeed, setRotationSpeed,
            webcamEnabled, setWebcamEnabled,
            pointer, setPointer,
            hoverProgress, setHoverProgress,
            clickTrigger, setClickTrigger,
            selectedPhotoUrl, setSelectedPhotoUrl,
            panOffset, setPanOffset,
            rotationBoost, setRotationBoost,
            zoomOffset, setZoomOffset
        }}>
            <AppContent />
        </TreeContext.Provider>
    );
};

export default App;