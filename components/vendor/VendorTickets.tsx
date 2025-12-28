"use client"
import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface Message {
    sender: 'vendor' | 'admin';
    _id: string;
    createdAt: string;
    message: string;
}

interface Ticket {
    _id: string;
    vendor: string;
    subject: string;
    description: string;
    ticketId: string;
    status: 'Pending' | 'Fixed';
    messages: Message[];
    createdAt: string;
    updatedAt: string;
}

type TabType = 'call' | 'chat' | 'ticket' | 'viewTickets';

interface VendorTicketProps {
    vendorId: string;
    setActiveTab: (tab: TabType) => void;
}

export const VendorTicketSystem = ({ vendorId, setActiveTab }: VendorTicketProps) => {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [replyMessage, setReplyMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Fetch vendor tickets
    const fetchTickets = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorTicket/getVendorTickets/${vendorId}`, {
                credentials: 'include'
            });

            if (!response.ok) throw new Error('Failed to fetch tickets');

            const data = await response.json();
            setTickets(data.data);
        } catch (error) {
            console.error('Error fetching tickets:', error);
        } finally {
            setLoading(false);
        }
    };

    // Handle sending reply
    const handleSendReply = async () => {
        if (!selectedTicket?._id || !replyMessage.trim()) {
            // Add user feedback here (toast, alert, etc.)
            return;
        }

        try {
            // Optimistic UI update
            const tempMessage = {
                _id: `temp-${Date.now()}`, // Temporary ID
                sender: 'vendor' as const,
                message: replyMessage,
                createdAt: new Date().toISOString()
            };

            setSelectedTicket(prev => prev ? {
                ...prev,
                messages: [...prev.messages, tempMessage],
                updatedAt: new Date().toISOString()
            } : null);

            setReplyMessage('');

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_baseURL}/api/vendorTicket/${selectedTicket._id}/message`,
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        sender: 'vendor',
                        message: replyMessage
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Failed to send message');
            }

            // Replace optimistic update with server response
            setSelectedTicket(result.data);
            fetchTickets(); // Refresh ticket list

        } catch (error) {
            console.error("Error sending reply:", error);
            // Revert optimistic update on error
            setSelectedTicket(prev => prev ? {
                ...prev,
                messages: prev.messages.filter(m => !m._id.startsWith('temp-'))
            } : null);
            // Show error to user
        }
    };
    // Auto-scroll to bottom of messages
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [selectedTicket?.messages]);

    // Fetch tickets on component mount
    useEffect(() => {
        fetchTickets();
    }, [vendorId]);

    // Helper function to format date
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium">Your Support Tickets</h3>
                <Button
                    variant="outline"
                    onClick={() => setActiveTab('ticket')}
                >
                    Create New Ticket
                </Button>
            </div>

            {loading ? (
                <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            ) : tickets.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    No tickets found. <button
                        onClick={() => setActiveTab('ticket')}
                        className="text-blue-600 hover:underline"
                    >
                        Create your first ticket
                    </button>
                </div>
            ) : (
                <div className="space-y-2">
                    {tickets.map((ticket) => (
                        <div
                            key={ticket._id}
                            className="border rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                            onClick={() => {
                                setSelectedTicket(ticket);
                                setIsModalOpen(true);
                            }}
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="font-medium">{ticket.subject}</h4>
                                    <p className="text-sm text-gray-500">Ticket ID: {ticket.ticketId}</p>
                                </div>
                                <span className={`px-2 py-1 text-xs rounded-full ${ticket.status === 'Pending'
                                        ? 'bg-yellow-100 text-yellow-800'
                                        : 'bg-green-100 text-green-800'
                                    }`}>
                                    {ticket.status}
                                </span>
                            </div>
                            <p className="mt-2 text-sm text-gray-600 line-clamp-2">{ticket.description}</p>
                            <p className="mt-2 text-xs text-gray-400">
                                Created: {formatDate(ticket.createdAt)}
                            </p>
                        </div>
                    ))}
                </div>
            )}

            {/* Ticket Details Modal */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle>Ticket Details</DialogTitle>
                    </DialogHeader>
                    {selectedTicket && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="font-medium text-lg">{selectedTicket.subject}</h4>
                                    <p className="text-sm text-gray-500">Ticket ID: {selectedTicket.ticketId}</p>
                                </div>
                                <span className={`px-2 py-1 text-xs rounded-full ${selectedTicket.status === 'Pending'
                                        ? 'bg-yellow-100 text-yellow-800'
                                        : 'bg-green-100 text-green-800'
                                    }`}>
                                    {selectedTicket.status}
                                </span>
                            </div>

                            <div className="space-y-2">
                                <h5 className="font-medium">Description:</h5>
                                <p className="text-sm text-gray-600 whitespace-pre-line">
                                    {selectedTicket.description}
                                </p>
                            </div>

                            {/* Messages History */}
                            <div className="space-y-3 max-h-60 overflow-y-auto">
                                {selectedTicket.messages?.map((msg) => (
                                    <div
                                        key={msg._id}
                                        className={`p-3 rounded-lg max-w-[80%] ${msg.sender === 'vendor'
                                                ? 'bg-blue-50 ml-auto'
                                                : 'bg-gray-100 mr-auto'
                                            }`}
                                    >
                                        <p className="text-sm">{msg.message}</p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {formatDate(msg.createdAt)}
                                        </p>
                                    </div>
                                ))}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Reply Section */}
                            {selectedTicket.status === 'Pending' && (
                                <div className="pt-2">
                                    <Textarea
                                        value={replyMessage}
                                        onChange={(e) => setReplyMessage(e.target.value)}
                                        placeholder="Type your reply..."
                                        rows={3}
                                    />
                                    <div className="flex justify-end gap-2 mt-2">
                                        <Button
                                            onClick={handleSendReply}
                                            disabled={!replyMessage.trim()}
                                        >
                                            Send Reply
                                        </Button>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-between text-sm text-gray-500">
                                <p>Created: {formatDate(selectedTicket.createdAt)}</p>
                                <p>Last updated: {formatDate(selectedTicket.updatedAt)}</p>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};