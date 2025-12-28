'use client';

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-red-600">
      <h2 className="text-3xl">Something went wrong!</h2>
      <p className="mt-4">{error.message}</p>
      <button
        onClick={reset}
        className="mt-6 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
      >
        Try Again
      </button>
    </div>
  );
}
