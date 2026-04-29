//app\(routes)\dashboard\_components\ChatBot.jsx
"use client"; // Important: This component uses client-side hooks

import React, { useState } from "react";

// Define the shape of a message
// The 'sender' must match the roles used in the API call: 'user' or 'ai' (which maps to 'model' in the backend)
const initialMessages = [
    { sender: "ai", text: "Hello! I'm FinAI, your financial assistant. How can I help you track your finances today?" },
];

export default function ChatBot() {
    const [messages, setMessages] = useState(initialMessages);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);

    // Function to handle sending the message
    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim() || loading) return;

        const newUserMessage = { sender: 'user', text: input.trim() };
        
        // 1. Optimistically update UI with user's message
        setMessages(prev => [...prev, newUserMessage]);
        
        // 2. Prepare state for loading and clear input
        setLoading(true);
        setInput("");

        // 3. Call the API route with the full conversation history
        try {
            const response = await fetch('api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    messages: [...messages, newUserMessage] // Send full history
                }),
            });

            const data = await response.json();
            
            if (response.ok) {
                // 4. Add AI's response to the chat history
                setMessages(prev => [...prev, { sender: 'ai', text: data.text }]);
            } else {
                // Handle API error from the server
                setMessages(prev => [...prev, { sender: 'ai', text: data.error || "Sorry, the AI encountered a server error." }]);
            }
        } catch (error) {
            console.error("Chat API error:", error);
            setMessages(prev => [...prev, { sender: 'ai', text: "Network error. Could not reach the AI service." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ 
            height: '500px', 
            display: 'flex', 
            flexDirection: 'column', 
            border: '1px solid #ccc', 
            borderRadius: '8px', 
            overflow: 'hidden' 
        }}>
            {/* Message Display Area */}
            <div style={{ flexGrow: 1, padding: '10px', overflowY: 'auto' }}>
                {messages.map((msg, index) => (
                    <div 
                        key={index} 
                        style={{ 
                            marginBottom: '10px',
                            textAlign: msg.sender === 'user' ? 'right' : 'left'
                        }}
                    >
                        <div style={{ 
                            display: 'inline-block', 
                            padding: '8px 12px', 
                            borderRadius: '15px',
                            backgroundColor: msg.sender === 'user' ? '#007bff' : '#f1f1f1',
                            color: msg.sender === 'user' ? 'white' : 'black',
                        }}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {/* Loading indicator */}
                {loading && (
                    <div style={{ textAlign: 'left', marginBottom: '10px' }}>
                        <div style={{ display: 'inline-block', padding: '8px 12px', borderRadius: '15px', backgroundColor: '#f1f1f1' }}>
                            FinAI is typing...
                        </div>
                    </div>
                )}
            </div>

            {/* Input Form */}
            <form onSubmit={sendMessage} style={{ display: 'flex', padding: '10px', borderTop: '1px solid #ccc' }}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask FinAI about your budget..."
                    disabled={loading}
                    style={{ 
                        flexGrow: 1, 
                        padding: '10px', 
                        borderRadius: '4px', 
                        border: '1px solid #ccc', 
                        marginRight: '10px' 
                    }}
                />
                <button 
                    type="submit" 
                    disabled={loading || !input.trim()}
                    style={{ 
                        padding: '10px 15px', 
                        backgroundColor: '#28a745', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px', 
                        cursor: 'pointer' 
                    }}
                >
                    Send
                </button>
            </form>
        </div>
    );
}