'use client';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <html>
            <body>
                <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                    <div className="max-w-md text-center p-8">
                        <div className="text-6xl mb-4">😔</div>
                        <h1 className="text-2xl font-bold mb-2">Une erreur s&apos;est produite</h1>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            {error.message || 'Quelque chose a mal tourné.'}
                        </p>
                        <button
                            onClick={reset}
                            className="px-6 py-3 bg-purple-600 text-white rounded-xl font-semibold hover:bg-purple-700 transition-colors"
                        >
                            Réessayer
                        </button>
                    </div>
                </div>
            </body>
        </html>
    );
}
