import React, { useState } from 'react';

interface ResultDisplayProps {
    isLoading: boolean;
    error: string | null;
    resultJson: object | null;
    audienceWarning: 'Supply' | 'Demand' | null;
}

const CopyIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const DownloadIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const WarningIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-4a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
);


export const ResultDisplay: React.FC<ResultDisplayProps> = ({ isLoading, error, resultJson, audienceWarning }) => {
    const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
    const jsonString = resultJson ? JSON.stringify(resultJson, null, 2) : '';

    const handleCopy = () => {
        navigator.clipboard.writeText(jsonString).then(() => {
            setCopyStatus('copied');
            setTimeout(() => setCopyStatus('idle'), 2000);
        });
    };

    const handleDownload = () => {
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sample-data-${new Date().getTime()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
                    <div className="w-16 h-16 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-4 text-lg text-dark-text-secondary">Generating AI Sample...</p>
                </div>
            );
        }

        if (error) {
            return (
                <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center p-4">
                    <WarningIcon className="h-16 w-16 text-red-500 mb-4" />
                    <h3 className="text-xl font-bold text-red-400">An Error Occurred</h3>
                    <p className="mt-2 text-dark-text-secondary bg-red-900 bg-opacity-30 p-3 rounded-md">{error}</p>
                </div>
            );
        }

        if (resultJson) {
            return (
                <>
                    {audienceWarning && (
                        <div className={`flex items-center p-3 mb-4 rounded-md text-sm ${
                            audienceWarning === 'Supply' 
                                ? 'bg-blue-900 bg-opacity-70 text-blue-100' 
                                : 'bg-purple-900 bg-opacity-70 text-purple-100'
                        }`}>
                            <WarningIcon className="h-5 w-5 mr-3 flex-shrink-0" />
                            <span>This data sample is most relevant for a <strong>{audienceWarning}</strong> audience.</span>
                        </div>
                    )}
                    <div className="flex justify-end items-center mb-4">
                       <div className="flex space-x-2">
                           <button onClick={handleCopy} className="p-2 rounded-md bg-dark-input hover:bg-gray-600 transition-colors">
                               {copyStatus === 'idle' ? <CopyIcon className="h-5 w-5"/> : <span className="text-xs">Copied!</span>}
                           </button>
                           <button onClick={handleDownload} className="p-2 rounded-md bg-dark-input hover:bg-gray-600 transition-colors">
                               <DownloadIcon className="h-5 w-5"/>
                           </button>
                       </div>
                    </div>
                    <pre className="bg-gray-900 p-4 rounded-md overflow-x-auto text-sm font-mono whitespace-pre-wrap break-all">
                        <code>{jsonString}</code>
                    </pre>
                </>
            );
        }

        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center p-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-xl font-bold text-white">Ready to Generate</h3>
                <p className="mt-2 text-dark-text-secondary">
                    Select your filters on the left and click "Generate Sample" to fetch a simulated result from the AI.
                </p>
            </div>
        );
    };

    return (
        <div className="bg-dark-card p-6 rounded-lg shadow-xl min-h-[600px]">
            {renderContent()}
        </div>
    );
};