import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { query, initDb } from "./db.js";
import { extractUrlContent } from "./bright-data.js";
import { randomUUID } from "crypto";

const server = new Server(
  {
    name: "regradar-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define tool list
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "regradar_list_connectors",
        description: "List all active website connectors that RegRadar is currently monitoring.",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
      {
        name: "regradar_add_connector",
        description: "Add a new URL (regulator, policy, legal page) to be monitored by RegRadar.",
        inputSchema: {
          type: "object",
          properties: {
            url: { type: "string", description: "The complete URL of the website to monitor (e.g., https://sec.gov/rules)" },
            name: { type: "string", description: "Friendly name of the connector (e.g., SEC Rules)" },
            jurisdiction: { type: "string", description: "The jurisdiction (e.g., US, EU, UK, SG)" },
            category: { type: "string", description: "Compliance category (e.g., AI Regulation, Privacy, Fintech, Financial Reporting, Healthcare)" },
            frequency: { type: "string", enum: ["Hourly", "Daily", "Weekly"], default: "Daily" },
            sensitivity: { type: "string", enum: ["Low", "Standard", "High"], default: "Standard" }
          },
          required: ["url"],
        },
      },
      {
        name: "regradar_get_alerts",
        description: "Get recent regulatory alerts, risk assessments, and compliance briefs.",
        inputSchema: {
          type: "object",
          properties: {
            limit: { type: "number", description: "Limit number of alerts returned", default: 10 },
            severity: { type: "string", enum: ["All", "Critical", "High", "Medium", "Low"], default: "All" }
          },
        },
      },
      {
        name: "regradar_trigger_sync",
        description: "Trigger a live crawl and regulatory analysis of a registered connector by its URL or ID.",
        inputSchema: {
          type: "object",
          properties: {
            connectorId: { type: "string", description: "The unique ID of the connector to sync" },
            url: { type: "string", description: "Alternatively, the direct URL to trigger scrape for" }
          },
        },
      }
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    // Ensure DB is initialized
    await initDb();

    switch (name) {
      case "regradar_list_connectors": {
        const connectors = await query.all("SELECT * FROM connectors");
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(connectors, null, 2),
            },
          ],
        };
      }

      case "regradar_add_connector": {
        const { url, name: customName, jurisdiction, category, frequency, sensitivity } = args;
        const id = "conn-" + randomUUID().slice(0, 8);
        const nameVal = customName || new URL(url).hostname.replace("www.", "");
        
        await query.run(
          `INSERT INTO connectors (id, user_id, url, name, jurisdiction, category, frequency, sensitivity, status, last_sync_at, last_sync_mode) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, "user-jane-doe", url, nameVal, jurisdiction || "Global", category || "Privacy", frequency || "Daily", sensitivity || "Standard", "Pending sync", null, "demo"]
        );

        return {
          content: [
            {
              type: "text",
              text: `Connector successfully added!\nID: ${id}\nName: ${nameVal}\nURL: ${url}`,
            },
          ],
        };
      }

      case "regradar_get_alerts": {
        const limit = args.limit || 10;
        const severity = args.severity || "All";

        let sql = "SELECT * FROM alerts";
        let params = [];
        if (severity !== "All") {
          sql += " WHERE severity = ?";
          params.push(severity);
        }
        sql += " ORDER BY created_at DESC LIMIT ?";
        params.push(limit);

        const alerts = await query.all(sql, params);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(alerts, null, 2),
            },
          ],
        };
      }

      case "regradar_trigger_sync": {
        const { connectorId, url } = args;
        let connector;

        if (connectorId) {
          connector = await query.get("SELECT * FROM connectors WHERE id = ?", [connectorId]);
        } else if (url) {
          connector = await query.get("SELECT * FROM connectors WHERE url = ?", [url]);
        }

        if (!connector && !url) {
          throw new Error("Either connectorId or URL must be provided.");
        }

        const targetUrl = connector ? connector.url : url;
        const connName = connector ? connector.name : new URL(targetUrl).hostname.replace("www.", "");
        const connId = connector ? connector.id : "conn-temp-" + randomUUID().slice(0, 8);

        // Fetch settings to check key status
        const settings = await query.get("SELECT * FROM settings WHERE user_id = ?", ["user-jane-doe"]);
        
        // Scraping content via Bright Data logic
        const scraped = await extractUrlContent(targetUrl, settings);

        // Generate ID for new update and alert
        const updateId = "reg-" + randomUUID().slice(0, 8);
        const alertId = "a-" + randomUUID().slice(0, 8);

        // Insert compliance update
        await query.run(
          `INSERT INTO updates (id, severity, jurisdiction, category, source, source_url, title, published_at, risk, summary, content, checklist)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            updateId, 
            scraped.severity, 
            scraped.jurisdiction || "Global", 
            scraped.category || "Privacy", 
            connName, 
            targetUrl, 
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
          [alertId, "user-jane-doe", scraped.severity, scraped.title, connName, "Unread", updateId]
        );

        // Update connector status
        if (connector) {
          await query.run(
            "UPDATE connectors SET last_sync_at = ?, status = ?, last_sync_mode = ? WHERE id = ?",
            [new Date().toISOString(), "Active", scraped.mode, connector.id]
          );
        }

        return {
          content: [
            {
              type: "text",
              text: `Sync Succeeded!\nMode: ${scraped.mode}\nScraped update: ${scraped.title}\nSeverity: ${scraped.severity}\nChecklist items generated: ${scraped.checklist.length}`,
            },
          ],
        };
      }

      default:
        throw new Error(`Tool not found: ${name}`);
    }
  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Error executing tool ${name}: ${error.message}`,
        },
      ],
    };
  }
});

// Run Stdio transport
async function run() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("RegRadar MCP Server running on stdio transport");
}

run().catch((error) => {
  console.error("Fatal error running MCP Server:", error);
});
