"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";
import { FaqManager } from '@/components/admin/faqManagement';

type ChatRequest = {
  id: string;
  vendorId: string;
  vendorName: string;
  status: 'pending' | 'active' | 'closed';
  createdAt: string;
  messages?: Array<{
    id: string;
    text: string;
    sender: 'vendor' | 'admin';
    createdAt: string;
  }>;
};

const AdminChatSupport = () => {
  const [chatRequests, setChatRequests] = useState<ChatRequest[]>([]);
  const [activeChat, setActiveChat] = useState<ChatRequest | null>(null);
  const [message, setMessage] = useState('');
  const ws = useRef<WebSocket | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatWs = useRef<WebSocket | null>(null);

  const baseUrl = process.env.NEXT_PUBLIC_baseURL || '';
  const websocketUrl = process.env.NEXT_PUBLIC_WS_URL || `ws://${window.location.host}`;

  useEffect(() => {
    fetchChatRequests();
    
    // Admin notification WebSocket
    ws.current = new WebSocket(`${websocketUrl}/api/supportChat/admin/ws`);
    
    ws.current.onopen = () => {
      console.log('Admin notification WebSocket connected');
    };
    
    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_request') {
        setChatRequests(prev => [...prev, data.chatRequest]);
        toast(`${data.chatRequest.vendorName} is requesting chat`, { 
          icon: '💬'
        });
      }
    };
    
    return () => {
      ws.current?.close();
      chatWs.current?.close();
    };
  }, []);
  
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  const fetchChatRequests = async () => {
    try {
      const response = await fetch(`${baseUrl}/api/supportChat/admin/requests`);
      if (!response.ok) throw new Error('Failed to fetch requests');
      const data = await response.json();
      setChatRequests(data.chatRequests);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to load chat requests');
    }
  };

 const handleAcceptChat = async (chatId: string) => {
  try {
    const response = await fetch(`${baseUrl}/api/supportChat/${chatId}/accept`, {
      method: 'POST',
      credentials: 'include' // important if backend uses cookie-based auth
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to accept chat');
    }

    const data = await response.json();
    setActiveChat(data.chatRequest);
    setupChatWebSocket(data.chatRequest.id);
    toast.success('Chat session started');
  } catch (error) {
    console.error('Error:', error);
    toast.error(
      typeof error === 'object' && error !== null && 'message' in error
        ? (error as { message?: string }).message || 'Failed to accept chat'
        : 'Failed to accept chat'
    );
  }
};


  const setupChatWebSocket = (chatId: string) => {
    chatWs.current = new WebSocket(`${websocketUrl}/api/supportChat/${chatId}/ws`);
    
    chatWs.current.onopen = () => {
      console.log('Chat WebSocket connected');
    };
    
    chatWs.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      switch(data.type) {
        case 'message':
          setActiveChat(prev => ({
            ...prev!,
            messages: [...(prev?.messages || []), data.message]
          }));
          break;
        case 'history':
          setActiveChat(prev => ({
            ...prev!,
            messages: data.messages
          }));
          break;
        case 'chat_ended':
          toast('Chat session ended', { icon: 'ℹ️' });
          setActiveChat(null);
          fetchChatRequests();
          break;
      }
    };

    chatWs.current.onerror = (error) => {
      console.error('Chat WebSocket error:', error);
      toast.error('Chat connection error');
    };
  };

  const handleSendMessage = () => {
    if (!message.trim() || !activeChat || !chatWs.current) return;
    
    const newMessage = {
      type: 'message',
      message: {
        text: message,
        sender: 'admin',
        chatRequestId: activeChat.id,
        createdAt: new Date().toISOString()
      }
    };

    // Optimistic update
  
    chatWs.current.send(JSON.stringify(newMessage));
    setMessage('');
  };

  const handleEndChat = () => {
    if (!activeChat || !chatWs.current) return;
    
    chatWs.current.send(JSON.stringify({
      type: 'end_chat'
    }));
    
    setActiveChat(null);
    fetchChatRequests();
    toast.success('Chat session ended');
  };

  return (
    <div className="container mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle>Admin Chat Support</CardTitle>
        </CardHeader>
        <CardContent>
          {!activeChat ? (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Pending Chat Requests</h3>
              {chatRequests.length === 0 ? (
                <p className="text-muted-foreground">No pending requests</p>
              ) : (
                <div className="space-y-2">
                  {chatRequests.map(request => (
                    <div key={request.id} className="border p-4 rounded-lg flex justify-between items-center">
                      <div>
                        <p className="font-medium">{request.vendorName}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(request.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <Button 
                        onClick={() => handleAcceptChat(request.id)}
                        disabled={request.status !== 'pending'}
                      >
                        {request.status === 'pending' ? 'Accept Chat' : 'In Progress'}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Chat with {activeChat.vendorName}</h3>
                <Button variant="destructive" onClick={handleEndChat}>
                  End Chat
                </Button>
              </div>
              
              <div className="border rounded-lg h-96 p-4 overflow-y-auto flex flex-col gap-3">
                {activeChat.messages?.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-muted-foreground">No messages yet</p>
                  </div>
                ) : (
                  activeChat.messages?.map(msg => (
                    <div 
                      key={msg.id} 
                      className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] p-3 rounded-lg ${msg.sender === 'admin' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <p>{msg.text}</p>
                        <p className="text-xs opacity-80 mt-1">
                          {msg.sender === 'admin' ? 'You' : activeChat.vendorName} - {new Date(msg.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={chatEndRef} />
              </div>
              
              <div className="flex gap-2">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1"
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!message.trim()}
                >
                  Send
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <FaqManager/>
    </div>
  );
};

export default AdminChatSupport;