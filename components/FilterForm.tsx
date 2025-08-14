
import React, { useState, useMemo } from 'react';
import { DATA_TYPE_OPTIONS, INTEGRATION_TYPE_OPTIONS, AD_TYPE_OPTIONS, REGION_OPTIONS, ENVIRONMENT_OPTIONS } from '../constants';
import { DataType, IntegrationType, AdType, Region, Environment, FilterState } from '../types';

interface FilterFormProps {
    onGenerate: (filters: FilterState) => void;
    isLoading: boolean;
}

// Helper function to get today's date in YYYY-MM-DD format
const getTodaysDate = () => {
    const today = new Date();
    today.setHours(today.getHours() - 4); // "Today - 4 hours"
    return today.toISOString().split('T')[0];
};

const FormRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <label className="block text-sm font-medium text-dark-text-secondary mb-1">{label}</label>
        {children}
    </div>
);

const SelectInput: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className="w-full bg-dark-input border border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary transition duration-150">
        {props.children}
    </select>
);

const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input {...props} className="w-full bg-dark-input border border-gray-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-brand-primary transition duration-150" />
);


export const FilterForm: React.FC<FilterFormProps> = ({ onGenerate, isLoading }) => {
    const initialDate = useMemo(() => getTodaysDate(), []);
    const [filters, setFilters] = useState<FilterState>({
        dataType: DataType.REQUEST,
        orgOrDemandName: '',
        domain: '',
        integrationType: IntegrationType.TAM,
        adType: AdType.BANNER,
        region: Region.US_EAST,
        environment: Environment.DESKTOP,
        date: initialDate,
    });

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerate(filters);
    };

    return (
        <div className="bg-dark-card p-6 rounded-lg shadow-xl sticky top-8">
            <h2 className="text-xl font-bold text-white mb-6 border-b border-gray-600 pb-3">Filter Options</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <FormRow label="Data Type">
                    <SelectInput name="dataType" value={filters.dataType} onChange={handleChange}>
                        {DATA_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </SelectInput>
                </FormRow>

                <FormRow label="Org or Demand Name">
                    <TextInput type="text" name="orgOrDemandName" value={filters.orgOrDemandName} onChange={handleChange} placeholder="e.g., 'Example Media Inc.'"/>
                </FormRow>

                <FormRow label="Domain">
                    <TextInput type="text" name="domain" value={filters.domain} onChange={handleChange} placeholder="e.g., 'chess.com'"/>
                </FormRow>

                <FormRow label="Integration Type">
                     <SelectInput name="integrationType" value={filters.integrationType} onChange={handleChange}>
                        {INTEGRATION_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </SelectInput>
                </FormRow>

                <FormRow label="Ad Type">
                     <SelectInput name="adType" value={filters.adType} onChange={handleChange}>
                        {AD_TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </SelectInput>
                </FormRow>
                
                <FormRow label="Region">
                     <SelectInput name="region" value={filters.region} onChange={handleChange}>
                        {REGION_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </SelectInput>
                </FormRow>

                <FormRow label="Environment">
                     <SelectInput name="environment" value={filters.environment} onChange={handleChange}>
                        {ENVIRONMENT_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </SelectInput>
                </FormRow>

                <FormRow label="Date">
                     <TextInput type="date" name="date" value={filters.date} onChange={handleChange} />
                </FormRow>
                
                <div className="pt-4">
                     <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center bg-brand-primary hover:bg-opacity-90 text-white font-bold py-3 px-4 rounded-md transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed">
                        {isLoading ? (
                           <>
                             <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                             </svg>
                             Generating...
                           </>
                        ) : "Generate Sample"}
                    </button>
                </div>
            </form>
        </div>
    );
};