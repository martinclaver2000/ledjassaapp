import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { useI18n } from '../lib/i18n';

export const AdBanner = ({ id }: { id: string, key?: any }) => {
  const { t } = useI18n();
  const ads = [
    { title: "Sponsorisé: iPhone 15 Pro", desc: "Disponible maintenant à prix réduit", color: "bg-blue-600" },
    { title: "Publicité: Nouvelle Toyota", desc: "Testez la nouvelle RAV4 2024", color: "bg-brand-dark" },
    { title: "Offre Spéciale: Immo", desc: "Terrains à Bingerville à partir de 5M", color: "bg-orange-500" },
    { title: "Annonce: Fitness Max", desc: "Inscrivez-vous et profitez de -50%", color: "bg-green-600" }
  ];
  
  const ad = ads[Math.abs(id.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % ads.length];
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`rounded-none overflow-hidden h-full flex flex-col border border-gray-100 ${ad.color} text-white relative group cursor-pointer`}
    >
      <div className="absolute top-2 right-2 bg-white/20 backdrop-blur-md px-1.5 py-0.5 text-[7px] font-black uppercase tracking-widest border border-white/20">
        AD
      </div>
      <div className="p-4 flex flex-col items-center justify-center h-full text-center gap-2">
        <Sparkles size={32} className="opacity-50 animate-pulse" />
        <div className="space-y-1">
          <h3 className="text-[10px] font-black uppercase tracking-tight leading-tight">
            {ad.title}
          </h3>
          <p className="text-[8px] font-medium opacity-80 line-clamp-2 uppercase">
            {ad.desc}
          </p>
        </div>
        <button className="mt-2 px-3 py-1.5 bg-white text-brand-dark text-[8px] font-black uppercase tracking-widest hover:bg-yellow-400 transition-colors">
          En savoir plus
        </button>
      </div>
      <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
    </motion.div>
  );
};
