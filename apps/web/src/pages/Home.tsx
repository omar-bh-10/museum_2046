import { Link } from 'react-router-dom';
import { MotionConfig, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { BrandakSlot } from '../components/brand/BrandakSlot';
import { Sparkle } from '../components/ui/Sparkle';
import { RoomsPreview } from '../features/exhibits';
import { OnboardingModal } from '../features/onboarding';

export default function Home() {
  return (
    // reducedMotion="user" : respecte le réglage « réduire les animations » du système
    <MotionConfig reducedMotion="user">
    <main>
      <section className="relative overflow-hidden">
        <div className="absolute left-6 top-10 h-40 w-52 bg-dots [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden="true" />
        <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-[1.1fr_1fr]">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
                      className="relative z-10">
            <p className="eyebrow">Année 2046</p>
            <h1 className="mt-4 text-5xl font-extrabold leading-[1.05] md:text-7xl">
              Bienvenue, voyageur<br /><span className="text-blue">du futur.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">
              Quarante ans d'innovations. Six salles. Une mémoire à explorer, et un classement dont tu peux toujours demander le pourquoi.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/museum" className="btn-primary">Entrer dans le musée<ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
              <Link to="/popular" className="btn-ghost">Innovations populaires</Link>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.15 }}
                      className="relative">
            <div className="absolute inset-6 rounded-full bg-blue-50" aria-hidden="true" />
            <BrandakSlot name="home-hero" eager className="relative aspect-square animate-float" />
            <Sparkle className="absolute right-4 top-8 h-8 w-8 animate-twinkle text-gold" />
            <Sparkle className="absolute bottom-16 left-2 h-5 w-5 animate-twinkle text-navy [animation-delay:1s]" />
          </motion.div>
        </div>
      </section>
      <RoomsPreview />
      <OnboardingModal />   {/* 3 étapes : « D'où viens-tu ? » → « Choisis ta salle » → « Vote » */}
    </main>
    </MotionConfig>
  );
}
