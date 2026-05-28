import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LeDjassaLogo } from './Logo';

interface ImageSliderProps {
  images: string[];
  productName: string;
}

export const ImageSlider = ({ images, productName }: ImageSliderProps) => {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 1.1
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0,
      scale: 0.9
    })
  };

  const swipeConfidenceThreshold = 10000;
  const swipePower = (offset: number, velocity: number) => {
    return Math.abs(offset) * velocity;
  };

  const paginate = (newDirection: number) => {
    if (images.length <= 1) return;
    setDirection(newDirection);
    setIndex((prevIndex) => (prevIndex + newDirection + images.length) % images.length);
  };

  if (images.length === 0) return (
    <div className="w-full h-full flex items-center justify-center bg-gray-100">
      <LeDjassaLogo size={60} className="text-gray-300 opacity-50" />
    </div>
  );

  return (
    <div className="relative w-full h-full overflow-hidden bg-white flex items-center justify-center">
      {/* Background Blur */}
      <motion.img
        key={`bg-${index}`}
        src={images[index]}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ duration: 0.4 }}
        className="absolute inset-0 w-full h-full object-cover blur-3xl scale-125 brightness-50 select-none pointer-events-none"
      />

      {/* Main Image Slider */}
      <div className="relative w-full h-full flex items-center justify-center p-4 z-10 touch-none">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.img
            key={index}
            src={images[index]}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 260, damping: 26 },
              opacity: { duration: 0.25 },
              scale: { duration: 0.3 }
            }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={1}
            onDragEnd={(e, { offset, velocity }) => {
              const swipe = swipePower(offset.x, velocity.x);
              if (swipe < -swipeConfidenceThreshold) {
                paginate(1);
              } else if (swipe > swipeConfidenceThreshold) {
                paginate(-1);
              }
            }}
            className="max-w-full max-h-full object-contain shadow-2xl select-none overscroll-none"
            style={{ willChange: 'transform, opacity' }}
            alt={productName}
          />
        </AnimatePresence>
      </div>

      {/* Navigation Controls */}
      {images.length > 1 && (
        <>
          <button
            onClick={() => paginate(-1)}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center z-20 hover:bg-white/40 transition-colors uppercase font-black text-xs"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => paginate(1)}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-white flex items-center justify-center z-20 hover:bg-white/40 transition-colors uppercase font-black text-xs"
          >
            <ChevronRight size={20} />
          </button>

          {/* Indicator Counter */}
          <div className="absolute bottom-6 right-6 px-3 py-1.5 bg-brand-dark/50 backdrop-blur-md border border-white/20 text-white text-[8px] font-black uppercase tracking-widest z-20">
            {index + 1} / {images.length}
          </div>

          {/* Pagination Dots */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setDirection(i > index ? 1 : -1);
                  setIndex(i);
                }}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  i === index ? 'bg-brand-primary w-4' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
