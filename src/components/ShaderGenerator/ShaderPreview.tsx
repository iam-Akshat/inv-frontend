import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { DynamicShaderMesh } from '@/components/ShaderGenerator/DynamicShaderMesh';

interface ShaderPreviewProps {
  vertex: string | null;
  fragment: string | null;
  isLoading: boolean;
  onShaderError: (error: string) => void;
}

export default function ShaderPreview({ vertex, fragment, isLoading, onShaderError }: ShaderPreviewProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="lg:col-span-3 h-[500px] md:h-[600px] relative overflow-hidden rounded-xl border border-white/10 shadow-2xl"
    >
      <AnimatePresence mode="wait">
        {vertex && fragment ? (
          <motion.div 
            key="shader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0"
          >
            <Canvas camera={{ position: [1, 1, 1], zoom: 1 }}>
              <DynamicShaderMesh 
                vertexShader={vertex} 
                fragmentShader={fragment} 
                onShaderError={onShaderError}
              />
              <OrbitControls enableZoom={true} />
            </Canvas>
          </motion.div>
        ) : (
          <motion.div 
            key="placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-black p-8 text-center"
          >
            <div className="relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-full blur opacity-75"></div>
              <div className="relative bg-black rounded-full p-4">
                <Sparkles className="w-12 h-12 text-cyan-400" />
              </div>
            </div>
            <h3 className="mt-6 text-xl font-medium text-white">Enter a prompt to generate a shader</h3>
            <p className="mt-2 text-zinc-400 max-w-md">
              Describe the visual effect you want to create and watch as AI transforms your words into stunning visuals
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      
      {isLoading && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="flex flex-col items-center">
            <div className="h-12 w-12 rounded-full border-4 border-t-cyan-500 border-r-transparent border-b-purple-600 border-l-transparent animate-spin"></div>
            <p className="mt-4 text-white font-medium">Generating your shader...</p>
          </div>
        </div>
      )}
    </motion.div>
  );
} 