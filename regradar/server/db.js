import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'db.json');

// Memory cache of our database
let database = {
  users: [],
  connectors: [],
  updates: [],
  alerts: [],
  settings: []
};

// Load database from file
function loadDb() {
  try {
    if (fs.existsSync(dbPath)) {
      const fileContent = fs.readFileSync(dbPath, 'utf8');
      database = JSON.parse(fileContent);
    }
  } catch (e) {
    console.error("Error loading JSON database, using empty state:", e.message);
  }
}

// Save database to file
function saveDb() {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(database, null, 2), 'utf8');
  } catch (e) {
    console.error("Error saving JSON database:", e.message);
  }
}

// Helper wrapper to return Promises emulating SQLite behavior using JSON file DB
export const query = {
  async run(sql, params = []) {
    loadDb();
    const sqlLower = sql.toLowerCase().trim();

    if (sqlLower.startsWith('insert into users')) {
      const [id, email, password, name, role, initials] = params;
      database.users.push({ id, email, password, name, role, initials, created_at: new Date().toISOString() });
    } 
    else if (sqlLower.startsWith('insert into settings')) {
      const [user_id, industry_watchlist, notifications, demo_mode, bright_data_key] = params;
      const index = database.settings.findIndex(s => s.user_id === user_id);
      const settingObj = { user_id, industry_watchlist, notifications, demo_mode, bright_data_key };
      if (index > -1) {
        database.settings[index] = settingObj;
      } else {
        database.settings.push(settingObj);
      }
    }
    else if (sqlLower.startsWith('insert into connectors')) {
      const [id, user_id, url, name, jurisdiction, category, frequency, sensitivity, status, last_sync_mode] = params;
      // Params might be shorter or longer. Let's make sure it handles both.
      const syncMode = last_sync_mode || 'demo';
      database.connectors.push({ 
        id, 
        user_id, 
        url, 
        name, 
        jurisdiction: jurisdiction || null, 
        category: category || null, 
        frequency: frequency || 'Daily', 
        sensitivity: sensitivity || 'Standard', 
        status: status || 'Pending sync', 
        last_sync_at: null, 
        last_sync_mode: syncMode, 
        created_at: new Date().toISOString() 
      });
    }
    else if (sqlLower.startsWith('update connectors set last_sync_at = ?, status = ? where id = ?')) {
      const [last_sync_at, status, id] = params;
      const conn = database.connectors.find(c => c.id === id);
      if (conn) {
        conn.last_sync_at = last_sync_at;
        conn.status = status;
      }
    }
    else if (sqlLower.startsWith('update connectors set last_sync_at = ?, status = ?, last_sync_mode = ?')) {
      const [last_sync_at, status, last_sync_mode, id] = params;
      const conn = database.connectors.find(c => c.id === id);
      if (conn) {
        conn.last_sync_at = last_sync_at;
        conn.status = status;
        conn.last_sync_mode = last_sync_mode;
      }
    }
    else if (sqlLower.startsWith('insert into updates')) {
      const [id, severity, jurisdiction, category, source, source_url, title, published_at, risk, summary, content, checklist] = params;
      database.updates.push({ id, severity, jurisdiction, category, source, source_url, title, published_at, risk, summary, content, checklist, created_at: new Date().toISOString() });
    }
    else if (sqlLower.startsWith('insert into alerts')) {
      const [id, user_id, severity, title, source, status, update_id] = params;
      database.alerts.push({ id, user_id, severity, title, source, status, update_id, created_at: new Date().toISOString() });
    }
    else if (sqlLower.startsWith('update alerts set status')) {
      const [status, id] = params;
      const alert = database.alerts.find(a => a.id === id);
      if (alert) {
        alert.status = status;
      }
    }

    saveDb();
    return { id: params[0], changes: 1 };
  },

  async get(sql, params = []) {
    loadDb();
    const sqlLower = sql.toLowerCase().trim();

    if (sqlLower.includes('from users where email = ? and password = ?')) {
      const [email, password] = params;
      return database.users.find(u => u.email === email && u.password === password) || null;
    }
    if (sqlLower.includes('from users where email = ?')) {
      const [email] = params;
      return database.users.find(u => u.email === email) || null;
    }
    if (sqlLower.includes('from users where id = ?')) {
      const [id] = params;
      return database.users.find(u => u.id === id) || null;
    }
    if (sqlLower.includes('from settings where user_id = ?')) {
      const [user_id] = params;
      return database.settings.find(s => s.user_id === user_id) || null;
    }
    if (sqlLower.includes('from connectors where id = ?')) {
      const [id] = params;
      return database.connectors.find(c => c.id === id) || null;
    }
    if (sqlLower.includes('from connectors where url = ?')) {
      const [url] = params;
      return database.connectors.find(c => c.url === url) || null;
    }
    if (sqlLower.includes('from users limit 1')) {
      return database.users[0] || null;
    }
    return null;
  },

  async all(sql, params = []) {
    loadDb();
    const sqlLower = sql.toLowerCase().trim();

    if (sqlLower.includes('from connectors where user_id = ?')) {
      const [user_id] = params;
      return database.connectors.filter(c => c.user_id === user_id);
    }
    if (sqlLower.includes('from connectors')) {
      return database.connectors;
    }
    if (sqlLower.includes('from alerts where user_id = ?')) {
      const [user_id] = params;
      // Filter by severity if specified
      if (sqlLower.includes('severity = ?')) {
        const [userId, severity] = params;
        return database.alerts.filter(a => a.user_id === userId && a.severity === severity);
      }
      return database.alerts.filter(a => a.user_id === user_id);
    }
    if (sqlLower.includes('from alerts')) {
      if (sqlLower.includes('severity = ?')) {
        const [severity] = params;
        return database.alerts.filter(a => a.severity === severity);
      }
      return database.alerts;
    }
    if (sqlLower.includes('from updates')) {
      return database.updates;
    }
    return [];
  }
};

