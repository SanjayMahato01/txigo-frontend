"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Pencil, Trash2, Plus } from "lucide-react";
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card";

interface FAQ {
    _id: string;
    subject: string;
    description: string;
}

export function FaqManager() {
    const [faqs, setFaqs] = useState<FAQ[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [currentFaq, setCurrentFaq] = useState<FAQ | null>(null);
    const [faqToDelete, setFaqToDelete] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        subject: "",
        description: "",
    });
    const [formErrors, setFormErrors] = useState({
        subject: "",
        description: "",
    });

    // Fetch FAQs on component mount
    useEffect(() => {
        fetchFaqs();
    }, []);

    const fetchFaqs = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorFaq/getAll`);
            if (!response.ok) throw new Error("Failed to fetch FAQs");
            const { data } = await response.json();
            setFaqs(data || []); // Use empty array as fallback
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load FAQs");
            setFaqs([]);
        } finally {
            setLoading(false);
        }
    };

    const validateForm = () => {
        let valid = true;
        const newErrors = { subject: "", description: "" };

        if (formData.subject.length < 2) {
            newErrors.subject = "Subject must be at least 2 characters";
            valid = false;
        }

        if (formData.description.length < 10) {
            newErrors.description = "Description must be at least 10 characters";
            valid = false;
        }

        setFormErrors(newErrors);
        return valid;
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when user types
        if (formErrors[name as keyof typeof formErrors]) {
            setFormErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            const url = currentFaq ? `${process.env.NEXT_PUBLIC_baseURL}/api/vendorFaq/updateFaq/${currentFaq._id}` : `${process.env.NEXT_PUBLIC_baseURL}/api/vendorFaq/addFaq`;
            const method = currentFaq ? "PUT" : "POST";

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) throw new Error(response.statusText);

            toast.success(currentFaq ? "FAQ updated successfully" : "FAQ created successfully");
            setIsFormDialogOpen(false);
            fetchFaqs();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "An error occurred");
        }
    };

    const confirmDelete = async () => {
        if (!faqToDelete) return;

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_baseURL}/api/vendorFaq/deleteFaq/${faqToDelete}`, {
                method: "DELETE",
            });

            if (!response.ok) throw new Error("Failed to delete FAQ");

            toast.success("FAQ deleted successfully");
            fetchFaqs();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to delete FAQ");
        } finally {
            setIsDeleteDialogOpen(false);
            setFaqToDelete(null);
        }
    };

    const handleEdit = (faq: FAQ) => {
        setCurrentFaq(faq);
        setFormData({
            subject: faq.subject,
            description: faq.description,
        });
        setIsFormDialogOpen(true);
    };

    const handleDeleteClick = (id: string) => {
        setFaqToDelete(id);
        setIsDeleteDialogOpen(true);
    };

    const handleAddNew = () => {
        setCurrentFaq(null);
        setFormData({
            subject: "",
            description: "",
        });
        setFormErrors({
            subject: "",
            description: "",
        });
        setIsFormDialogOpen(true);
    };

    return (
        <div className="space-y-6 mt-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>FAQs Management</CardTitle>
                        <CardDescription>Create, edit, and manage frequently asked questions</CardDescription>
                    </div>
                    <Button onClick={handleAddNew}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add FAQ
                    </Button>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center items-center h-32">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                        </div>
                    ) : faqs.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-muted-foreground">No FAQs found</p>
                            <Button variant="link" className="mt-2" onClick={handleAddNew}>
                                Create your first FAQ
                            </Button>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Subject</TableHead>
                                    <TableHead>Description</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {faqs.map((faq) => (
                                    <TableRow key={faq._id}>
                                        <TableCell className="font-medium">{faq.subject}</TableCell>
                                        <TableCell className="line-clamp-2">{faq.description}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => handleEdit(faq)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => handleDeleteClick(faq._id)}
                                            >
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Form Dialog for Add/Edit */}
            <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {currentFaq ? "Edit FAQ" : "Create New FAQ"}
                        </DialogTitle>
                        <DialogDescription>
                            {currentFaq
                                ? "Update the FAQ details below"
                                : "Fill out the form to create a new FAQ"}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label htmlFor="subject">Subject</label>
                            <Input
                                id="subject"
                                name="subject"
                                placeholder="FAQ subject"
                                value={formData.subject}
                                onChange={handleInputChange}
                            />
                            {formErrors.subject && (
                                <p className="text-sm text-destructive">{formErrors.subject}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="description">Description</label>
                            <Textarea
                                id="description"
                                name="description"
                                placeholder="Detailed answer"
                                className="min-h-[120px]"
                                value={formData.description}
                                onChange={handleInputChange}
                            />
                            {formErrors.description && (
                                <p className="text-sm text-destructive">{formErrors.description}</p>
                            )}
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsFormDialogOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button type="submit">
                                {currentFaq ? "Update FAQ" : "Create FAQ"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Are you sure?</DialogTitle>
                        <DialogDescription>
                            This action cannot be undone. This will permanently delete the FAQ.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}