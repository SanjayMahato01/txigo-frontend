"use client"
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

type Message = {
  sender: 'admin' | 'vendor';
  message: string;
  createdAt: string;
  _id?: string; // Optional for optimistic updates
};

type TicketStatus = 'Pending' | 'Fixed';

type Ticket = {
  _id: string;
  ticketId: string;
  subject: string;
  description: string;
  status: TicketStatus;
  messages?: Message[];
  createdAt?: string;
  updatedAt?: string;
};

export default function AdminTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState({
    tickets: false,
    resolving: false,
    sending: false
  });

  useEffect(() => {
    fetchAllTickets();
  }, []);

  const fetchAllTickets = async () => {
    setLoading(prev => ({ ...prev, tickets: true }));
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorTicket/getAllTicket`);
      if (!res.ok) throw new Error('Failed to fetch tickets');
      const data = await res.json();
      setTickets(data.data);
      toast.success('Tickets loaded successfully');
    } catch (error) {
      console.error("Error fetching tickets:", error);
      toast.error('Failed to load tickets');
    } finally {
      setLoading(prev => ({ ...prev, tickets: false }));
    }
  };

  const handleResolveTicket = async (ticketId: string) => {
    const resolveToast = toast.loading('Resolving ticket...');
    setLoading(prev => ({ ...prev, resolving: true }));

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorTicket/${ticketId}/resolve`, {
        method: 'PUT'
      });

      if (!res.ok) throw new Error('Failed to resolve ticket');

      setTickets(prev => prev.map(t =>
        t._id === ticketId ? { ...t, status: 'Fixed' } : t
      ));

      if (selectedTicket?._id === ticketId) {
        setSelectedTicket(prev => prev ? { ...prev, status: 'Fixed' } : null);
      }

      toast.success('Ticket resolved successfully', { id: resolveToast });
    } catch (error) {
      console.error("Error resolving ticket:", error);
      toast.error('Failed to resolve ticket', { id: resolveToast });
    } finally {
      setLoading(prev => ({ ...prev, resolving: false }));
    }
  };

  const handleSendMessage = async (ticketId: string) => {
    if (!newMessage.trim()) {
      toast.error('Message cannot be empty');
      return;
    }

    const sendToast = toast.loading('Sending message...');
    setLoading(prev => ({ ...prev, sending: true }));

    // Optimistic update
    const tempMessage: Message = {
      sender: 'admin',
      message: newMessage,
      createdAt: new Date().toISOString(),
      _id: `temp-${Date.now()}`
    };

    setSelectedTicket(prev => {
      if (!prev) return null;
      return {
        ...prev,
        messages: [...(prev.messages || []), tempMessage]
      };
    });

    setNewMessage('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorTicket/${ticketId}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: 'admin',
          message: newMessage
        })
      });

      if (!res.ok) throw new Error('Failed to send message');

      const data = await res.json();

      // Replace optimistic update with server response
      setSelectedTicket(data.data);
      fetchAllTickets(); // Refresh the list

      toast.success('Message sent successfully', { id: sendToast });
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error('Failed to send message', { id: sendToast });

      // Revert optimistic update on error
      setSelectedTicket(prev => {
        if (!prev) return null;
        return {
          ...prev,
          messages: prev.messages?.filter(m => m._id !== tempMessage._id)
        };
      });
    } finally {
      setLoading(prev => ({ ...prev, sending: false }));
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800">
      {/* Ticket List Sidebar */}
      <div className="w-1/3 border-r bg-white p-6 overflow-y-auto shadow-md">
        <h1 className="text-2xl font-bold mb-6">Tickets</h1>

        {loading.tickets ? (
          <div className="flex justify-center items-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
          </div>
        ) : tickets.length === 0 ? (
          <p className="text-gray-400 text-center">No tickets found</p>
        ) : (
          <div className="space-y-3">
            {tickets.map(ticket => (
              <div
                key={ticket._id}
                className={`p-4 rounded-lg border shadow-sm cursor-pointer transition-all duration-200 ${selectedTicket?._id === ticket._id
                    ? 'bg-blue-100 border-blue-300'
                    : 'hover:bg-gray-100'
                  }`}
                onClick={() => setSelectedTicket(ticket)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="font-semibold text-lg">{ticket.subject}</h2>
                    <p className="text-xs text-gray-500">#{ticket.ticketId}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-xs font-medium rounded-full ${ticket.status === 'Pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                      }`}
                  >
                    {ticket.status}
                  </span>
                </div>
                {ticket.createdAt && (
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(ticket.createdAt).toLocaleString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ticket Details */}
      <div className="w-2/3 p-6 flex flex-col bg-gray-50">
        {selectedTicket ? (
          <>
            {/* Header */}
            <div className="border-b pb-4 mb-4 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold">{selectedTicket.subject}</h2>
                <p className="text-gray-600 mt-2 whitespace-pre-line">{selectedTicket.description}</p>
                <p className="text-sm text-gray-500 mt-1">Ticket ID: {selectedTicket.ticketId}</p>
              </div>
              {selectedTicket.status === 'Pending' && (
                <button
                  onClick={() => handleResolveTicket(selectedTicket._id)}
                  disabled={loading.resolving}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${loading.resolving
                      ? 'bg-gray-300 text-gray-600'
                      : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                >
                  {loading.resolving ? 'Processing...' : 'Mark as Resolved'}
                </button>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              {selectedTicket.messages?.length ? (
                selectedTicket.messages.map((msg, i) => (
                  <div
                    key={msg._id || i}
                    className={`max-w-[75%] p-3 rounded-lg text-sm shadow ${msg.sender === 'admin'
                        ? 'ml-auto bg-blue-100'
                        : 'mr-auto bg-gray-100'
                      }`}
                  >
                    <p>{msg.message}</p>
                    <p className="text-xs text-gray-500 mt-1 text-right">
                      {new Date(msg.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500">No messages yet</div>
              )}
            </div>

            {/* Message Input */}
            {selectedTicket.status === 'Pending' && (
              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(selectedTicket._id);
                    }
                  }}
                  placeholder="Type your response..."
                  className="flex-1 border p-2 rounded-md focus:ring-2 focus:ring-blue-300 focus:outline-none"
                  disabled={loading.sending}
                />
                <button
                  onClick={() => handleSendMessage(selectedTicket._id)}
                  disabled={!newMessage.trim() || loading.sending}
                  className={`px-4 py-2 rounded-md font-medium ${!newMessage.trim() || loading.sending
                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                      : 'bg-blue-500 text-white hover:bg-blue-600'
                    }`}
                >
                  {loading.sending ? 'Sending...' : 'Send'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-gray-400 text-lg">
            Select a ticket to view details
          </div>
        )}
      </div>
    </div>

  );
}