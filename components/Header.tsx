
import React from 'react';

const DatabaseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-secondary" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
        <path d="M12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6zm0 10c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z" />
        <path d="M12 9c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
    </svg>
);


export const Header: React.FC = () => {
    return (
        <header className="bg-dark-card shadow-lg py-4">
            <div className="container mx-auto max-w-7xl px-4 flex items-center space-x-4">
                 <DatabaseIcon />
                <div>
                    <h1 className="text-2xl font-bold text-white">BigQuery Sample Fetcher</h1>
                    <p className="text-sm text-dark-text-secondary">CSM Self-Service Tool</p>
                </div>
            </div>
        </header>
    );
};
