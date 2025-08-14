
import { GoogleGenAI, Type } from "@google/genai";
import { type FilterState, type GeminiResponse, Region, AdType, DataType } from '../types';

// Helper function to map UI filters to database/query values
const getQueryParameters = (filters: FilterState) => {
    // Dates in JS are tricky. Parsing as YYYY-MM-DD and assuming UTC.
    const dateParts = filters.date.split('-').map(Number);
    const date = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]));

    const year = date.getUTCFullYear();
    const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
    const day = date.getUTCDate().toString().padStart(2, '0');
    const tableDateSuffix = `${year}${month}${day}`;

    const regionMap: Record<Region, string> = {
        [Region.US_EAST]: 'us-east4',
        [Region.US_WEST]: 'us-west4',
        [Region.EUROPE]: 'europe-west1',
        [Region.APAC]: 'asia-southeast1',
    };
    const bqRegion = regionMap[filters.region] || 'us-west4';

    const adTypeMap: Record<AdType, string> = {
        [AdType.BANNER]: 'banner',
        [AdType.VIDEO]: 'video',
        [AdType.NATIVE]: 'native',
    };
    const bqAdType = adTypeMap[filters.adType];
    
    let tablePrefix = 'adsmanager';
    let action = "IN ('bid','nbd','err')";
    switch (filters.dataType) {
        case DataType.RESPONSE:
            action = "IN ('bid')";
            break;
        case DataType.UNSERVED:
            action = "IN ('nbd')";
            break;
        case DataType.SELLER_RESPONSE:
            tablePrefix = 'adsmanager_seller'; // hypothetical table
            action = "IN ('sresp')"; // hypothetical action
            break;
        // Default is Request, using the initial values
    }

    return {
        tableDateSuffix,
        bqRegion,
        bqAdType,
        tablePrefix,
        action,
        year,
        month: month,
        day: day
    };
};

export const generateSampleJson = async (filters: FilterState): Promise<GeminiResponse> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

    const params = getQueryParameters(filters);
    // Use placeholders if names are empty to ensure the query is valid.
    const orgOrDemandIdentifier = filters.orgOrDemandName || 'cgrid'; 
    const domainIdentifier = filters.domain || 'example.com';

    // Construct the first query to find a sample ID
    const query1 = `
SELECT 
  EXTRACT(Hour FROM timestamp) as Hour, 
  CONCAT(halfpipe_hostname,'_',sid) as id, 
  REGEXP_EXTRACT(halfpipe_hostname, r'^([^-]+-[^-]+)') as region_name
FROM \`streamrail.5d1a6421ecad4c0001c39467.${params.tablePrefix}_${params.tableDateSuffix}\`
WHERE is_session_recorded = true
  AND action ${params.action}
  AND bas = '${orgOrDemandIdentifier}'     
  AND domain = '${domainIdentifier}'
  AND adtype = '${params.bqAdType}'
LIMIT 1;
`;

    // Construct the second query to get the raw data
    const query2 = `
select raw, metadata
FROM \`prog-production.${params.bqRegion}.requests\` 
WHERE advertiser = '${orgOrDemandIdentifier}'
AND year = ${params.year}
AND month = ${params.month}
AND day = ${params.day}
AND hour = {HOUR_FROM_QUERY_1}
AND json_extract_scalar(raw, '$.id') like '%{ID_FROM_QUERY_1}%'
LIMIT 1;
`;

    const prompt = `
You are a BigQuery data simulation expert for a global ad-tech company. Your task is to act as if you are executing two SQL queries and returning the result.

**User's Filter Criteria:**
- Data Type: "${filters.dataType}"
- Organization or Demand Name: "${filters.orgOrDemandName}"
- Domain: "${filters.domain}"
- Integration Type: "${filters.integrationType}"
- Ad Type: "${filters.adType}"
- Region: "${filters.region}"
- Environment: "${filters.environment}"
- Date: "${filters.date}"

**Query 1 (Finding a sample ID):**
\`\`\`sql
${query1}
\`\`\`
Imagine Query 1 returns a single row. For example: { Hour: 3, id: 'us-west4-prod-rtb-12345_abcde', region_name: '${params.bqRegion}' }. You must use the hour from this imaginary result in the next query.

**Query 2 (Fetching the raw JSON data):**
\`\`\`sql
${query2}
\`\`\`
This query uses the 'Hour' and 'id' from the result of Query 1.

**Your Task:**
1.  Based on all the provided criteria and the logic of the SQL queries, generate a single, complex, and realistic JSON object that represents the \`raw\` or \`metadata\` data that Query 2 would fetch. This JSON object is your primary output.
2.  Based on the 'Data Type' ("${filters.dataType}"), determine if this data is primarily relevant to a 'Supply' partner (e.g., a publisher) or a 'Demand' partner (e.g., an advertiser/DSP).
3.  Return a single, well-formed JSON object containing two keys:
    - \`audience\`: Either "Supply" or "Demand".
    - \`jsonData\`: A **stringified** version of the realistic JSON object you generated in step 1. Ensure this string is valid JSON.
`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        audience: {
                            type: Type.STRING,
                            description: "The intended audience for this data, either 'Supply' or 'Demand'.",
                            enum: ["Supply", "Demand"]
                        },
                        jsonData: {
                            type: Type.STRING,
                            description: "A stringified JSON object representing the simulated 'raw' or 'metadata' payload based on the user's criteria. This must be a valid JSON string."
                        }
                    },
                    required: ["audience", "jsonData"]
                },
            },
        });
        
        const jsonText = response.text.trim();
        const parsedResponse = JSON.parse(jsonText);
        
        // The 'jsonData' field is itself a string that needs to be parsed into an object.
        const finalData: GeminiResponse = {
            ...parsedResponse,
            jsonData: JSON.parse(parsedResponse.jsonData),
        };
        
        return finalData;

    } catch (error) {
        console.error("Error calling Gemini API or parsing response:", error);

        if (error instanceof SyntaxError) {
             throw new Error("The AI model returned a malformed JSON response. Please try again.");
        }

        let detailedMessage = "Failed to get a valid response from the AI model.";
        if (error instanceof Error && 'message' in error) {
            if (error.message.includes("400")) {
                 detailedMessage += " This might be due to a malformed request or invalid prompt.";
            } else if (error.message.includes("500")) {
                 detailedMessage += " The AI service might be temporarily unavailable.";
            } else {
                 detailedMessage = `An unexpected error occurred: ${error.message}`;
            }
        }
        throw new Error(detailedMessage);
    }
};