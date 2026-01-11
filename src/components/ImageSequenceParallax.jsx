import { useState, useEffect, useRef } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';

export default function ImageSequenceParallax({ images }) {
    const [isLoaded, setIsLoaded] = useState(false);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [currentFrame, setCurrentFrame] = useState(0);
    const imgRefs = useRef([]);

    const targetFrame = useMotionValue(0);
    const smoothFrame = useSpring(targetFrame, {
        stiffness: 150,
        damping: 20,
        mass: 0.5
    });

    useEffect(() => {
        if (!images?.length) return;

        let loadedCount = 0;

        const decodeImages = async () => {
            const promises = imgRefs.current.map(async (img) => {
                if (img && img.complete) {
                    try {
                        await img.decode();
                    } catch (e) {
                    }
                }
                loadedCount++;
                setLoadingProgress(Math.round((loadedCount / images.length) * 100));
            });

            await Promise.all(promises);
            setIsLoaded(true);
        };

        const timeout = setTimeout(decodeImages, 50);
        return () => clearTimeout(timeout);
    }, [images]);

    useEffect(() => {
        const unsubscribe = smoothFrame.on('change', (latest) => {
            setCurrentFrame(Math.max(0, Math.min(images.length - 1, Math.round(latest))));
        });
        return unsubscribe;
    }, [smoothFrame, images.length]);

    useEffect(() => {
        if (!isLoaded) return;

        const handleMouseMove = (e) => {
            const normalized = e.clientX / window.innerWidth;
            targetFrame.set(normalized * (images.length - 1));
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [isLoaded, images.length, targetFrame]);

    const sliderPosition = (currentFrame / (images.length - 1)) * 100;

    return (
        <div className="blueprint-grid min-h-screen relative overflow-hidden flex items-center justify-center select-none">
            {!isLoaded && (
                <div className="absolute inset-0 z-50 bg-white flex items-center justify-center">
                    <div className="text-center">
                        <div className="relative w-32 h-32 mx-auto mb-6">
                            <motion.div
                                className="absolute inset-0 border-4 border-gray-200 rounded-full"
                                style={{ borderTopColor: '#0f172a' }}
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="font-mono text-2xl font-bold text-slate-900">
                                    {loadingProgress}%
                                </span>
                            </div>
                        </div>
                        <p className="font-mono text-sm text-slate-600 tracking-widest uppercase">
                            Loading Frames...
                        </p>
                    </div>
                </div>
            )}

            <div className="absolute top-8 left-8 z-20">
                <p className="font-mono text-sm text-slate-500 tracking-widest">TESTING AJE</p>
            </div>

            <div className="absolute top-8 right-8 z-20">
                <p className="font-mono text-sm text-slate-500 tracking-widest">
                    FRAME {String(currentFrame + 1).padStart(2, '0')}/{String(images.length).padStart(2, '0')}
                </p>
            </div>

            <div className="relative z-10 h-[80vh] w-full flex items-center justify-center">
                {images.map((src, index) => (
                    <img
                        key={index}
                        ref={(el) => (imgRefs.current[index] = el)}
                        src={src}
                        alt=""
                        className="absolute h-[80vh] object-contain"
                        style={{
                            visibility: isLoaded && index === currentFrame ? 'visible' : 'hidden',
                            opacity: isLoaded && index === currentFrame ? 1 : 0
                        }}
                        draggable={false}
                    />
                ))}
            </div>

            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 w-64">
                <div className="relative h-1 bg-slate-200 rounded-full">
                    <div
                        className="absolute top-0 left-0 h-full bg-slate-400 rounded-full"
                        style={{ width: `${sliderPosition}%` }}
                    />
                </div>
                <div
                    className="absolute w-3 h-3 bg-slate-800 rounded-full shadow-md pointer-events-none"
                    style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)', top: '-5px' }}
                />
            </div>

            <div className="absolute top-6 left-6 w-8 h-8 border-l-2 border-t-2 border-slate-300" />
            <div className="absolute top-6 right-6 w-8 h-8 border-r-2 border-t-2 border-slate-300" />
            <div className="absolute bottom-6 left-6 w-8 h-8 border-l-2 border-b-2 border-slate-300" />
            <div className="absolute bottom-6 right-6 w-8 h-8 border-r-2 border-b-2 border-slate-300" />
        </div>
    );
}
