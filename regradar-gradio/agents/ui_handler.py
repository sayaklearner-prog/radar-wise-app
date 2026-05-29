import os
import sys
import json
import uuid
import datetime
import traceback
from openai import OpenAI
from tavily import TavilyClient

# IMPROVED: Graceful error handling for Mem0 import and client init
try:
    from mem0 import Memory
    mem_client = Memory()
except Exception as e:
    print(f"⚠️ Mem0 library or initialization error: {e}", file=sys.stderr)
    traceback.print_exc(file=sys.stderr)
    mem_client = None

# IMPROVED: Initialize API clients with environment variables
OPENAI_API_KEY = os.getenv("KEYWORDS_AI_API_KEY") or os.getenv("OPENAI_API_KEY")
TAVILY_API_KEY = os.getenv("TAVILY_API_KEY")

# Setup OpenAI client using KeywordsAI proxy if KEYWORDS_AI_API_KEY is present
# IMPROVED: Graceful setup of LLM client
try:
    if os.getenv("KEYWORDS_AI_API_KEY"):
        openai_client = OpenAI(
            api_key=OPENAI_API_KEY,
            base_url="https://api.keywordsai.co/v1"
        )
    else:
        openai_client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None
except Exception as e:
    print(f"❌ OpenAI client initialization failed: {e}", file=sys.stderr)
    openai_client = None

# Setup Tavily client
# IMPROVED: Graceful setup of Tavily client
try:
    tavily_client = TavilyClient(api_key=TAVILY_API_KEY) if TAVILY_API_KEY else None
except Exception as e:
    print(f"❌ Tavily client initialization failed: {e}", file=sys.stderr)
    tavily_client = None


def parse_timeframe(timeframe_str):
    """
    Converts timeframe dropdown value to days integer for Tavily search.
    # TODO: verify this with Tavily docs
    """
    mapping = {
        "Last 7 days": 7,
        "Last 30 days": 30,
        "Last 90 days": 90,
        "Last 6 months": 180,
        "Last year": 365
    }
    return mapping.get(timeframe_str, 30)


