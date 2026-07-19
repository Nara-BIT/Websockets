import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

// Establish connection outside the component so it doesn't re-create on every render
const socket = io('http://localhost:5000');

export default function ChatApp() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  // Generate a random temporary username for this session
  const [username] = useState(() => `User_${Math.floor(Math.random() * 1000)}`);

  useEffect(() => {
  // 1. Catch the initial block of past messages from the server
  socket.on('chatHistory', (history) => {
    setMessages(history);
  });

  // 2. Catch individual new messages as they come in live
  socket.on('receiveMessage', (newMessage) => {
    setMessages((prevMessages) => [...prevMessages, newMessage]);
  });

  // 3. Keep it clean: tear down both listeners to avoid memory duplicates
  return () => {
    socket.off('chatHistory');
    socket.off('receiveMessage');
  };
}, []);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const messagePayload = {
      sender: username,
      text: input
    };

    // 1. Send out via WebSockets
    socket.emit('sendMessage', messagePayload);

    // 2. Optimistically update local UI instantly
    setMessages((prevMessages) => [...prevMessages, { ...messagePayload, timestamp: new Date() }]);
    setInput('');
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '400px' }}>
      <h3>💬 Real-Time Chat ({username})</h3>
      
      <div style={{ border: '1px solid #ccc', height: '300px', overflowY: 'scroll', padding: '10px', marginBottom: '10px' }}>
        {messages.map((msg, index) => (
          <div key={msg._id || index} style={{ margin: '8px 0' }}>
            <strong>{msg.sender}:</strong> {msg.text}
          </div>
        ))}
      </div>

      <form onSubmit={sendMessage} style={{ display: 'flex' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          style={{ flexGrow: 1, padding: '8px' }}
        />
        <button type="submit" style={{ padding: '8px 16px' }}>Send</button>
      </form>
    </div>
  );
}