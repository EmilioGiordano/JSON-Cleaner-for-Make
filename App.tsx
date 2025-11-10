
import React, { useState, useCallback } from 'react';
import { SparklesIcon, ClipboardIcon, CheckIcon, TrashIcon } from './components/Icons';
import ActionButton from './components/ActionButton';

const App: React.FC = () => {
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const handleClean = useCallback(() => {
    setError(null);
    if (!input.trim()) {
      setOutput('');
      return;
    }

    try {
      let currentData: any = JSON.parse(input.trim());

      // Handle cases where the content is a stringified JSON inside another JSON
      // Keep parsing as long as the result is a string.
      while (typeof currentData === 'string') {
        currentData = JSON.parse(currentData);
      }

      // After initial parsing, we might have an object that itself contains a stringified JSON.
      // This is a heuristic to find the most likely candidate (the longest string value that looks like JSON)
      // and extract it.
      if (typeof currentData === 'object' && currentData !== null) {
        let potentialJsonString: string | null = null;
        
        const findJsonLikeString = (data: any) => {
          if (typeof data === 'string') {
            const trimmedData = data.trim();
            if ((trimmedData.startsWith('{') && trimmedData.endsWith('}')) || (trimmedData.startsWith('[') && trimmedData.endsWith(']'))) {
                if (!potentialJsonString || trimmedData.length > potentialJsonString.length) {
                  potentialJsonString = trimmedData;
                }
            }
          } else if (Array.isArray(data)) {
            data.forEach(findJsonLikeString);
          } else if (typeof data === 'object' && data !== null) {
            Object.values(data).forEach(findJsonLikeString);
          }
        };

        findJsonLikeString(currentData);

        if (potentialJsonString) {
          try {
            // It's a valid JSON string, let's use it as the main content.
            currentData = JSON.parse(potentialJsonString);
          } catch (e) {
            // It looked like JSON but wasn't. Proceed with the data we have.
          }
        }
      }

      setOutput(JSON.stringify(currentData, null, 2));
    } catch (e) {
      setError('Cleaning failed. The input text is not valid JSON.');
      setOutput('');
    }
  }, [input]);

  const handleCopy = useCallback(() => {
    if (output) {
      navigator.clipboard.writeText(output).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      });
    }
  }, [output]);

  const handleClear = useCallback(() => {
    setInput('');
    setOutput('');
    setError(null);
    setIsCopied(false);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto flex flex-col h-full">
        <header className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">JSON Text Cleaner</h1>
          <p className="text-gray-400 mt-2">Paste your messy text to beautify and validate it.</p>
        </header>

        <main className="flex-grow flex flex-col gap-4">
          <div className="flex-grow flex flex-col gap-4">
            {/* Input Section */}
            <div className="flex flex-col gap-2">
              <label htmlFor="input-textarea" className="font-medium text-gray-300">Input</label>
              <textarea
                id="input-textarea"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste your text with unnecessary backslashes here..."
                className="w-full h-48 resize-y p-3 bg-gray-800 border border-gray-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200 text-gray-200 placeholder-gray-500"
              />
            </div>
            
            {/* Controls Section */}
            <div className="flex items-center justify-center gap-4 my-2">
              <ActionButton onClick={handleClean} disabled={!input} variant="primary">
                <SparklesIcon className="w-5 h-5" />
                <span>Clean Text</span>
              </ActionButton>
              <ActionButton onClick={handleClear} disabled={!input && !output} variant="secondary">
                <TrashIcon className="w-5 h-5" />
                <span>Clear</span>
              </ActionButton>
            </div>
            
            {/* Output Section */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label htmlFor="output-textarea" className="font-medium text-gray-300">Output</label>
                <button
                  onClick={handleCopy}
                  disabled={!output}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors"
                >
                  {isCopied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <ClipboardIcon className="w-4 h-4" />}
                  <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
              <div className="relative w-full h-64">
                <textarea
                  id="output-textarea"
                  value={error || output}
                  readOnly
                  placeholder="Your clean text will appear here..."
                  className={`w-full h-full resize-y p-3 bg-gray-800 border rounded-md font-mono text-sm transition-shadow duration-200 placeholder-gray-500 ${error ? 'text-red-400 border-red-500/50' : 'text-gray-200 border-gray-700'}`}
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