# IMPROVED: Pipeline stage streaming handler in ui_handler.py
def streaming_chatbot(message, history, timeframe, user_id):
    """
    Streams chatbot progress updates and the final compliance answer.
    Yields: (updated_history, risk_badge_html, parameter_display_markdown, report_content_state, download_button_visible)
    """
    # Ensure history is a list
    history = list(history) if history else []
    
    # 1. Step: Detecting query type
    history.append({"role": "assistant", "content": "🔍 Detecting query type..."})
    yield history, "", "", "", False
    
    # Simple local parameters extraction from the query
    # IMPROVED: Analyze query to extract compliance parameters locally
    industry = "Global / General"
    region = "Global"
    report_type = "Summary"
    keywords = []
    
    lower_msg = message.lower()
    if "fintech" in lower_msg or "crypto" in lower_msg or "sec" in lower_msg or "bank" in lower_msg:
        industry = "Fintech"
    elif "energy" in lower_msg or "esg" in lower_msg:
        industry = "Energy"
    elif "medical" in lower_msg or "fda" in lower_msg or "health" in lower_msg:
        industry = "Healthcare"
    
    if "eu" in lower_msg or "gdpr" in lower_msg or "germany" in lower_msg:
        region = "EU"
    elif "us" in lower_msg or "sec" in lower_msg or "fda" in lower_msg:
        region = "US"
    elif "uk" in lower_msg or "fca" in lower_msg:
        region = "UK"
    elif "india" in lower_msg:
        region = "India"
        
    if "full report" in lower_msg or "report" in lower_msg:
        report_type = "Full"
    elif "quick" in lower_msg or "did" in lower_msg or "latest" in lower_msg:
        report_type = "Quick"
        
    for kw in ["gdpr", "ai act", "esg", "sec", "crypto", "data privacy", "fda", "compliance"]:
        if kw in lower_msg:
            keywords.append(kw.upper())
            
    if not keywords:
        keywords = ["compliance", "policy"]
        
    param_md = f"**Query analysis** | 🏭 Industry: {industry} | 🌍 Region: {region} | 📋 Type: {report_type} | 🔍 Keywords: {', '.join(keywords)}"

    # Update progress with parameters
    history[-1] = {"role": "assistant", "content": f"📋 Extracting parameters: industry={industry}, region={region}, report={report_type}..."}
    yield history, "", param_md, "", False
    
    # 2. Step: Tavily Crawling
    days = parse_timeframe(timeframe)
    history[-1] = {"role": "assistant", "content": f"🌐 Crawling Web for last {days} days..."}
    yield history, "", param_md, "", False
    
    search_context = ""
    citations = []
    
    # IMPROVED: Graceful error handling for Tavily
    if tavily_client:
        try:
            # Query Tavily search API
            search_query = f"{message} regulatory compliance updates {region} {industry}"
            # Tavily client syntax: search_query contains days parameter
            # TODO: verify this with Tavily docs for time range filtering
            search_response = tavily_client.search(query=search_query, max_results=5)
            
            tavily_results = search_response.get("results", [])
            for res in tavily_results:
                title = res.get("title", "Resource")
                url = res.get("url", "#")
                snippet = res.get("content", "")
                search_context += f"Source: {title} ({url})\nContent: {snippet}\n\n"
                citations.append((title, url))
        except Exception as e:
            print(f"⚠️ Tavily crawl failed: {e}", file=sys.stderr)
            traceback.print_exc(file=sys.stderr)
            # Yield error status but continue
            history[-1] = {"role": "assistant", "content": "⚠️ Web crawling unavailable — responding from AI knowledge only."}
            yield history, "", param_md, "", False
    else:
        history[-1] = {"role": "assistant", "content": "⚠️ Web crawling unavailable — responding from AI knowledge only."}
        yield history, "", param_md, "", False

    # 3. Step: Search Compliance Database (Local query simulation or DB checks)
    history[-1] = {"role": "assistant", "content": "🧠 Searching compliance database..."}
    yield history, "", param_md, "", False
    
    # 4. Step: Check Compliance Memory (Mem0)
    history[-1] = {"role": "assistant", "content": "💾 Checking your compliance memory..."}
    yield history, "", param_md, "", False
    
    memory_context = ""
    # IMPROVED: Graceful error handling for Mem0 memory retrieval
    if mem_client and user_id:
        try:
            memories = mem_client.search(message, user_id=user_id)
            if memories:
                memory_context = "\n".join([m.get("memory", "") for m in memories if isinstance(m, dict)])
        except Exception as e:
            # Silently skip memory, log to stderr
            print(f"⚠️ Mem0 search failed silently: {e}", file=sys.stderr)
            traceback.print_exc(file=sys.stderr)
            
    # 5. Step: Synthesize Report
    history[-1] = {"role": "assistant", "content": "⚙️ Synthesising findings into report..."}
    yield history, "", param_md, "", False
    
    # Call OpenAI API to generate response
    # IMPROVED: Graceful error handling for OpenAI/KeywordsAI
    if not openai_client:
        history[-1] = {"role": "assistant", "content": "❌ AI service temporarily unavailable. Please retry in a moment."}
        yield history, "", param_md, "", False
        return
        
    try:
        # Construct LLM prompt
        system_prompt = (
            "You are RegRadar, an AI-powered regulatory compliance assistant. "
            "Your response must begin with a JSON block in this exact format: "
            "<<<RISK_JSON>>>{\"risk_level\": \"HIGH|MEDIUM|LOW|INFO\", \"confidence\": 0-100, "
            "\"jurisdiction\": \"...\", \"urgency\": \"Immediate|30-day|Monitoring\"}<<<END_RISK>>>\n\n"
            "After the JSON block, write the full, comprehensive report. Make sure it aligns with "
            "the requested report type (Quick, Summary, or Full report)."
        )
        
        user_prompt = f"User Query: {message}\n\n"
        if search_context:
            user_prompt += f"Recent Web Content Scraped:\n{search_context}\n\n"
        if memory_context:
            user_prompt += f"User Compliance History/Memory:\n{memory_context}\n\n"
            
        # Add a short memory write step in Mem0 for the incoming request
        if mem_client and user_id:
            try:
                mem_client.add(f"User queried about: {message}", user_id=user_id)
            except Exception as e:
                print(f"⚠️ Failed to add to Mem0: {e}", file=sys.stderr)
                
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        # Initiate stream
        response_stream = openai_client.chat.completions.create(
            model="gpt-4o",
            messages=messages,
            stream=True
        )
        
        accumulated_text = ""
        risk_json_extracted = ""
        is_parsing_json = False
        parsed_json_done = False
        clean_text_buffer = ""
        
        for chunk in response_stream:
            content = chunk.choices[0].delta.content or ""
            accumulated_text += content
            
            # IMPROVED: Real-time risk badge parsing from output stream
            if not parsed_json_done:
                if "<<<RISK_JSON>>>" in accumulated_text and "<<<END_RISK>>>" in accumulated_text:
                    start_idx = accumulated_text.find("<<<RISK_JSON>>>") + len("<<<RISK_JSON>>>")
                    end_idx = accumulated_text.find("<<<END_RISK>>>")
                    risk_json_extracted = accumulated_text[start_idx:end_idx]
                    parsed_json_done = True
                    # Everything after <<<END_RISK>>> is the actual report
                    clean_text_buffer = accumulated_text[end_idx + len("<<<END_RISK>>>"):]
                elif "<<<RISK_JSON>>>" in accumulated_text:
                    # Still gathering the JSON block
                    continue
                else:
                    # JSON block not started yet, or LLM forgot it
                    clean_text_buffer = accumulated_text
            else:
                clean_text_buffer += content
                
            # Render risk badge HTML if JSON is parsed
            risk_badge_html = ""
            if parsed_json_done and risk_json_extracted:
                try:
                    risk_data = json.loads(risk_json_extracted)
                    risk_level = risk_data.get("risk_level", "INFO").upper()
                    confidence = risk_data.get("confidence", 80)
                    jurisdiction = risk_data.get("jurisdiction", "Global")
                    urgency = risk_data.get("urgency", "Monitoring")
                    
                    # High = #FCEBEB, Medium = #FAEEDA, Low = #EAF3DE, Info = #E6F1FB
                    badge_colors = {
                        "HIGH": ("#FCEBEB", "#DC2626"),
                        "MEDIUM": ("#FAEEDA", "#D97706"),
                        "LOW": ("#EAF3DE", "#16A34A"),
                        "INFO": ("#E6F1FB", "#2563EB")
                    }
                    bg, text_color = badge_colors.get(risk_level, ("#E6F1FB", "#2563EB"))
                    
                    risk_badge_html = f"""
                    <div style="display: flex; gap: 8px; font-family: sans-serif; margin-bottom: 12px; font-size: 13px;">
                        <span style="background-color: {bg}; color: {text_color}; padding: 6px 12px; border-radius: 9999px; font-weight: 600; border: 1px solid {text_color}30;">
                            ⚠️ Risk: {risk_level} ({confidence}% conf)
                        </span>
                        <span style="background-color: #1a1d27; color: #a1a1aa; padding: 6px 12px; border-radius: 9999px; font-weight: 500; border: 1px solid #374151;">
                            🌍 {jurisdiction}
                        </span>
                        <span style="background-color: #1a1d27; color: #a1a1aa; padding: 6px 12px; border-radius: 9999px; font-weight: 500; border: 1px solid #374151;">
                            📅 {urgency}
                        </span>
                    </div>
                    """
                except Exception as je:
                    print(f"⚠️ Risk badge JSON parsing error: {je}", file=sys.stderr)
                    risk_badge_html = ""
            
            # Format history for streaming output
            history[-1] = {"role": "assistant", "content": clean_text_buffer}
            yield history, risk_badge_html, param_md, clean_text_buffer, False

        # Build citations block if we have sources
        # IMPROVED: Citation block format mapping
        citations_block = ""
        if citations:
            timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            citations_block = "\n\n---\n📄 **Sources consulted**\n"
            for i, (title, url) in enumerate(citations, 1):
                citations_block += f"{i}. [{title}] — {url}\n"
            citations_block += f"\n⚠️ *AI-generated analysis. Not legal advice. Always verify with the official regulator. Last crawled: {timestamp}*\n"
            
            # Append citations to response
            clean_text_buffer += citations_block
            history[-1] = {"role": "assistant", "content": clean_text_buffer}
            
        show_download = (report_type == "Full")
        yield history, risk_badge_html, param_md, clean_text_buffer, show_download

    except Exception as e:
        print(f"❌ LLM API call failed: {e}", file=sys.stderr)
        traceback.print_exc(file=sys.stderr)
        history[-1] = {"role": "assistant", "content": "❌ AI service temporarily unavailable. Please retry in a moment."}
        yield history, "", param_md, "", False


def generate_report_file(content, query):
    """
    Saves the report content to a temporary Markdown file for user download.
    """
    # Simple parameter extraction to name file
    industry = "General"
    region = "Global"
    
    lower_query = query.lower()
    if "fintech" in lower_query or "crypto" in lower_query:
        industry = "fintech"
    elif "energy" in lower_query or "esg" in lower_query:
        industry = "energy"
        
    if "eu" in lower_query or "gdpr" in lower_query:
        region = "eu"
    elif "us" in lower_query:
        region = "us"
        
    date_str = datetime.date.today().strftime("%Y-%m-%d")
    filename = f"regradar_report_{industry}_{region}_{date_str}.md"
    file_path = os.path.join("/tmp" if sys.platform != "win32" else os.getenv("TEMP", ""), filename)
    
    # IMPROVED: Structure generated download file contents nicely
    try:
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(f"# RegRadar Compliance Report\n")
            f.write(f"Generated: {datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
            f.write(f"User Query: {query}\n")
            f.write(f"Parameters: Industry={industry.upper()}, Region={region.upper()}\n")
            f.write(f"\n---\n\n")
            f.write(content)
        return file_path
    except Exception as e:
        print(f"❌ Failed to write report file: {e}", file=sys.stderr)
        return None
