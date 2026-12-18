import API_URL from '../api';
import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

function Assistant() {
  const [chatInput, setChatInput] = useState('');

  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! Welcome to SmartGov AI. 💜 I am your AI Citizen Assistant, powered by Gemini. Ask me about Tamil Nadu government services, welfare schemes, eligibility or required documents. How can I help you today?'
    }
  ]);

  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    });
  }, [chatMessages, loading]);

  const handleChatSubmit = async (e) => {
    e.preventDefault();

    const message = chatInput.trim();

    if (!message || loading) return;

    const userMessage = {
      role: 'user',
      text: message
    };

    setChatMessages((previous) => [
      ...previous,
      userMessage
    ]);

    setChatInput('');
    setLoading(true);

    try {
      const history = chatMessages
        .slice(1)
        .map((item) => ({
          role: item.role === 'assistant' ? 'model' : 'user',
          text: item.text
        }));

      const response = await fetch(`${API_URL}/gemini/chat`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message,
            history
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to get a response from Gemini.'
        );
      }

      setChatMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          text: data.reply
        }
      ]);

    } catch (error) {
      console.error('Assistant Error:', error);

      setChatMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          text: 'Sorry! I am unable to connect to the AI service right now. Please check that the backend is running and try again.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="assistant-section" id="ai-assistant">
      <div className="section-heading">
        <span className="section-tag">SMART CITIZEN SUPPORT</span>
        <h2>AI Citizen Assistant</h2>
        <p>
          Get intelligent guidance about government services
          and welfare schemes with Gemini-powered assistance.
        </p>
      </div>

      <div className="chat-container">
        <div className="chat-header">
          <div className="chat-avatar">🤖</div>
          <div>
            <h3>SmartGov AI Assistant</h3>
            <p>Powered by Gemini AI</p>
          </div>
        </div>

        <div className="chat-messages">
          {chatMessages.map((message, index) => (
            <div
              key={index}
              className={`chat-message ${message.role}`}
            >
              {message.role === 'assistant' ? (
                <ReactMarkdown>
                  {message.text}
                </ReactMarkdown>
              ) : (
                message.text
              )}
            </div>
          ))}

          {loading && (
            <div className="chat-message assistant">
              <span>Gemini is thinking...</span>
              <span className="typing-indicator"> 💜</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="suggested-questions">
          <button
            type="button"
            disabled={loading}
            onClick={() => setChatInput('Tell me about Income Certificate')}
          >
            Income Certificate
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => setChatInput('What welfare schemes are available?')}
          >
            Welfare Schemes
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => setChatInput('What documents are required for government services?')}
          >
            Required Documents
          </button>
        </div>

        <form className="chat-input-area" onSubmit={handleChatSubmit}>
          <input
            type="text"
            placeholder="Ask Gemini about government services..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            disabled={loading}
          />

          <button
            type="submit"
            disabled={loading || !chatInput.trim()}
          >
            {loading ? 'Please wait...' : 'Send'}
          </button>
        </form>
      </div>

      <p className="catalogue-note">
        SmartGov AI is an independent citizen-support
        demonstration portal. AI-generated information
        may require verification. Please consult official
        government departments before making decisions
        or submitting applications.
      </p>
    </section>
  );
}

export default Assistant;
