'use client';

import { FormEvent, useRef } from 'react';

export default function PromptForm({
  onSubmit,
  isLoading,
}: {
  onSubmit: (prompt: string) => Promise<void>;
  isLoading: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const handle = (e: FormEvent) => {
    e.preventDefault();
    const prompt = ref.current?.value.trim();
    if (!prompt) return;
    onSubmit(prompt);
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handle}>
      <textarea
        ref={ref}
        placeholder="Describe your shader…"
        rows={4}
        className="w-full p-4 rounded-lg bg-zinc-800 outline-none text-white"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="bg-indigo-600 hover:bg-indigo-700 rounded-lg px-4 py-2 disabled:opacity-50 text-white"
      >
        {isLoading ? 'Generating…' : 'Generate Shader'}
      </button>
    </form>
  );
}
