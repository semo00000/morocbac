'use client';

import { Component, ReactNode } from 'react';
import { Card, Button } from '@/components/ui';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <Card className="text-center py-8">
                    <AlertTriangle className="w-12 h-12 mx-auto text-amber-500 mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Une erreur s&apos;est produite</h3>
                    <p className="text-[var(--color-text-secondary)] mb-4">
                        {this.state.error?.message || 'Quelque chose a mal tourné.'}
                    </p>
                    <Button
                        onClick={() => this.setState({ hasError: false, error: undefined })}
                    >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Réessayer
                    </Button>
                </Card>
            );
        }

        return this.props.children;
    }
}
