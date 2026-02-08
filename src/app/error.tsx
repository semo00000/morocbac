'use client';

import { Card, Button } from '@/components/ui';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <div className="max-w-2xl mx-auto px-4 py-16">
            <Card className="text-center py-12">
                <AlertTriangle className="w-16 h-16 mx-auto text-amber-500 mb-6" />
                <h1 className="text-2xl font-bold mb-2">Une erreur s&apos;est produite</h1>
                <p className="text-[var(--color-text-secondary)] mb-8 max-w-md mx-auto">
                    {error.message || 'Nous rencontrons un problème technique. Veuillez réessayer.'}
                </p>
                <div className="flex gap-4 justify-center">
                    <Button variant="secondary" onClick={reset}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Réessayer
                    </Button>
                    <Link href="/">
                        <Button>
                            <Home className="w-4 h-4 mr-2" />
                            Accueil
                        </Button>
                    </Link>
                </div>
            </Card>
        </div>
    );
}
