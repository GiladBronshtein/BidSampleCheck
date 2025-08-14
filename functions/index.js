const functions = require('@google-cloud/functions-framework');
const { BigQuery } = require('@google-cloud/bigquery');
const cors = require('cors')({ origin: true });

const bigquery = new BigQuery();

// Helper to get query params from filters, ported from the original frontend logic.
const getQueryParameters = (filters) => {
    const dateParts = filters.date.split('-').map(Number);
    const date = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]));

    const year = date.getUTCFullYear();
    const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
    const day = date.getUTCDate().toString().padStart(2, '0');
    const tableDateSuffix = `${year}${month}${day}`;

    const regionMap = {
        'US East': 'us-east4',
        'US West': 'us-west4',
        'Europe': 'europe-west1',
        'APAC': 'asia-southeast1',
    };
    const bqRegion = regionMap[filters.region] || 'us-west4';

    const adTypeMap = { 'Banner': 'banner', 'Video': 'video', 'Native': 'native' };
    const bqAdType = adTypeMap[filters.adType];
    
    let tablePrefix = 'adsmanager';
    let action = "IN ('bid','nbd','err')";
    switch (filters.dataType) {
        case "Response": action = "IN ('bid')"; break;
        case "Unserved Opportunity": action = "IN ('nbd')"; break;
        case "Seller Response":
            tablePrefix = 'adsmanager_seller';
            action = "IN ('sresp')";
            break;
    }

    return { tableDateSuffix, bqRegion, bqAdType, tablePrefix, action, year, month, day };
};

functions.http('fetchBigQueryData', async (req, res) => {
    // Use CORS middleware to allow requests from the browser
    cors(req, res, async () => {
        if (req.method !== 'POST') {
            return res.status(405).send({ message: 'Method Not Allowed' });
        }
        
        const filters = req.body;
        if (!filters || !filters.date || !filters.region || !filters.adType) {
             return res.status(400).send({ message: 'Invalid filters provided.' });
        }

        try {
            const params = getQueryParameters(filters);
            const orgOrDemandIdentifier = filters.orgOrDemandName || 'cgrid'; 
            const domainIdentifier = filters.domain || 'chess.com';

            // --- Query 1: Get ID and Hour ---
            const query1 = `
                SELECT 
                    EXTRACT(Hour FROM timestamp) as Hour, 
                    CONCAT(halfpipe_hostname,'_',sid) as id
                FROM \`streamrail.5d1a6421ecad4c0001c39467.${params.tablePrefix}_${params.tableDateSuffix}\`
                WHERE is_session_recorded = true
                  AND action ${params.action}
                  AND bas = @orgOrDemandName
                  AND domain = @domain
                  AND adtype = @adType
                LIMIT 1;
            `;
            
            const options1 = {
                query: query1,
                params: {
                    orgOrDemandName: orgOrDemandIdentifier,
                    domain: domainIdentifier,
                    adType: params.bqAdType
                }
            };
            
            const [rows1] = await bigquery.query(options1);

            if (rows1.length === 0) {
                return res.status(404).send({ message: 'No matching session found for the initial criteria.' });
            }
            
            const firstResult = rows1[0];
            const hour = firstResult.Hour;
            const id = firstResult.id;

            // --- Query 2: Get Raw/Metadata ---
            const query2 = `
                SELECT raw, metadata
                FROM \`prog-production.${params.bqRegion}.requests\` 
                WHERE advertiser = @orgOrDemandName
                AND year = @year
                AND month = @month
                AND day = @day
                AND hour = @hour
                AND json_extract_scalar(raw, '$.id') LIKE @id
                LIMIT 1;
            `;

            const options2 = {
                query: query2,
                params: {
                    orgOrDemandName: orgOrDemandIdentifier,
                    year: params.year,
                    month: params.month,
                    day: params.day,
                    hour: hour,
                    id: `%${id}%`
                }
            };
            
            const [rows2] = await bigquery.query(options2);

            if (rows2.length === 0) {
                return res.status(404).send({ message: 'Found an initial session but could not retrieve the detailed request data.' });
            }
            
            const finalResult = rows2[0];
            // The `raw` field is often a stringified JSON. Parse it if it exists.
            let finalData = finalResult;
            if (finalResult.raw && typeof finalResult.raw === 'string') {
                try {
                    finalData = JSON.parse(finalResult.raw);
                } catch (e) {
                    // If it's not valid JSON, return the raw text
                    finalData = { raw_text: finalResult.raw };
                }
            }
            
            res.status(200).send(finalData);

        } catch (error) {
            console.error('BigQuery Error:', error);
            res.status(500).send({ message: 'An error occurred while querying the database.', details: error.message });
        }
    });
});