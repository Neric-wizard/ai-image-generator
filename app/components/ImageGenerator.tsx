"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, Download, Loader2, Copy, Check, RefreshCw, 
  Image as ImageIcon, Zap, ArrowRight, Layers
} from "lucide-react";

export default function ImageGenerator() {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<{ prompt: string; image: string }[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [variations, setVariations] = useState<string[]>([]);
  const [showVariations, setShowVariations] = useState(false);
  const [variationsLoading, setVariationsLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("ai-image-history");
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  const saveToHistory = (newPrompt: string, newImage: string) => {
    const newHistory = [{ prompt: newPrompt, image: newImage }, ...history].slice(0, 12);
    setHistory(newHistory);
    localStorage.setItem("ai-image-history", JSON.stringify(newHistory));
  };

  const generateImage = async () => {
    if (!prompt.trim()) return;
    
    setLoading(true);
    setError("");
    setImage(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setImage(data.image);
        saveToHistory(prompt, data.image);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  const generateVariations = async () => {
    if (!prompt.trim()) return;
    
    setVariationsLoading(true);
    setError("");
    setVariations([]);
    setShowVariations(true);

    try {
      const response = await fetch("/api/generate-variations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();
      
      if (data.error) {
        setError(data.error);
      } else {
        setVariations(data.images);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setVariationsLoading(false);
  };

  const downloadImage = async (imageUrl?: string) => {
    const imgToDownload = imageUrl || image;
    if (!imgToDownload) return;
    const response = await fetch(imgToDownload);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ai-generated-${Date.now()}.png`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async () => {
    if (!image) return;
    try {
      const response = await fetch(image);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob
        })
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Press Ctrl+C to copy the image");
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("ai-image-history");
  };

  const loadFromHistory = (prompt: string, img: string) => {
    setPrompt(prompt);
    setImage(img);
    setShowHistory(false);
  };

  const regenerateImage = () => {
    if (prompt) generateImage();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950">
      <div className="max-w-6xl mx-auto px-6 py-12">
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/20 text-purple-300 text-sm font-medium mb-6 border border-purple-500/30 backdrop-blur-sm">
            <Zap size={14} />
            AI Powered
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse ml-1" />
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-4">
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent bg-[length:200%] animate-gradient">
              AI Image Generator
            </span>
          </h1>
          <p className="text-lg text-gray-400 max-w-xl mx-auto">
            Describe your vision — let AI bring it to life in seconds
          </p>
        </motion.div>

        {/* Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-gray-900/60 backdrop-blur-xl rounded-2xl border border-gray-800 p-6 shadow-2xl"
        >
          {/* Input Area */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A serene landscape with mountains and a lake at sunset, digital art, 4k"
                rows={2}
                className="w-full px-4 py-4 bg-gray-800/50 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition text-white placeholder-gray-500 resize-none"
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && generateImage()}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={generateImage}
                disabled={loading || !prompt.trim()}
                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Generate
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
              {history.length > 0 && (
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className="px-4 py-4 bg-gray-800/50 border border-gray-700 rounded-xl hover:bg-gray-700 transition"
                  title="History"
                >
                  <ImageIcon size={20} className="text-gray-400" />
                </button>
              )}
            </div>
          </div>

          {/* Example Prompts */}
          <div className="flex flex-wrap gap-2 mt-4">
            {[
              "Cyberpunk city at night",
              "Fantasy dragon in a forest",
              "Abstract psychedelic art",
              "Minimalist mountain landscape"
            ].map((example) => (
              <button
                key={example}
                onClick={() => setPrompt(example)}
                className="px-3 py-1.5 text-xs bg-gray-800/50 border border-gray-700 rounded-full text-gray-400 hover:text-purple-400 hover:border-purple-500 transition"
              >
                {example}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Loading State */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="mt-8 bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-12 text-center"
            >
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <div className="w-20 h-20 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
                  <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-purple-400" size={24} />
                </div>
                <p className="text-gray-300 font-medium">AI is creating your image...</p>
                <p className="text-sm text-gray-500">This may take a few seconds</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error State */}
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-center"
          >
            <p className="text-red-400">{error}</p>
          </motion.div>
        )}

        {/* Result Section */}
        {image && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-8 bg-gray-900/50 backdrop-blur-sm rounded-2xl border border-gray-800 p-6"
          >
            <div className="grid md:grid-cols-2 gap-8">
              {/* Image Display */}
              <div className="relative rounded-xl overflow-hidden bg-gray-800/50">
                <img src={image} alt={prompt} className="w-full h-auto rounded-xl" />
              </div>

              {/* Image Info & Actions */}
              <div className="flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Generated Image</h3>
                  <p className="text-gray-400 text-sm mb-4 line-clamp-3">{prompt}</p>
                  <div className="flex flex-wrap gap-3 mb-6">
                    <span className="px-2 py-1 text-xs bg-purple-500/20 text-purple-300 rounded-full">AI Generated</span>
                    <span className="px-2 py-1 text-xs bg-gray-800 text-gray-400 rounded-full">High Quality</span>
                    <span className="px-2 py-1 text-xs bg-gray-800 text-gray-400 rounded-full">4K Ready</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => downloadImage()}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 hover:bg-purple-700 rounded-xl text-white font-medium transition"
                  >
                    <Download size={18} />
                    Download
                  </button>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl text-white font-medium transition"
                  >
                    {copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} />}
                    Copy
                  </button>
                  <button
                    onClick={regenerateImage}
                    className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-800 hover:bg-gray-700 rounded-xl text-white font-medium transition"
                  >
                    <RefreshCw size={18} />
                    Regenerate
                  </button>
                  <button
                    onClick={generateVariations}
                    disabled={variationsLoading}
                    className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-600/20 hover:bg-purple-600/30 rounded-xl text-purple-400 font-medium transition border border-purple-500/30"
                  >
                    <Layers size={18} />
                    Variations
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* History Modal */}
        <AnimatePresence>
          {showHistory && history.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={() => setShowHistory(false)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                className="bg-gray-900 rounded-2xl border border-gray-800 max-w-2xl w-full max-h-[80vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center p-4 border-b border-gray-800">
                  <h3 className="text-lg font-semibold text-white">Generation History</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={clearHistory}
                      className="px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition"
                    >
                      Clear all
                    </button>
                    <button
                      onClick={() => setShowHistory(false)}
                      className="p-2 hover:bg-gray-800 rounded-lg transition"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                <div className="p-4 overflow-y-auto max-h-[60vh]">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {history.map((item, index) => (
                      <div
                        key={index}
                        onClick={() => loadFromHistory(item.prompt, item.image)}
                        className="cursor-pointer group"
                      >
                        <div className="rounded-lg overflow-hidden bg-gray-800 border border-gray-700 group-hover:border-purple-500 transition">
                          <img src={item.image} alt={item.prompt} className="w-full h-32 object-cover" />
                          <p className="text-xs text-gray-400 p-2 truncate">{item.prompt}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Variations Modal */}
        <AnimatePresence>
          {showVariations && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
              onClick={() => setShowVariations(false)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                className="bg-gray-900 rounded-2xl border border-gray-800 max-w-4xl w-full max-h-[85vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center p-4 border-b border-gray-800">
                  <h3 className="text-lg font-semibold text-white">
                    4 Variations
                    {variationsLoading && <Loader2 size={16} className="inline ml-2 animate-spin" />}
                  </h3>
                  <button
                    onClick={() => setShowVariations(false)}
                    className="p-2 hover:bg-gray-800 rounded-lg transition"
                  >
                    ✕
                  </button>
                </div>
                <div className="p-4 overflow-y-auto max-h-[70vh]">
                  {variationsLoading ? (
                    <div className="flex justify-center items-center py-20">
                      <div className="relative">
                        <div className="w-16 h-16 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin" />
                        <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-purple-400" size={20} />
                      </div>
                    </div>
                  ) : variations.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4">
                      {variations.map((img, idx) => (
                        <div key={idx} className="rounded-lg overflow-hidden bg-gray-800 border border-gray-700">
                          <img src={img} alt={`Variation ${idx + 1}`} className="w-full" />
                          <div className="p-3 flex gap-2">
                            <button
                              onClick={() => downloadImage(img)}
                              className="flex-1 text-center px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm transition"
                            >
                              Download
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-20 text-gray-400">
                      <p>No variations generated yet.</p>
                      <p className="text-sm mt-2">Click "Variations" to generate 4 unique images.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}