// Database schema and seeding
export async function initDb() {
  loadDb();

  // If the database is empty, seed it
  if (database.users.length === 0) {
    console.log('JSON Database is empty. Seeding default data...');
    const defaultUserId = 'user-jane-doe';

    // Seed User
    database.users.push({
      id: defaultUserId,
      email: 'jane@acme.com',
      password: 'password123',
      name: 'Jane Doe',
      role: 'Head of Compliance',
      initials: 'JD',
      created_at: new Date().toISOString()
    });

    // Seed settings
    database.settings.push({
      user_id: defaultUserId,
      industry_watchlist: JSON.stringify(["AI Regulation", "Privacy", "Financial Reporting"]),
      notifications: JSON.stringify({ critical: true, high: true, weekly: true, executive: false }),
      demo_mode: 1,
      bright_data_key: ''
    });

    // Seed connectors
    const seedConnectors = [
      { id: "c-seed-1", user_id: defaultUserId, name: "European AI Office", url: "https://digital-strategy.ec.europa.eu/en/policies/ai-office", jurisdiction: "EU", category: "AI Regulation", frequency: "Hourly", sensitivity: "High", status: "Active", lastSync: new Date(Date.now() - 12 * 60 * 1000).toISOString() },
      { id: "c-seed-2", user_id: defaultUserId, name: "U.S. SEC", url: "https://www.sec.gov/rules", jurisdiction: "US", category: "Financial Reporting", frequency: "Hourly", sensitivity: "Standard", status: "Active", lastSync: new Date(Date.now() - 8 * 60 * 1000).toISOString() },
      { id: "c-seed-3", user_id: defaultUserId, name: "UK FCA", url: "https://www.fca.org.uk/publications", jurisdiction: "UK", category: "Fintech", frequency: "Daily", sensitivity: "Standard", status: "Active", lastSync: new Date(Date.now() - 60 * 60 * 1000).toISOString() },
      { id: "c-seed-4", user_id: defaultUserId, name: "California CPPA", url: "https://cppa.ca.gov", jurisdiction: "US", category: "Privacy", frequency: "Daily", sensitivity: "High", status: "Pending sync", lastSync: null }
    ];

    for (const conn of seedConnectors) {
      database.connectors.push({
        id: conn.id,
        user_id: conn.user_id,
        url: conn.url,
        name: conn.name,
        jurisdiction: conn.jurisdiction,
        category: conn.category,
        frequency: conn.frequency,
        sensitivity: conn.sensitivity,
        status: conn.status,
        last_sync_at: conn.lastSync,
        last_sync_mode: 'demo',
        created_at: new Date().toISOString()
      });
    }

    // Seed updates
    const seedUpdates = [
      {
        id: "reg-001",
        severity: "Critical",
        jurisdiction: "EU",
        category: "AI Regulation",
        source: "European AI Office",
        sourceUrl: "https://digital-strategy.ec.europa.eu/en/policies/ai-office",
        title: "EU AI Act — General-Purpose AI Code of Practice Enters Force",
        publishedAt: "2026-05-26",
        risk: 92,
        summary: "GPAI providers must comply with transparency, copyright and documentation obligations within 90 days. Fines up to 3% of global turnover.",
        content: `The European AI Office has confirmed the General-Purpose AI Code of Practice now applies to all in-scope GPAI model providers operating in the EU.

Key obligations:
• Publish technical documentation covering training data sources, capabilities and known limitations.
• Implement a copyright policy enforcing EU TDM opt-outs.
• Provide downstream deployers with clear integration documentation.
• Notify the AI Office of systemic-risk models within 14 days of meeting compute thresholds.

Enforcement begins after a 90-day action window. Sanctions include fines up to 3% of worldwide annual turnover, or EUR 15M, whichever is higher.`,
        checklist: ["Inventory all GPAI models in production and integrations", "Publish training data summary aligned to AI Office template", "Implement TDM opt-out detection in data pipelines", "Notify AI Office for systemic-risk thresholds", "Brief board within 30 days"]
      },
      {
        id: "reg-002",
        severity: "High",
        jurisdiction: "US",
        category: "Financial Reporting",
        source: "U.S. Securities and Exchange Commission",
        sourceUrl: "https://www.sec.gov",
        title: "SEC Adopts Final Rule on Climate-Related Disclosures for Registrants",
        publishedAt: "2026-05-24",
        risk: 78,
        summary: "Registrants must disclose material climate risks, Scope 1/2 emissions where material, and governance processes in 10-K filings.",
        content: `The SEC adopted its long-awaited climate disclosure rule. Large accelerated filers must begin disclosures in FY2026 annual reports.

In scope: material climate risks, board oversight, transition plans, GHG Scope 1 and 2 where material, financial statement effects from severe weather.`,
        checklist: ["Map climate risks to materiality thresholds", "Stand up Scope 1/2 inventory with assurance-ready controls", "Update 10-K disclosure templates", "Align board reporting cadence"]
      },
      {
        id: "reg-003",
        severity: "High",
        jurisdiction: "UK",
        category: "Fintech",
        source: "UK Financial Conduct Authority",
        sourceUrl: "https://www.fca.org.uk",
        title: "UK FCA Consultation: Crypto Stablecoin Issuer Authorization Regime",
        publishedAt: "2026-05-22",
        risk: 74,
        summary: "The FCA proposes a full authorization regime for fiat-backed stablecoin issuers with reserve, redemption and safeguarding rules.",
        content: "Consultation CP26/8 outlines a Part 4A authorization for stablecoin issuers, with daily reserve attestation, T+1 redemption rights and statutory trust over reserves.",
        checklist: ["Assess in-scope tokens against issuer definition", "Model capital and reserve composition impact", "Draft consultation response by deadline"]
      },
      {
        id: "reg-004",
        severity: "Medium",
        jurisdiction: "US",
        category: "Healthcare",
        source: "HHS Office for Civil Rights",
        sourceUrl: "https://www.hhs.gov/ocr",
        title: "HHS OCR Updates HIPAA Security Rule — AI Diagnostic Tools",
        publishedAt: "2026-05-20",
        risk: 58,
        summary: "Covered entities must perform AI-specific risk analyses and document model provenance for clinical decision support tools.",
        content: "OCR clarifies that AI/ML diagnostic tools processing PHI require a documented risk analysis covering model provenance, training data, drift monitoring and human override.",
        checklist: ["Inventory AI diagnostic tools using PHI", "Update risk analysis template", "Add drift monitoring controls"]
      },
      {
        id: "reg-005",
        severity: "High",
        jurisdiction: "US",
        category: "Privacy",
        source: "California Privacy Protection Agency",
        sourceUrl: "https://cppa.ca.gov",
        title: "California CPPA Finalizes Automated Decisionmaking Technology Rules",
        publishedAt: "2026-05-19",
        risk: 76,
        summary: "Businesses using ADMT for significant decisions must provide pre-use notice, opt-out and access rights, with annual risk assessments.",
        content: "CPPA finalized ADMT rules. Pre-use notices, opt-out for non-essential uses, access to logic and outcomes, and annual risk assessments are required.",
        checklist: ["Inventory ADMT use cases", "Implement pre-use notice", "Stand up opt-out workflow", "Annual risk assessment program"]
      },
      {
        id: "reg-006",
        severity: "Medium",
        jurisdiction: "SG",
        category: "AI Regulation",
        source: "Monetary Authority of Singapore",
        sourceUrl: "https://www.mas.gov.sg",
        title: "Singapore MAS Issues Veritas 3.0 — Generative AI Risk Framework",
        publishedAt: "2026-05-17",
        risk: 55,
        summary: "MAS extends the Veritas framework with GenAI-specific FEAT assessments, hallucination controls and human-in-the-loop expectations.",
        content: "Veritas 3.0 adds GenAI-specific guidance: input/output guardrails, retrieval grounding, hallucination metrics and incident reporting.",
        checklist: ["Map GenAI use cases to FEAT", "Implement output guardrails", "Define HITL escalation paths"]
      },
      {
        id: "reg-007",
        severity: "Low",
        jurisdiction: "US",
        category: "Fintech",
        source: "FinCEN",
        sourceUrl: "https://www.fincen.gov",
        title: "FinCEN Beneficial Ownership Reporting — Reporting Threshold Change",
        publishedAt: "2026-05-15",
        risk: 32,
        summary: "FinCEN updates BOI reporting thresholds for large operating companies and clarifies exempt entity definitions.",
        content: "Updated thresholds: 25+ FTEs and USD 6M revenue. Exempt entity definitions clarified for pooled investment vehicles.",
        checklist: ["Re-screen entity inventory", "Update BOI filings", "Notify legal entity owners"]
      },
      {
        id: "reg-008",
        severity: "Medium",
        jurisdiction: "IN",
        category: "Privacy",
        source: "Ministry of Electronics and IT India",
        sourceUrl: "https://www.meity.gov.in",
        title: "India DPDP Act — Draft Rules for Significant Data Fiduciaries",
        publishedAt: "2026-05-13",
        risk: 60,
        summary: "Draft rules define SDF criteria, mandate Data Protection Officer appointment, and require annual data audit by independent auditor.",
        content: "Draft rules define SDF based on volume, sensitivity and risk. SDFs must appoint a DPO resident in India and complete annual independent audit.",
        checklist: ["Assess SDF classification", "Appoint DPO", "Plan independent audit"]
      }
    ];

    for (const update of seedUpdates) {
      database.updates.push({
        id: update.id,
        severity: update.severity,
        jurisdiction: update.jurisdiction,
        category: update.category,
        source: update.source,
        source_url: update.sourceUrl,
        title: update.title,
        published_at: update.publishedAt,
        risk: update.risk,
        summary: update.summary,
        content: update.content,
        checklist: JSON.stringify(update.checklist),
        created_at: new Date().toISOString()
      });
    }

    // Seed alerts
    const seedAlerts = [
      { id: "a-1", severity: "Critical", title: "EU AI Act GPAI Code of Practice now in force", source: "European AI Office", status: "Unread", updateId: "reg-001" },
      { id: "a-2", severity: "High", title: "SEC climate disclosure final rule published", source: "SEC", status: "Unread", updateId: "reg-002" },
      { id: "a-3", severity: "High", title: "FCA stablecoin authorization consultation opens", source: "UK FCA", status: "Unread", updateId: "reg-003" },
      { id: "a-4", severity: "Medium", title: "HHS OCR HIPAA AI clarification", source: "HHS OCR", status: "Read", updateId: "reg-004" },
      { id: "a-5", severity: "High", title: "CPPA ADMT rules finalized", source: "CPPA", status: "Read", updateId: "reg-005" }
    ];

    for (const alert of seedAlerts) {
      database.alerts.push({
        id: alert.id,
        user_id: defaultUserId,
        severity: alert.severity,
        title: alert.title,
        source: alert.source,
        status: alert.status,
        update_id: alert.updateId,
        created_at: new Date().toISOString()
      });
    }

    saveDb();
    console.log('JSON Database seeded successfully!');
  }
}
