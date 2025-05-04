import { motion } from 'framer-motion';
import { useState } from 'react';
import init, { calculate } from '../wasm/wasm';

export default function Calculator() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [wasmInitialized, setWasmInitialized] = useState(false);

  const handleCalculate = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Initialize WASM if not already done
      if (!wasmInitialized) {
        try {
          await init();
          setWasmInitialized(true);
          console.log('WASM initialized');
        } catch (initErr) {
          setError('Failed to initialize WASM calculator');
          setIsLoading(false);
          return;
        }
      }

      const calculationResult = await calculate(expression);
      setResult(calculationResult.toString());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-8 shadow-xl">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 mb-6">
          WASM Calculator
        </h1>
        <div className="space-y-4">
          <input
            type="text"
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            placeholder="Enter expression (e.g., 2+2)"
            className="w-64 px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:border-purple-500"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleCalculate();
              }
            }}
          />
          <button
            onClick={handleCalculate}
            disabled={isLoading}
            className="px-6 py-2 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 rounded-lg text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {isLoading ? 'Calculating...' : 'Calculate'}
          </button>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-bold text-white"
            >
              Result: {result}
            </motion.div>
          )}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-500"
            >
              Error: {error}
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
} 