import { motion } from 'framer-motion';

interface ShaderCodeProps {
  vertex: string;
  fragment: string;
}

export default function ShaderCode({ vertex, fragment }: ShaderCodeProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-6 shadow-xl"
    >
      <h3 className="text-lg font-medium text-white mb-2">
        Vertex Shader
      </h3>
      <pre className="text-xs text-zinc-300 overflow-auto">
        <code>{vertex}</code>
      </pre>
      <h3 className="text-lg font-medium text-white mb-2">
        Fragment Shader
      </h3>
      <pre className="text-xs text-zinc-300 overflow-auto">
        <code>{fragment}</code>
      </pre>
    </motion.div>
  );
} 