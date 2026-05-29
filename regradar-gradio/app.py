import uuid
import gradio as gr
from agents.ui_handler import streaming_chatbot, generate_report_file

# IMPROVED: Branded Custom CSS Theme to achieve high-end dark look
custom_css = """
body, html {
    background-color: #0f1117 !important;
    font-family: system-ui, -apple-system, sans-serif !important;
}
.gradio-container {
    background-color: #0f1117 !important;
    max-width: 1200px !important;
    margin: 0 auto !important;
    border: none !important;
}
.sidebar-area {
    background-color: #1a1d27 !important;
    border-radius: 8px !important;
    padding: 16px !important;
    border: 1px solid #2e303f !important;
}
/* Chatbot styling */
.chatbot-container {
    border: 1px solid #2e303f !important;
    border-radius: 12px !important;
    background-color: #13151f !important;
}
.chatbot-container .message.user {
    background-color: rgba(59, 91, 219, 0.15) !important;
    border: 1px solid rgba(59, 91, 219, 0.3) !important;
    color: #ffffff !important;
}
.chatbot-container .message.assistant {
    background-color: #1a1d27 !important;
    border: 1px solid #2e303f !important;
    color: #f3f4f6 !important;
}
/* Pulse live animation */
.pulse-indicator {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: #10b981;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    background-color: rgba(16, 185, 129, 0.1);
    padding: 3px 8px;
    border-radius: 9999px;
    border: 1px solid rgba(16, 185, 129, 0.2);
}
.pulsing-dot {
    width: 6px;
    height: 6px;
    background-color: #10b981;
    border-radius: 50%;
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
    animation: live-pulse 1.8s infinite;
}
@keyframes live-pulse {
    0% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
    }
    70% {
        transform: scale(1);
        box-shadow: 0 0 0 5px rgba(16, 185, 129, 0);
    }
    100% {
        transform: scale(0.95);
        box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
    }
}
/* Pill inputs */
.pill-input textarea {
    border-radius: 24px !important;
    border: 1px solid #2e303f !important;
    background-color: #1a1d27 !important;
    color: #ffffff !important;
    padding: 12px 20px !important;
}
.pill-input textarea:focus {
    border-color: #3b5bdb !important;
    box-shadow: 0 0 0 2px rgba(59, 155, 219, 0.2) !important;
}
.accent-btn {
    background-color: #3b5bdb !important;
    color: #ffffff !important;
    border-radius: 24px !important;
    font-weight: 600 !important;
    border: none !important;
    transition: all 0.2s ease !important;
}
.accent-btn:hover {
    background-color: #2f4eb2 !important;
}
/* Mobile responsiveness logic */
@media (max-width: 640px) {
    .input-row { 
        flex-direction: column !important; 
    }
    .input-row > * { 
        width: 100% !important; 
        margin-bottom: 8px !important;
    }
    #component-textbox { 
        min-height: 60px !important; 
    }
}
"""


def init_session(browser_state):
    """
    IMPROVED: Loads user_id from BrowserState or generates a stable session key.
    """
    if not browser_state or "user_id" not in browser_state:
        new_id = str(uuid.uuid4())
        browser_state = {"user_id": new_id}
    
    session_id = browser_state["user_id"]
    footer_text = f"👤 Session ID: {session_id[:8]}-{session_id[9:13]}"
    return browser_state, footer_text


def update_download_button(report_content, query):
    """
    Saves report to disk and returns download link.
    """
    if not report_content:
        return gr.update(visible=False, value=None)
    filepath = generate_report_file(report_content, query)
    if filepath:
        return gr.update(visible=True, value=filepath)
    return gr.update(visible=False, value=None)


def clear_chat():
    """
    Clears message log and parameter display states.
    """
    return [], "", "", "", gr.update(visible=False, value=None)


