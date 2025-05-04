import { useState } from 'react';
import { motion } from 'framer-motion';

import PromptForm from '@/components/ShaderGenerator/PromptForm';
import ShaderCode from '@/components/ShaderGenerator/ShaderCode';
import ShaderPreview from '@/components/ShaderGenerator/ShaderPreview';

export default function ShaderGenerator() {
  const [isLoading, setIsLoading] = useState(false);
  const [vertex, setVertex] = useState<string | null>(`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`);
  const [fragment, setFragment] = useState<string | null>(`
  uniform float u_time;
  varying vec2 vUv;
  void main() {
    // Simple pulsing color effect using defaults
    gl_FragColor = vec4(vUv.x, abs(cos(u_time)), vUv.y, 1.0);
  }`);

  const onShaderError = (error: string) => {
    console.error(error);
    alert(error);
  };

  const handleGenerate = async (prompt: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/generate_shader`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: prompt }),
      });

      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error ?? 'Shader generation failed');
      }

      const data = await res.json();
      const { vertex, fragment, description } = JSON.parse(data.shaderCode);
      setFragment(fragment);
      setVertex(vertex);
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : 'Shader generation failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
    <div className='text-center text-xl text-white/50 font-bold'>You can zoom in and move the canvas</div>
    <div className="grid lg:grid-cols-5 gap-8 items-start">
      <motion.div 
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="lg:col-span-2 space-y-6"
      >
        <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-6 shadow-xl">
          <PromptForm onSubmit={handleGenerate} isLoading={isLoading} />
        </div>

        {vertex && fragment && (
          <ShaderCode vertex={vertex} fragment={fragment} />
        )}
      </motion.div>

      <ShaderPreview
        vertex={vertex}
        fragment={fragment}
        isLoading={isLoading}
        onShaderError={onShaderError}
      />
    </div>
    </>
  );
} 