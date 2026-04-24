import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Hammer, 
  Settings, 
  ShoppingBag, 
  Sparkles, 
  Clock, 
  Trophy,
  Loader2,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { generateProjectIdeas, visualizeProject } from './services/geminiService';
import { ProjectIdea, VibeType, Product } from './types';
import allProducts from './data/products.json';

const CRAFT_TYPES = ['Leatherwork', 'Jewellery', 'Woodwork', 'Sandals'];

export default function App() {
  const [selectedCraft, setSelectedCraft] = useState(CRAFT_TYPES[0]);
  const [skillLevel, setSkillLevel] = useState(2); // 1 = Novice, 2 = Artisan, 3 = Master
  const [ideas, setIdeas] = useState<ProjectIdea[]>([]);
  const [activeProject, setActiveProject] = useState<ProjectIdea | null>(null);
  const [visualization, setVisualization] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [visLoading, setVisLoading] = useState(false);

  const skillLabel = (lvl: number) => {
    if (lvl === 1) return 'Novice';
    if (lvl === 2) return 'Artisan';
    return 'Master';
  };

  const handleGenerate = async () => {
    setLoading(true);
    setActiveProject(null);
    setVisualization(null);
    try {
      // Mapping vibration vibe to a fixed tone for this style
      const vibe: VibeType = 'Rustic Craft'; 
      const generated = await generateProjectIdeas(vibe, selectedCraft);
      setIdeas(generated);
      // Select the first one by default for the visualizer
      if (generated.length > 0) {
        handleVisualize(generated[0]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleVisualize = async (project: ProjectIdea) => {
    setVisLoading(true);
    setActiveProject(project);
    try {
      const img = await visualizeProject(project.visualPrompt);
      setVisualization(img);
    } catch (error) {
      console.error(error);
    } finally {
      setVisLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sand text-ink p-8 flex flex-col gap-6 font-sans">
      {/* Header */}
      <header className="flex justify-between items-end border-b border-stone-300 pb-4">
        <div className="flex flex-col">
          <span className="text-xs tracking-widest uppercase text-stone-500 font-medium">Jiula Craftsmanship</span>
          <h1 className="serif text-4xl font-semibold leading-none">The Maker's Path</h1>
        </div>
        <nav className="hidden md:flex gap-8 text-sm uppercase tracking-wider font-medium text-stone-600">
          <span className="cursor-pointer hover:text-olive transition-colors">Discovery</span>
          <span className="cursor-pointer hover:text-olive transition-colors">My Studio</span>
          <a href="https://jiula.com.au" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-olive transition-colors">
            Jiula.com.au <ExternalLink className="w-3 h-3" />
          </a>
        </nav>
      </header>

      {/* Main Grid */}
      <main className="flex-1 grid grid-cols-12 gap-8 min-h-0">
        {/* Left Section: Settings (3 cols) */}
        <section className="col-span-12 lg:col-span-3 flex flex-col gap-8 bg-white/50 p-6 rounded-[32px] border border-stone-200">
          <div className="space-y-4">
            <label className="block text-[10px] uppercase tracking-widest font-bold text-stone-400">Project Domain</label>
            <div className="grid grid-cols-2 gap-2 text-xs font-medium">
              {CRAFT_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setSelectedCraft(type)}
                  className={`p-3 bg-white rounded-2xl border-2 transition-all ${
                    selectedCraft === type 
                    ? 'border-olive shadow-sm' 
                    : 'border-stone-100 opacity-60 hover:opacity-100'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <label className="block text-[10px] uppercase tracking-widest font-bold text-stone-400">Skill Level</label>
            <div className="px-2">
              <input 
                type="range" 
                className="w-full h-1 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-olive mb-4" 
                min="1" 
                max="3" 
                step="1"
                value={skillLevel}
                onChange={(e) => setSkillLevel(parseInt(e.target.value))}
              />
              <div className="flex justify-between text-[10px] uppercase font-semibold text-stone-500">
                <span>Novice</span>
                <span>Artisan</span>
                <span>Master</span>
              </div>
            </div>
          </div>

          {/* Recently Generated Ideas (Scrollable) */}
          {ideas.length > 0 && (
            <div className="flex-1 space-y-3 overflow-y-auto min-h-0 pt-4 border-t border-stone-100">
              <label className="block text-[10px] uppercase tracking-widest font-bold text-stone-400 mb-2">Latest Concepts</label>
              {ideas.map((idea) => (
                <button
                  key={idea.title}
                  onClick={() => handleVisualize(idea)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                    activeProject?.title === idea.title 
                    ? 'bg-olive text-white border-olive' 
                    : 'bg-white border-stone-100 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  {idea.title}
                </button>
              ))}
            </div>
          )}

          <div className="mt-auto pt-4">
            <button 
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-4 bg-olive text-white rounded-[20px] font-medium tracking-wide flex items-center justify-center gap-2 hover:bg-[#4a4a35] transition-colors disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generate New Project
            </button>
          </div>
        </section>

        {/* Center Section: Visualizer (6 cols) */}
        <section className="col-span-12 lg:col-span-6 flex flex-col gap-4 relative">
          <div className="flex-1 bg-white rounded-[40px] overflow-hidden card-shadow border border-stone-100 flex flex-col relative">
            <AnimatePresence mode="wait">
              {visLoading ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white/60 backdrop-blur-md z-20"
                >
                  <Loader2 className="w-12 h-12 text-olive animate-spin" />
                  <p className="text-sm font-medium serif italic text-stone-600">Drawing up the blueprints...</p>
                </motion.div>
              ) : visualization ? (
                <>
                  <div className="h-3/5 bg-stone-200 relative overflow-hidden">
                    <motion.img 
                      key={visualization}
                      initial={{ scale: 1.1, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      src={visualization} 
                      className="w-full h-full object-cover" 
                      alt="Project Visualization"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                    <div className="absolute bottom-6 left-8 text-white z-10">
                      <span className="text-[10px] uppercase tracking-widest serif px-3 py-1 bg-white/20 backdrop-blur-md rounded-full border border-white/10 font-medium">
                        Current Suggestion
                      </span>
                      <h2 className="serif text-4xl mt-3 font-semibold tracking-tight">{activeProject?.title}</h2>
                    </div>
                  </div>
                  <div className="p-8 flex-1 flex flex-col">
                    <p className="serif italic text-xl text-stone-700 leading-relaxed underline underline-offset-8 decoration-stone-200 mb-6">
                      {activeProject?.description}
                    </p>
                    <div className="mt-auto flex gap-12">
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Estimated Time</span>
                        <span className="font-medium text-sm flex items-center gap-1.5 mt-1">
                          <Clock className="w-3.5 h-3.5 text-stone-400" /> {activeProject?.estimatedTime}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">Difficulty Rating</span>
                        <span className="font-medium text-sm flex items-center gap-1.5 mt-1 text-olive">
                          <Trophy className="w-3.5 h-3.5 opacity-60" /> {activeProject?.difficulty}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                  <div className="w-20 h-20 bg-sand rounded-full flex items-center justify-center mb-6">
                    <Sparkles className="w-10 h-10 text-olive opacity-30" />
                  </div>
                  <h3 className="serif text-2xl font-medium text-ink/40">Ready to build?</h3>
                  <p className="text-sm text-stone-400 max-w-xs mt-2">Generate a concept to start your maker journey with authentic Jiula components.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Right Section: Required Kit (3 cols) */}
        <section className="col-span-12 lg:col-span-3 flex flex-col gap-4">
          <h3 className="text-xs uppercase tracking-widest font-bold text-stone-500 px-1">Required Kit from Jiula</h3>
          <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {activeProject?.requiredProducts.map(id => {
                const product = (allProducts as Product[]).find(p => p.id === id);
                if (!product) return null;
                return (
                  <motion.div 
                    key={id} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-white rounded-2xl border border-stone-100 flex items-center gap-4 group hover:border-olive/30 transition-all card-shadow"
                  >
                    <div className="w-10 h-10 bg-sand rounded-xl flex items-center justify-center text-olive group-hover:scale-110 transition-transform">
                      <Hammer className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold truncate group-hover:text-olive transition-colors">{product.name}</span>
                      <span className="text-[10px] text-stone-400 uppercase tracking-tighter font-bold truncate">#{product.id} • {product.categories[0]}</span>
                    </div>
                  </motion.div>
                );
              }) || (
                <div className="h-full flex flex-col items-center justify-center p-8 border-2 border-dashed border-stone-200 rounded-[32px] opacity-40">
                  <ShoppingBag className="w-10 h-10 mb-2" />
                  <span className="text-[10px] uppercase font-bold text-center">List Awaits Selection</span>
                </div>
              )}
            </AnimatePresence>
          </div>
          {activeProject && (
            <button className="w-full py-4 border-2 border-stone-200 hover:border-olive transition-all rounded-[20px] text-stone-600 font-semibold text-sm flex items-center justify-center gap-2 active:scale-95 group">
              Shop Components on Jiula <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="flex flex-col sm:flex-row justify-between items-center px-4 py-4 border-t border-stone-200 gap-4 mt-auto">
        <div className="flex gap-4 text-[10px] text-stone-400 uppercase tracking-widest font-medium">
          <span>Based on Jiula Inventory 2026</span>
          <span className="opacity-30 md:inline hidden">•</span>
          <span className="md:inline hidden">Visualizer AI Enabled</span>
        </div>
        <div className="flex gap-2">
          <div className={`w-2 h-2 rounded-full transition-colors ${loading ? 'bg-olive animate-pulse' : 'bg-olive'}`}></div>
          <div className={`w-2 h-2 rounded-full transition-colors ${visLoading ? 'bg-olive animate-pulse' : 'bg-stone-300'}`}></div>
          <div className="w-2 h-2 rounded-full bg-stone-300"></div>
        </div>
      </footer>
    </div>
  );
}

