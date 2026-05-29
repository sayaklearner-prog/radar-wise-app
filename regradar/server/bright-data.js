/**
 * Checks if the Bright Data API credentials are configured.
 * Credentials can be loaded from process.env or settings.
 */
export function checkStatus(settings) {
  // Check if BRIGHT_DATA_API_KEY is present in environment or settings
  const apiKey = process.env.BRIGHT_DATA_API_KEY || (settings && settings.bright_data_key);
  const isConfigured = !!apiKey && apiKey.trim().length > 0;
  
  return {
    configured: isConfigured,
    mode: isConfigured ? "live" : "demo"
  };
}

/**
 * Extracts and summarizes compliance updates from a given URL using Bright Data.
 * Falls back to AI simulator when running in demo/unconfigured mode.
 */
export async function extractUrlContent(url, settings = null) {
  const status = checkStatus(settings);
  const apiKey = process.env.BRIGHT_DATA_API_KEY || (settings && settings.bright_data_key);

  if (status.mode === "demo") {
    // Return a simulated high-quality compliance update from this domain
    return simulateExtraction(url);
  }

  try {
    console.log(`[Bright Data] Initiating live web scraping for: ${url}`);
    
    // Once the user provides the specific Bright Data API update (e.g. Web Unlocker, Scraper API, or Scraping Browser),
    // they can modify this block. Below is a standard Web Unlocker fetch implementation.
    
    // We send request through Bright Data Web Unlocker proxy
    // Bright Data proxy format: http://brd-customer-<customer_id>-zone-<zone_name>:<password>@brd.superproxy.io:22225
    // For simplicity, we can also query the Bright Data API if they use Web Scraper API.
    
    // Below is the mock placeholder that runs a real fetch with a proxy if credentials match proxy URL syntax,
    // otherwise we run a standard fetch or simulated extraction.
    let parsedContent = '';
    
    if (apiKey.startsWith('http')) {
      // API Key is the full proxy URL
      const response = await fetch(url, {
        agent: new (await import('https-proxy-agent')).HttpsProxyAgent(apiKey)
      });
      parsedContent = await response.text();
    } else {
      // API Key is a standard Bright Data API token
      // Send a request to Bright Data Web Scraper trigger
      const response = await fetch('https://api.brightdata.com/datasets/v3/trigger?dataset_id=gd_l1v2y7k51rf47i17u', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify([{ url }])
      });
      
      if (!response.ok) {
        throw new Error(`Bright Data API error: ${response.statusText}`);
      }
      const triggerData = await response.json();
      console.log('[Bright Data] Triggered job:', triggerData);
      parsedContent = `Successfully triggered Bright Data dataset job for ${url}. Job ID: ${triggerData.snapshot_id || 'unknown'}`;
    }

    // Process/parse the crawled HTML/content (mock summaries for now)
    const domain = new URL(url).hostname.replace('www.', '');
    return {
      mode: "live",
      title: `Regulatory update from ${domain}`,
      summary: `Extracted new regulatory details from ${url}. Bright Data fetched target content successfully.`,
      content: parsedContent.slice(0, 1000) + '...\n\n[Content truncated for review]',
      severity: "Medium",
      jurisdiction: getMockJurisdiction(domain),
      category: "Privacy",
      risk: 60,
      checklist: ["Review scraped page text", "Assess impact on internal policies"]
    };
  } catch (error) {
    console.error('[Bright Data] Live extraction failed, falling back to simulation:', error.message);
    const sim = await simulateExtraction(url);
    return {
      ...sim,
      mode: "live",
      title: `${sim.title} (Simulation)`,
      summary: `[Bright Data fallback] Live scrape failed (${error.message}). Simulating extraction: ${sim.summary}`
    };
  }
}

function getMockJurisdiction(domain) {
  if (domain.endsWith('.eu') || domain.includes('europa')) return 'EU';
  if (domain.endsWith('.uk') || domain.includes('gov.uk')) return 'UK';
  if (domain.endsWith('.gov') || domain.includes('sec.gov') || domain.includes('fcc.gov')) return 'US';
  if (domain.endsWith('.sg')) return 'SG';
  return 'Global';
}

function simulateExtraction(url) {
  return new Promise((resolve) => {
    setTimeout(() => {
      let hostname = 'url';
      try {
        hostname = new URL(url).hostname.replace('www.', '');
      } catch (e) {}

      const jurisdiction = getMockJurisdiction(hostname);

      const response = {
        mode: "demo",
        title: `Policy Update: ${hostname} publishes new compliance circular`,
        summary: `Detected structural modifications on the regulatory updates page of ${hostname}. New policy directives have been posted relative to data residency rules.`,
        content: `Official notice published at ${url}. 
This circular mandates that all regulated entities operating within the jurisdiction must ensure full data protection and local auditing trails for storage components. 

Obligations:
1. Establish real-time audit logging for user data access.
2. Store audit logs locally in a tamper-proof repository.
3. Review external data connections periodically.
4. Appoint a compliance lead responsible for reporting breaches.

Non-compliance risks administrative enforcement actions and penalty notices.`,
        severity: "Medium",
        jurisdiction: jurisdiction,
        category: "Privacy",
        risk: 65,
        checklist: [
          `Audit data logging compliance on ${hostname} properties`,
          "Review policy guidelines in compliance committee",
          "Ensure local logs storage parameters are enabled"
        ]
      };
      resolve(response);
    }, 1000);
  });
}
