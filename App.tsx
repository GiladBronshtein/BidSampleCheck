import React, { useState, useCallback } from 'react';
import { FilterForm } from './components/FilterForm';
import { ResultDisplay } from './components/ResultDisplay';
import { Header } from './components/Header';
import { generateSampleJson } from './services/geminiService';
import type { FilterState, GeminiResponse } from './types';

const App: React.FC = () => {
    const [result, setResult] = useState<object | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [audienceWarning, setAudienceWarning] = useState<'Supply' | 'Demand' | null>(null);

    const handleGenerateSample = useCallback(async (filters: FilterState) => {
        setIsLoading(true);
        setError(null);
        setResult(null);
        setAudienceWarning(null);

        try {
            const response: GeminiResponse = await generateSampleJson(filters);
            if (response && response.jsonData) {
                setResult(response.jsonData);
                setAudienceWarning(response.audience);
            } else {
                setError("The AI model returned an unexpected response format.");
            }
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
            console.error("Error generating sample:", errorMessage);
            setError(`Failed to generate sample. ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    }, []);

    return (
        <div className="min-h-screen bg-dark-bg font-sans text-dark-text">
            <Header />
            <main className="container mx-auto max-w-7xl px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-4">
                        <FilterForm onGenerate={handleGenerateSample} isLoading={isLoading} />
                    </div>
                    <div className="lg:col-span-8">
                       <ResultDisplay 
                         isLoading={isLoading} 
                         error={error} 
                         resultJson={result}
                         audienceWarning={audienceWarning}
                       />
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;