"use client";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { Separator } from "@/components/ui/separator";
import withVendorAuth from "@/components/vendor/withVendorAuth";
import VendorLayout from "@/components/vendor/vendorLayout";
import { fetchLoggedInVendor } from "@/actions";
import FaqSection from "@/components/vendor/FaqSection";
import { VendorTicketSystem } from "@/components/vendor/VendorTickets";

type Ticket = {
  id: string;
  subject: string;
  description: string;
  status: 'open' | 'pending' | 'resolved';
  createdAt: string;
  responses?: TicketResponse[];
};

type TicketResponse = {
  id: string;
  text: string;
  createdAt: string;
  isAdmin: boolean;
};

type ChatMessage = {
  id: string;
  text: string;
  sender: 'vendor' | 'admin';
  createdAt: string;
};

type ChatRequest = {
  id: string;
  vendorId: string;
  vendorName: string;
  status: 'pending' | 'active' | 'closed';
  createdAt: string;
};

const HelpAndSupport = () => {
  const [activeTab, setActiveTab] = useState<'call' | 'chat' | 'ticket' | 'viewTickets'>('call');
  const [vendorId, setVendorId] = useState<string | null>(null);
  const [vendorName, setVendorName] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [newResponse, setNewResponse] = useState('');

  // Chat states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState('');
  const [chatRequest, setChatRequest] = useState<ChatRequest | null>(null);
  const [isChatActive, setIsChatActive] = useState(false);
  const [isWaitingForAdmin, setIsWaitingForAdmin] = useState(false);

  // New ticket form state
  const [newTicket, setNewTicket] = useState({
    subject: '',
    description: ''
  });

  const chatEndRef = useRef<HTMLDivElement>(null);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    const fetchVendor = async () => {
      try {
        const vendor = await fetchLoggedInVendor();
        if (vendor) {
          setVendorId(vendor.vendor._id);
          setVendorName(vendor.vendor.username);
          // Fetch tickets for this vendor
          const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/support/tickets`, {
            credentials: 'include'
          });
          if (response.ok) {
            const data = await response.json();
            setTickets(data.tickets);
          }

          // Check for active chat session
  
        }
      } catch (error) {
        console.error("Error fetching vendor:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVendor();

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  const startPollingChatStatus = (chatId: string) => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/supportChat/${chatId}/status`, {
          credentials: 'include'
        });
        if (response.ok) {
          const data = await response.json();
          if (data.chatRequest.status === 'active') {
            clearInterval(interval);
            setIsWaitingForAdmin(false);
            setIsChatActive(true);
            setChatRequest(data.chatRequest);
            connectWebSocket(data.chatRequest.id);
            toast.success('Admin has joined the chat');
          } else if (data.chatRequest.status === 'closed') {
            clearInterval(interval);
            setIsWaitingForAdmin(false);
            toast('Chat request was closed by admin', { icon: 'ℹ️' });
          }
        }
      } catch (error) {
        console.error('Error polling chat status:', error);
      }
    }, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  };

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const connectWebSocket = (chatId: string) => {
    const websocketUrl = process.env.NEXT_PUBLIC_WS_URL || `ws://${window.location.host}`;
    ws.current = new WebSocket(`${websocketUrl}/api/supportChat/${chatId}/ws`);

    ws.current.onopen = () => {
      console.log('WebSocket connected');
    };

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'message') {
        setChatMessages(prev => {
          const exists = prev.some(m => m.id === data.message.id);
          if (exists) return prev;
          return [...prev, data.message];
        });
      } else if (data.type === 'chat_ended') {
        setIsChatActive(false);
        setChatRequest(null);
        toast('Chat session has ended', { icon: 'ℹ️' });
      }
    };


    ws.current.onclose = () => {
      console.log('WebSocket disconnected');
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
      toast.error('Connection error. Please try again.');
    };
  };

  const handleStartChat = async () => {
    if (!vendorId) return;

    const chatToast = toast.loading('Requesting live chat...');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/supportChat/request`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vendorId,
          vendorName
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setChatRequest(data.chatRequest);
        setIsWaitingForAdmin(true);
        startPollingChatStatus(data.chatRequest.id);
        toast.success('Chat request submitted. Waiting for admin...', { id: chatToast });
      } else {
        throw new Error('Failed to start chat');
      }
    } catch (error) {
      toast.error('Failed to request chat', { id: chatToast });
    }
  };

  const handleSendMessage = () => {
    if (!message.trim() || !ws.current || !chatRequest) return;

    const tempId = `temp-${Date.now()}`;
    const newMessage = {
      id: tempId,
      text: message,
      sender: 'vendor' as const,
      chatRequestId: chatRequest.id,
      createdAt: new Date().toISOString()
    };

    // Optimistically update UI
   
    setMessage('');

    // Send to server
    ws.current.send(JSON.stringify({
      type: 'message',
      message: newMessage
    }));
  };


  const handleEndChat = async () => {
    if (!chatRequest || !ws.current) return;

    try {
      ws.current.send(JSON.stringify({
        type: 'end_chat'
      }));

      // Update local state immediately
      setIsChatActive(false);
      setChatRequest(null);
      toast.success('Chat session ended');
    } catch (error) {
      toast.error('Failed to end chat');
    }
  };

  const handleCancelChatRequest = async () => {
    if (!chatRequest) return;

    const cancelToast = toast.loading('Cancelling chat request...');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/supportChat/${chatRequest.id}/cancel`, {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        setIsWaitingForAdmin(false);
        setChatRequest(null);
        toast.success('Chat request cancelled', { id: cancelToast });
      } else {
        throw new Error('Failed to cancel chat request');
      }
    } catch (error) {
      toast.error('Failed to cancel chat request', { id: cancelToast });
    }
  };

  const handleSubmitTicket = async () => {
    if (!newTicket.subject || !newTicket.description) {
      toast.error("Please fill in all fields");
      return;
    }

    const submitToast = toast.loading("Submitting ticket...");

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorTicket/addTicket`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: newTicket.subject,
          description: newTicket.description,
          vendor : vendorId
        }),
      });

      if (response.ok) {
  
        toast.success("Ticket submitted successfully", { id: submitToast });
        setActiveTab('viewTickets');
      } else {
        throw new Error('Failed to submit ticket');
      }
    } catch (error) {
      toast.error("Failed to submit ticket", { id: submitToast });
    }
  };

  const handleSubmitResponse = async () => {
    if (!selectedTicket || !newResponse) return;

    const responseToast = toast.loading("Submitting response...");

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/supportChat/tickets/${selectedTicket.id}/responses`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: newResponse,
          vendorId
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setSelectedTicket({
          ...selectedTicket,
          responses: [...(selectedTicket.responses || []), data.response]
        });
        setNewResponse('');
        toast.success("Response submitted successfully", { id: responseToast });
      } else {
        throw new Error('Failed to submit response');
      }
    } catch (error) {
      toast.error("Failed to submit response", { id: responseToast });
    }
  };

  if (isLoading) {
    return (
      <VendorLayout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </VendorLayout>
    );
  }

  if (!vendorId) {
    return (
      <VendorLayout>
        <div className="flex justify-center items-center h-64">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Help & Support</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-center">Please log in to access help and support features.</p>
            </CardContent>
          </Card>
        </div>
      </VendorLayout>
    );
  }

  return (
    <VendorLayout>
      <div className="container mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>Help & Support</CardTitle>
            <CardDescription>Get assistance with your vendor account</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-6">
              <Button
                variant={activeTab === 'call' ? 'default' : 'outline'}
                onClick={() => setActiveTab('call')}
                className="flex-1 sm:flex-none"
              >
                Call Support
              </Button>
              <Button
                variant={activeTab === 'chat' ? 'default' : 'outline'}
                onClick={() => setActiveTab('chat')}
                className="flex-1 sm:flex-none"
              >
                Live Chat
              </Button>
              <Button
                variant={activeTab === 'ticket' ? 'default' : 'outline'}
                onClick={() => setActiveTab('ticket')}
                className="flex-1 sm:flex-none"
              >
                Raise Ticket
              </Button>
              <Button
                variant={activeTab === 'viewTickets' ? 'default' : 'outline'}
                onClick={() => setActiveTab('viewTickets')}
                className="flex-1 sm:flex-none"
              >
                My Tickets
              </Button>
            </div>

            <Separator className="my-4" />

            {activeTab === 'call' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Call Support</h3>
                <p>For immediate assistance, please call our support team at:</p>
                <div className="bg-secondary p-4 rounded-lg">
                  <p className="text-2xl font-bold">+1 (800) 123-4567</p>
                  <p className="text-sm text-muted-foreground">Available 24/7</p>
                </div>
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Live Chat Support</h3>

                {!isWaitingForAdmin && !isChatActive ? (
                  <>
                    <p>Get immediate help from our support team through live chat.</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button onClick={handleStartChat} variant="default" className="w-full sm:w-auto">
                        Start Live Chat
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setActiveTab('ticket')}
                        className="w-full sm:w-auto"
                      >
                        Or submit a ticket instead
                      </Button>
                    </div>
                  </>
                ) : isWaitingForAdmin ? (
                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <p className="font-medium">Your chat request is pending</p>
                      <p className="text-sm text-blue-700">An admin will join the chat shortly. Please wait...</p>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleCancelChatRequest} variant="outline" className="flex-1">
                        Cancel Request
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => setActiveTab('ticket')}
                        className="flex-1"
                      >
                        Submit Ticket Instead
                      </Button>
                    </div>
                  </div>
                ) : isChatActive && chatRequest ? (
                  <div className="space-y-4">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <p className="font-medium">Chat with Support</p>
                      <p className="text-sm text-green-700">You are now connected with our support team.</p>
                    </div>

                    <div className="border rounded-lg h-96 p-4 overflow-y-auto flex flex-col gap-3">
                      {chatMessages.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                          <p className="text-muted-foreground text-center py-8">No messages yet. Start the conversation!</p>
                        </div>
                      ) : (
                        chatMessages.map((msg) => (
                          <div
                            key={msg.id}
                            className={`flex ${msg.sender === 'vendor' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`max-w-[80%] p-3 rounded-lg ${msg.sender === 'vendor' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                              <p>{msg.text}</p>
                              <p className="text-xs opacity-80 mt-1">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
                      <Button onClick={handleSendMessage} disabled={!message.trim()}>
                        Send
                      </Button>
                    </div>

                    <div className="flex justify-end">
                      <Button variant="destructive" onClick={handleEndChat}>
                        End Chat
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {activeTab === 'ticket' && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Raise a Support Ticket</h3>
                <div className="grid gap-4">
                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium mb-1">
                      Subject
                    </label>
                    <Input
                      id="subject"
                      placeholder="Briefly describe your issue"
                      value={newTicket.subject}
                      onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="description" className="block text-sm font-medium mb-1">
                      Description
                    </label>
                    <Textarea
                      id="description"
                      placeholder="Provide detailed information about your issue"
                      rows={5}
                      value={newTicket.description}
                      onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setActiveTab('chat')}
                    >
                      Try Live Chat Instead
                    </Button>
                    <Button onClick={handleSubmitTicket} disabled={!newTicket.subject || !newTicket.description}>
                      Submit Ticket
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'viewTickets' && (
              <VendorTicketSystem vendorId={vendorId} setActiveTab={setActiveTab}/>
            )}
          </CardContent>
        </Card>


      </div>

      <FaqSection/>
    </VendorLayout>
  );
};

export default withVendorAuth(HelpAndSupport);