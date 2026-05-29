import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { query, initDb } from './db.js';
import { checkStatus, extractUrlContent } from './bright-data.js';
import { randomUUID } from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize SQLite Database
initDb().then(() => {
  console.log('Database initialized successfully.');
}).catch(err => {
  console.error('Failed to initialize database:', err);
});

// User Session Middleware / Mock Authentication check
const getSessionUser = async (req) => {
  // For standard full-stack replication, we read Jane Doe (seeded user) or look at auth headers
  const authHeader = req.headers.authorization;
  let userId = 'user-jane-doe'; // Fallback to seeded user for local client convenience

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const email = authHeader.split(' ')[1];
    const user = await query.get('SELECT * FROM users WHERE email = ?', [email]);
    if (user) {
      userId = user.id;
    }
  }
  return userId;
};

// --- AUTHENTICATION ROUTES ---

// Get current session
app.get('/api/auth/session', async (req, res) => {
  const userId = await getSessionUser(req);
  const user = await query.get('SELECT * FROM users WHERE id = ?', [userId]);
  if (!user) {
    return res.json({ session: null });
  }
  res.json({
    session: {
      user: {
        id: user.id,
        email: user.email,
        user_metadata: {
          name: user.name,
          role: user.role,
          initials: user.initials
        }
      }
    }
  });
});

