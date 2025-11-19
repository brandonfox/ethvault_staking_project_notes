"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "./ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Pencil, Trash2, Plus, Eye } from "lucide-react";

interface Note {
    id: string;
    title: string;
    note: string;
    created: number;
    updated: number;
}

interface NoteFormProps {
    title: string;
    noteContent: string;
    onTitleChange: (value: string) => void;
    onNoteChange: (value: string) => void;
    idPrefix: string;
}

const NoteForm = ({ title, noteContent, onTitleChange, onNoteChange, idPrefix }: NoteFormProps) => (
    <div className="space-y-4 py-4">
        <div className="space-y-2">
            <Label htmlFor={`${idPrefix}-title`}>Title</Label>
            <Input
                id={`${idPrefix}-title`}
                placeholder="Enter note title"
                value={title}
                onChange={(e) => onTitleChange(e.target.value)}
            />
        </div>
        <div className="space-y-2">
            <Label htmlFor={`${idPrefix}-note`}>Note</Label>
            <Textarea
                id={`${idPrefix}-note`}
                placeholder="Enter your note"
                value={noteContent}
                onChange={(e) => onNoteChange(e.target.value)}
                rows={5}
            />
        </div>
    </div>
);

export function Notes() {
    const [notes, setNotes] = useState<Note[]>([]);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [noteContent, setNoteContent] = useState("");
    const [editingNote, setEditingNote] = useState<Note | null>(null);
    const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchNotes = async () => {
        try {
            const response = await fetch('http://localhost:4001/api/notes');
            const data = await response.json();
            setNotes(data.notes || []);
        } catch (error) {
            console.error('Error fetching notes:', error);
        }
    }

    const resetForm = () => {
        setTitle("");
        setNoteContent("");
        setEditingNote(null);
    }

    const handleApiCall = async (
        apiCall: () => Promise<Response>,
        onSuccess: () => void,
        errorMessage: string
    ) => {
        setIsSubmitting(true);
        try {
            const response = await apiCall();
            if (response.ok) {
                onSuccess();
                await fetchNotes();
            } else {
                const error = await response.json();
                alert(error.message || errorMessage);
            }
        } catch (error) {
            console.error(errorMessage, error);
            alert(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    }

    const validateForm = () => {
        if (!title.trim() || !noteContent.trim()) {
            alert('Please fill in both title and note');
            return false;
        }
        return true;
    }

    const createNote = async () => {
        if (!validateForm()) return;

        await handleApiCall(
            () => fetch('http://localhost:4001/api/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: title.trim(), note: noteContent.trim() }),
            }),
            () => {
                resetForm();
                setIsCreateDialogOpen(false);
            },
            'Failed to create note'
        );
    }

    const updateNote = async () => {
        if (!editingNote || !validateForm()) return;

        await handleApiCall(
            () => fetch(`http://localhost:4001/api/notes/${editingNote.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: title.trim(), note: noteContent.trim() }),
            }),
            () => {
                resetForm();
                setIsEditDialogOpen(false);
            },
            'Failed to update note'
        );
    }

    const deleteNote = async () => {
        if (!deletingNoteId) return;

        await handleApiCall(
            () => fetch(`http://localhost:4001/api/notes/${deletingNoteId}`, { method: 'DELETE' }),
            () => {
                setDeletingNoteId(null);
                setIsDeleteDialogOpen(false);
            },
            'Failed to delete note'
        );
    }

    const openEditDialog = (note: Note) => {
        setEditingNote(note);
        setTitle(note.title);
        setNoteContent(note.note);
        setIsEditDialogOpen(true);
    }

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    useEffect(() => {
        fetchNotes();
    }, [])

    return (
        <div className="w-full space-y-4">
            <div className="flex gap-2">
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Create Note
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Note</DialogTitle>
                        </DialogHeader>
                        <NoteForm
                            title={title}
                            noteContent={noteContent}
                            onTitleChange={setTitle}
                            onNoteChange={setNoteContent}
                            idPrefix="create"
                        />
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    resetForm();
                                    setIsCreateDialogOpen(false);
                                }}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button onClick={createNote} disabled={isSubmitting}>
                                {isSubmitting ? 'Creating...' : 'Create Note'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit Note</DialogTitle>
                        </DialogHeader>
                        <NoteForm
                            title={title}
                            noteContent={noteContent}
                            onTitleChange={setTitle}
                            onNoteChange={setNoteContent}
                            idPrefix="edit"
                        />
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    resetForm();
                                    setIsEditDialogOpen(false);
                                }}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button onClick={updateNote} disabled={isSubmitting}>
                                {isSubmitting ? 'Updating...' : 'Update Note'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the note.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel
                                onClick={() => {
                                    setDeletingNoteId(null);
                                    setIsDeleteDialogOpen(false);
                                }}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction onClick={deleteNote} disabled={isSubmitting}>
                                {isSubmitting ? 'Deleting...' : 'Delete'}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <Button variant="outline" onClick={fetchNotes}>Refresh Notes</Button>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Note</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Updated</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {notes.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground">
                                No notes found
                            </TableCell>
                        </TableRow>
                    ) : (
                        notes.map((note) => (
                            <TableRow key={note.id}>
                                <TableCell className="font-medium">
                                    <Link href={`/notes/${note.id}`} className="hover:underline">
                                        {note.title}
                                    </Link>
                                </TableCell>
                                <TableCell>{note.note}</TableCell>
                                <TableCell>{formatDate(note.created)}</TableCell>
                                <TableCell>{formatDate(note.updated)}</TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Link href={`/notes/${note.id}`}>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </Link>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => openEditDialog(note)}
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => {
                                                setDeletingNoteId(note.id);
                                                setIsDeleteDialogOpen(true);
                                            }}
                                        >
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}