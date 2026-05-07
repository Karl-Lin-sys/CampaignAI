import { useState } from "react";
import { Loader2, Wand2, Mail, Users, MessageSquare } from "lucide-react";
import { generateCampaign, generateCampaignImage, type EmailCampaign } from "./lib/gemini";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("Professional");
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [campaign, setCampaign] = useState<EmailCampaign | null>(null);
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [selectedSubjectStyle, setSelectedSubjectStyle] = useState(0);
  const [error, setError] = useState("");

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !audience) return;

    setIsGenerating(true);
    setError("");
    setCampaign(null);
    setHeroImage(null);

    try {
      // Generate the text campaign copy
      const generatedCampaign = await generateCampaign(topic, audience, tone);
      setCampaign(generatedCampaign);
      setSelectedSubjectStyle(0);

      // Trigger image generation in parallel-ish for the hero
      generateCampaignImage(generatedCampaign.imagePrompt)
        .then((base64) => setHeroImage(base64))
        .catch((err) => {
          console.error("Image generation failed:", err);
          setHeroImage("error");
        });
    } catch (err: any) {
      setError(err.message || "An error occurred while generating the campaign.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Pane - Form */}
      <div className="bg-[#0a0a0a] text-white p-8 lg:p-16 flex flex-col justify-center h-full relative overflow-y-auto">
        <div className="absolute top-8 left-8 flex items-center space-x-2 font-serif text-2xl font-semibold opacity-90 tracking-tight">
          <Wand2 className="w-6 h-6 text-[#ff4e00]" />
          <span>CampaignAI</span>
        </div>

        <div className="max-w-md w-full mx-auto mt-16 lg:mt-0">
          <h1 className="font-serif text-[4rem] sm:text-[5rem] leading-[0.9] tracking-[0.02em] font-normal mb-8">
            Create.<br />
            <span className="text-[#ff4e00] italic">Convert.</span>
          </h1>
          <p className="text-gray-400 text-lg mb-12 max-w-sm">
            Describe your product, set your audience, and let AI generate compelling email sequences with beautiful hero imagery in seconds.
          </p>

          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                <MessageSquare className="w-4 h-4" /> What are you promoting?
              </label>
              <textarea 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="A high-end ergonomic office chair focused on lumbar support..."
                className="w-full bg-transparent border-b border-gray-800 pb-2 pt-1 text-lg text-white placeholder-gray-700 outline-none focus:border-[#ff4e00] transition-colors resize-none min-h-[60px]"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                <Users className="w-4 h-4" /> Target Audience
              </label>
              <input 
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="Software developers working from home"
                className="w-full bg-transparent border-b border-gray-800 pb-2 pt-1 text-lg text-white placeholder-gray-700 outline-none focus:border-[#ff4e00] transition-colors"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 flex items-center gap-2">
                <MessageSquare className="w-4 h-4" /> Brand Tone
              </label>
              <select 
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-transparent border-b border-gray-800 pb-2 pt-1 text-lg text-white outline-none focus:border-[#ff4e00] transition-colors appearance-none cursor-pointer"
              >
                <option value="Professional & Direct" className="bg-gray-900">Professional & Direct</option>
                <option value="Witty & Playful" className="bg-gray-900">Witty & Playful</option>
                <option value="Urgent & Promotional" className="bg-gray-900">Urgent & Promotional</option>
                <option value="Empathetic & Storytelling" className="bg-gray-900">Empathetic & Storytelling</option>
                <option value="Luxury & Exclusive" className="bg-gray-900">Luxury & Exclusive</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={isGenerating || !topic || !audience}
              className="mt-8 relative overflow-hidden group w-full bg-white text-black py-4 px-8 rounded-full font-semibold uppercase tracking-widest text-sm transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-3"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 className="w-5 h-5" />
                  Generate Campaign
                </>
              )}
            </button>
            {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}
          </form>
        </div>
      </div>

      {/* Right Pane - Preview */}
      <div className="bg-[#f5f5f4] p-8 lg:p-16 h-full flex flex-col justify-center items-center overflow-y-auto relative">
        <AnimatePresence mode="wait">
          {!campaign && !isGenerating ? (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="text-center text-gray-400 max-w-sm flex flex-col items-center"
            >
              <div className="w-24 h-24 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center mb-6">
                <Mail className="w-8 h-8 text-gray-300" />
              </div>
              <p className="font-medium text-gray-500 mb-2">Ready to convert</p>
              <p className="text-sm">Your generated email campaign preview will appear here.</p>
            </motion.div>
          ) : isGenerating ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -10 }}
              className="text-center flex flex-col items-center"
            >
              <div className="w-16 h-16 relative mb-6">
                <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-[#ff4e00] rounded-full border-t-transparent animate-spin"></div>
              </div>
              <p className="font-serif text-2xl text-gray-800 italic">Crafting your message...</p>
              <p className="text-sm text-gray-500 mt-2">Writing copy & generating visuals</p>
            </motion.div>
          ) : campaign ? (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              className="w-full max-w-2xl bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl overflow-hidden border border-gray-100"
            >
              {/* Fake Email Client Header */}
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
                <div className="flex gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-400 w-16 text-right font-medium">To:</span>
                    <span className="text-gray-900 bg-white px-3 py-1 rounded-full border border-gray-100 shadow-sm">{audience}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-400 w-16 text-right font-medium">Subject:</span>
                    <div className="flex-1 relative">
                      <select 
                        value={selectedSubjectStyle}
                        onChange={(e) => setSelectedSubjectStyle(parseInt(e.target.value))}
                        className="w-full bg-white border border-gray-200 rounded-md px-3 py-1.5 text-gray-900 outline-none focus:ring-2 focus:ring-[#ff4e00]/20 transition-all font-medium appearance-none cursor-pointer"
                      >
                        {campaign.subjectLines.map((line, i) => (
                          <option key={i} value={i}>{line}</option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Email Content */}
              <div className="p-0">
                {/* Hero Image */}
                <div className="w-full aspect-[16/9] bg-gray-100 flex items-center justify-center overflow-hidden border-b border-gray-50">
                  {heroImage === "error" ? (
                    <div className="text-center p-6 text-gray-400">
                      <div className="w-12 h-12 border-2 border-dashed border-gray-300 rounded-lg mx-auto flex items-center justify-center mb-2">
                        <span className="text-xs">Image Error</span>
                      </div>
                      <p className="text-xs font-mono">Failed to generate image</p>
                    </div>
                  ) : !heroImage ? (
                    <div className="text-center flex flex-col items-center">
                      <div className="w-8 h-8 relative mb-3">
                        <div className="absolute inset-0 border-2 border-gray-200 rounded-full"></div>
                        <div className="absolute inset-0 border-2 border-gray-400 rounded-full border-t-transparent animate-spin"></div>
                      </div>
                      <p className="text-xs font-mono text-gray-500 tracking-wider uppercase">Generating Hero Image...</p>
                    </div>
                  ) : (
                    <motion.img 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      src={heroImage} 
                      alt="Campaign Hero" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>

                {/* Body Copy */}
                <div 
                  className="p-8 lg:p-10 email-preview-content text-gray-800"
                  dangerouslySetInnerHTML={{ __html: campaign.bodyCopy }}
                />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </main>
  );
}