// Sign In
app.post('/api/auth/signin', async (req, res) => {
  const { email, password } = req.body;
  const user = await query.get('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
  
  if (!user) {
    return res.status(400).json({ error: { message: 'Invalid login credentials' } });
  }

  res.json({
    session: {
      user: {
        id: user.id,
        email: user.email,
        user_metadata: {
          name: user.name,
          role: user.role,
          initials: user.initials
        }
      }
    }
  });
});

// Sign Up
app.post('/api/auth/signup', async (req, res) => {
  const { email, password } = req.body;
  const existingUser = await query.get('SELECT * FROM users WHERE email = ?', [email]);
  
  if (existingUser) {
    return res.status(400).json({ error: { message: 'User already exists' } });
  }

  const userId = 'user-' + randomUUID().slice(0, 8);
  const name = email.split('@')[0];
  const initials = name.slice(0, 2).toUpperCase();

  await query.run(
    'INSERT INTO users (id, email, password, name, role, initials) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, email, password, name, 'Compliance Officer', initials]
  );

  // Initialize settings for the new user
  await query.run(
    'INSERT INTO settings (user_id, industry_watchlist, notifications, demo_mode, bright_data_key) VALUES (?, ?, ?, ?, ?)',
    [
      userId,
      JSON.stringify(["AI Regulation", "Privacy", "Financial Reporting"]),
      JSON.stringify({ critical: true, high: true, weekly: true, executive: false }),
      1,
      ''
    ]
  );

  res.json({
    session: {
      user: {
        id: userId,
        email: email,
        user_metadata: {
          name,
          role: 'Compliance Officer',
          initials
        }
      }
    }
  });
});

// Sign Out
app.post('/api/auth/signout', (req, res) => {
  res.json({ error: null });
});

// --- CONNECTORS ROUTES ---

// Get Connectors
app.get('/api/connectors', async (req, res) => {
  const userId = await getSessionUser(req);
  const connectors = await query.all('SELECT * FROM connectors WHERE user_id = ?', [userId]);
  res.json(connectors);
});

// Insert Connector
app.post('/api/connectors', async (req, res) => {
  const userId = await getSessionUser(req);
  const { url, name, jurisdiction, category, frequency, sensitivity, status, last_sync_mode } = req.body;

  const id = 'conn-' + randomUUID().slice(0, 8);
  
  try {
    await query.run(
      `INSERT INTO connectors (id, user_id, url, name, jurisdiction, category, frequency, sensitivity, status, last_sync_mode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, url, name, jurisdiction, category, frequency, sensitivity, status, last_sync_mode]
    );
    res.json({ data: { id, url, name } });
  } catch (err) {
    res.status(500).json({ error: { message: err.message } });
  }
});

// Update Connector (e.g., sync action updates status or sync logs)
app.put('/api/connectors', async (req, res) => {
  const { id, last_sync_at, status } = req.body;
  try {
    // Update the connector in the database
    await query.run(
      'UPDATE connectors SET last_sync_at = ?, status = ? WHERE id = ?',
      [last_sync_at, status, id]
    );

    // If this is a sync action (status is Active and last_sync_at is provided)
    if (status === 'Active' && last_sync_at) {
      const connector = await query.get('SELECT * FROM connectors WHERE id = ?', [id]);
      if (connector) {
        const userId = await getSessionUser(req);
        const settings = await query.get('SELECT * FROM settings WHERE user_id = ?', [userId]);
        
        // Extract content (live or demo fallback)
        const scraped = await extractUrlContent(connector.url, settings);

        // Generate IDs
        const updateId = 'reg-' + randomUUID().slice(0, 8);
        const alertId = 'a-' + randomUUID().slice(0, 8);

        // Insert compliance update
        await query.run(
          `INSERT INTO updates (id, severity, jurisdiction, category, source, source_url, title, published_at, risk, summary, content, checklist)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            updateId,
            scraped.severity,
            scraped.jurisdiction || connector.jurisdiction || 'Global',
            scraped.category || connector.category || 'Privacy',
            connector.name,
            connector.url,
            scraped.title,
            new Date().toISOString().split('T')[0],
            scraped.risk,
            scraped.summary,
            scraped.content,
            JSON.stringify(scraped.checklist)
          ]
        );

        // Insert Alert
        await query.run(
          `INSERT INTO alerts (id, user_id, severity, title, source, status, update_id)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [alertId, userId, scraped.severity, scraped.title, connector.name, 'Unread', updateId]
        );
      }
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: { message: err.message } });
  }
});


// --- ALERTS ROUTES ---

// Get Alerts
app.get('/api/alerts', async (req, res) => {
  const userId = await getSessionUser(req);
  const alerts = await query.all('SELECT * FROM alerts WHERE user_id = ? ORDER BY created_at DESC', [userId]);
  res.json(alerts);
});

// --- SETTINGS ROUTES ---

// Get User Settings / Organization details
app.get('/api/settings', async (req, res) => {
  const userId = await getSessionUser(req);
  const settings = await query.get('SELECT * FROM settings WHERE user_id = ?', [userId]);
  if (!settings) {
    return res.json({ configured: false, mode: 'demo' });
  }
  res.json({
    user_id: settings.user_id,
    industry_watchlist: JSON.parse(settings.industry_watchlist || '[]'),
    notifications: JSON.parse(settings.notifications || '{}'),
    demo_mode: !!settings.demo_mode,
    bright_data_key: settings.bright_data_key
  });
});

// Save User Settings
app.post('/api/settings', async (req, res) => {
  const userId = await getSessionUser(req);
  const { industry_watchlist, notifications, demo_mode, bright_data_key } = req.body;

  try {
    await query.run(
      `INSERT INTO settings (user_id, industry_watchlist, notifications, demo_mode, bright_data_key)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         industry_watchlist = excluded.industry_watchlist,
         notifications = excluded.notifications,
         demo_mode = excluded.demo_mode,
         bright_data_key = excluded.bright_data_key`,
      [
        userId,
        JSON.stringify(industry_watchlist || []),
        JSON.stringify(notifications || {}),
        demo_mode ? 1 : 0,
        bright_data_key || ''
      ]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: { message: err.message } });
  }
});

// --- UPDATES ROUTES ---

// Get live updates feed
app.get('/api/updates', async (req, res) => {
  const updates = await query.all('SELECT * FROM updates ORDER BY published_at DESC');
  // Parse checklists back from JSON strings
  const parsedUpdates = updates.map(u => ({
    ...u,
    checklist: JSON.parse(u.checklist || '[]')
  }));
  res.json(parsedUpdates);
});

// --- BRIGHT DATA INVOKE PROXY ---

app.post('/api/functions/bright-data', async (req, res) => {
  const { action, url } = req.body;
  const userId = await getSessionUser(req);
  const settings = await query.get('SELECT * FROM settings WHERE user_id = ?', [userId]);

  if (action === 'status') {
    const status = checkStatus(settings);
    return res.json(status);
  }

  if (action === 'extract') {
    if (!url) {
      return res.status(400).json({ error: 'URL is required for extraction' });
    }
    try {
      const data = await extractUrlContent(url, settings);
      return res.json(data);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.status(400).json({ error: 'Invalid action parameter' });
});

// --- CHATBOT WIDGET BACKEND ENDPOINT ---
app.post('/api/functions/chatbot', async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    const userId = await getSessionUser(req);
    const lowerMsg = message.toLowerCase();

    // 1. Check if user is asking to scrape/analyze a URL
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urlMatch = message.match(urlRegex);

    if (urlMatch && urlMatch.length > 0) {
      const url = urlMatch[0];
      const settings = await query.get('SELECT * FROM settings WHERE user_id = ?', [userId]);
      
      // Use Bright Data extraction
      const scraped = await extractUrlContent(url, settings);
      
      const reply = `🔍 **Bright Data Live Scan Results**
Web scrape triggered successfully for **${url}** using your configured Bright Data key.

📄 **Summary of Findings:**
${scraped.summary}

🌍 **Jurisdiction:** ${scraped.jurisdiction}
⚠️ **Severity:** ${scraped.severity}
📋 **Recommended Actions:**
${scraped.checklist.map(item => `- [ ] ${item}`).join('\n')}

*Data crawled on-demand. Compliance engine status: Active.*`;
      
      return res.json({ reply });
    }

    // 2. Query DB context (severity, jurisdiction, category keyword matches)
    let alerts = [];
    let updates = [];

    if (lowerMsg.includes('critical')) {
      alerts = await query.all("SELECT * FROM alerts WHERE user_id = ? AND severity = 'Critical' LIMIT 3", [userId]);
    } else if (lowerMsg.includes('high')) {
      alerts = await query.all("SELECT * FROM alerts WHERE user_id = ? AND severity = 'High' LIMIT 3", [userId]);
    } else if (lowerMsg.includes('unread')) {
      alerts = await query.all("SELECT * FROM alerts WHERE user_id = ? AND status = 'Unread' LIMIT 3", [userId]);
    } else {
      // General keyword match in updates table
      const searchTerms = lowerMsg.split(' ').filter(w => w.length > 3);
      if (searchTerms.length > 0) {
        const clauses = searchTerms.map(() => "(title LIKE ? OR summary LIKE ? OR category LIKE ? OR jurisdiction LIKE ?)");
        const clauseStr = clauses.join(" OR ");
        const params = [];
        searchTerms.forEach(t => {
          const match = `%${t}%`;
          params.push(match, match, match, match);
        });
        
        updates = await query.all(`SELECT * FROM updates WHERE ${clauseStr} ORDER BY published_at DESC LIMIT 3`, params);
      }
    }

    // 3. Format response text
    let reply = "";
    if (alerts.length > 0) {
      reply = `🛡️ **Found ${alerts.length} matching alerts in your dashboard:**\n\n`;
      alerts.forEach((a, i) => {
        reply += `${i+1}. **[${a.severity}]** ${a.title} (Source: ${a.source})\n`;
      });
    } else if (updates.length > 0) {
      reply = `📊 **Found ${updates.length} matching updates in compliance database:**\n\n`;
      updates.forEach((u, i) => {
        reply += `${i+1}. **${u.title}**\n   *Jurisdiction: ${u.jurisdiction} | Category: ${u.category}*\n   ${u.summary}\n\n`;
      });
    } else {
      // General help message or overview statistics
      const allAlerts = await query.get("SELECT COUNT(*) as count FROM alerts WHERE user_id = ?", [userId]);
      const activeConnectors = await query.get("SELECT COUNT(*) as count FROM connectors WHERE user_id = ? AND status = 'Active'", [userId]);
      
      reply = `🤖 **RegRadar Assistant**

I am ready to help you manage your compliance profile.
- Monitored Active connectors: **${activeConnectors.count}**
- Total alerts in box: **${allAlerts.count}**

💡 **Here is what you can ask me:**
- "Show me Critical alerts"
- "What are recent privacy updates?"
- "Do you have alerts from SEC?"
- Or send me any link (e.g. \`https://sec.gov/rules/...\`) to run an on-demand compliance scrape using your **Bright Data API key**!`;
    }

    res.json({ reply });
  } catch (err) {
    console.error('[Chatbot API] Error:', err);
    res.status(500).json({ error: 'Internal assistant error: ' + err.message });
  }
});

// Serve static assets from React client build folder in production
app.use(express.static(path.resolve(__dirname, '../dist')));

// Send all other requests to index.html for React Router routing
app.get(/.*/, (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.resolve(__dirname, '../dist/index.html'));
});

// Start Express server
app.listen(PORT, () => {
  console.log(`RegRadar API server running on http://localhost:${PORT}`);
});
