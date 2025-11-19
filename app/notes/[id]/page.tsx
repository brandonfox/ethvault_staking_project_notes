"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Calendar, Clock } from "lucide-react";

interface Note {
    id: string;
    title: string;
    note: string;
    created: number;
    updated: number;
}

export default function NotePage() {
    const params = useParams();
    const router = useRouter();
    const [note, setNote] = useState<Note | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchNote = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:4001/api/notes/${params.id}`);
            if (response.ok) {
                const data = await response.json();
                setNote(data.note);
            } else {
                setError('Failed to fetch note');
            }
        } catch (error) {
            console.error('Error fetching note:', error);
            setError('Failed to fetch note');
        } finally {
            setIsLoading(false);
        }
    }

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    useEffect(() => {
        if (params.id) {
            fetchNote();
        }
    }, [params.id])

    if (isLoading) {
        return (
            <div className="container mx-auto p-6">
                <div className="text-center">Loading...</div>
            </div>
        );
    }

    if (error || !note) {
        return (
            <div className="container mx-auto p-6">
                <Button variant="ghost" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>
                <div className="text-center mt-8 text-destructive">
                    {error || 'Note not found'}
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-6 space-y-6">
            <Button variant="ghost" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
            </Button>

            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl">{note.title}</CardTitle>
                    <CardDescription className="flex flex-col gap-2 mt-4">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>Created: {formatDate(note.created)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>Updated: {formatDate(note.updated)}</span>
                        </div>
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="prose max-w-none">
                        <p className="whitespace-pre-wrap text-lg">{note.note}</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