with gr.Blocks(css=custom_css, theme=gr.themes.Base()) as demo:
    # Stable browser states
    session_state = gr.BrowserState()
    report_state = gr.State("")
    
    # Branded custom header layout
    with gr.Row():
        with gr.Column(scale=9):
            gr.HTML("""
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 4px;">
                <span style="font-size: 32px;">🛡️</span>
                <div>
                    <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 700; letter-spacing: -0.02em;">RegRadar</h1>
                    <p style="color: #a1a1aa; margin: 0; font-size: 13px;">AI-Powered Regulatory Compliance Assistant</p>
                </div>
            </div>
            """)
        with gr.Column(scale=3, min_width=150):
            # Pulsing Live status badge
            gr.HTML("""
            <div style="display: flex; justify-content: flex-end; padding-top: 8px;">
                <span class="pulse-indicator">
                    <span class="pulsing-dot"></span>
                    Live Feeds Active
                </span>
            </div>
            """)
            
    gr.HTML("<hr style='border: 0; border-top: 1px solid #2e303f; margin: 16px 0 20px 0;'>")
    
    # Side panel settings and timeframe filter
    with gr.Row():
        with gr.Column(scale=3, elem_classes=["sidebar-area"]):
            gr.Markdown("### ⚙️ Search Controls")
            
            # IMPROVED: Timeframe filter dropdown
            timeframe_dd = gr.Dropdown(
                choices=["Last 7 days", "Last 30 days", "Last 90 days", "Last 6 months", "Last year"],
                value="Last 30 days",
                label="📅 Regulation timeframe",
                show_label=True
            )
            
            gr.HTML("<div style='height: 12px;'></div>")
            gr.Markdown("### 🔍 Query Examples")
            
            # IMPROVED: Structured examples grouped under categories
            gr.Markdown("#### ⚡ Quick answers")
            quick_examples = gr.Examples(
                examples=[
                    ["Quick: Did the EU AI Act change in the last 30 days?"],
                    ["Quick: Latest SEC enforcement actions for crypto exchanges"]
                ],
                inputs=None,
                label=None
            )
            
            gr.Markdown("#### 📊 Full reports")
            report_examples = gr.Examples(
                examples=[
                    ["Summary: ESG disclosure rules for energy companies in Germany"],
                    ["Summary: FDA medical device approval changes Q1 2025"],
                    ["Full report: GDPR compliance requirements for fintech startups in India"],
                    ["Full report: Global AI regulation landscape — US, EU, UK comparison"]
                ],
                inputs=None,
                label=None
            )

        # Main chat and badges
        with gr.Column(scale=9):
            # Risk Score Badge area
            risk_badge = gr.HTML("", label="Risk Score")
            
            # Chatbot container
            # IMPROVED: responsive chatbot height min-height: 300px
            chatbot = gr.Chatbot(
                type="messages",
                elem_classes=["chatbot-container"],
                min_height=300
            )
            
            # IMPROVED: Parameter display area below chat
            parameter_box = gr.Markdown("", elem_id="parameter-display")
            
            gr.HTML("<div style='height: 12px;'></div>")
            
            # Chat inputs
            with gr.Row(elem_classes=["input-row"]):
                msg_input = gr.Textbox(
                    placeholder="Ask about compliance directives, policy shifts or regulatory risk summaries...",
                    scale=10,
                    show_label=False,
                    container=False,
                    elem_classes=["pill-input"]
                )
                submit_btn = gr.Button("Send", scale=2, elem_classes=["accent-btn"])
                clear_btn = gr.Button("Clear Chat", scale=2)
                
            # Report Download area
            # IMPROVED: download button for full reports
            with gr.Row():
                download_btn = gr.DownloadButton("📥 Download Report (Markdown)", visible=False)
                
    # Footer with Session details
    with gr.Row():
        session_text = gr.Markdown("👤 Session ID: Loading...", elem_id="session-text")
        gr.Markdown(
            "<p style='text-align: right; color: #52525b; font-size: 11px; margin: 0;'>RegRadar v2.0 • Security & Trust Shield Enabled</p>",
            scale=2
        )

    # Event actions
    # Initialize stable user session variables
    demo.load(init_session, inputs=[session_state], outputs=[session_state, session_text])
    
    # Event logic for submitting messages
    def execute_pipeline(message, chat_history, timeframe, browser_state):
        user_id = browser_state.get("user_id", "") if browser_state else ""
        # Append user message to history
        chat_history = list(chat_history)
        chat_history.append({"role": "user", "content": message})
        
        # Call generator stream
        # yields: (history, risk_badge_html, param_md, report_content, show_download)
        for history, badge, params, report_body, show_download in streaming_chatbot(message, chat_history, timeframe, user_id):
            yield (
                history,
                badge,
                params,
                report_body,
                gr.update(visible=show_download)
            )

    submit_event = submit_btn.click(
        execute_pipeline,
        inputs=[msg_input, chatbot, timeframe_dd, session_state],
        outputs=[chatbot, risk_badge, parameter_box, report_state, download_btn]
    ).then(
        # Clear textbox input
        lambda: "",
        outputs=[msg_input]
    ).then(
        # Pre-generate report download files if available
        update_download_button,
        inputs=[report_state, msg_input],
        outputs=[download_btn]
    )

    # Allow Enter key submission
    msg_input.submit(
        execute_pipeline,
        inputs=[msg_input, chatbot, timeframe_dd, session_state],
        outputs=[chatbot, risk_badge, parameter_box, report_state, download_btn]
    ).then(
        lambda: "",
        outputs=[msg_input]
    ).then(
        update_download_button,
        inputs=[report_state, msg_input],
        outputs=[download_btn]
    )
    
    # Connect quick prompt selection
    # Quick examples
    def set_quick_query(val):
        return val[0]
        
    quick_examples.dataset.click(
        fn=lambda x: x[0],
        inputs=[quick_examples.dataset],
        outputs=[msg_input]
    )
    report_examples.dataset.click(
        fn=lambda x: x[0],
        inputs=[report_examples.dataset],
        outputs=[msg_input]
    )

    # Connect clear action
    clear_btn.click(
        clear_chat,
        outputs=[chatbot, risk_badge, parameter_box, report_state, download_btn]
    )

if __name__ == "__main__":
    demo.launch()
