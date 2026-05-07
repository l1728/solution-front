export default function HomePage() {
    return (
        <main className="min-h-screen bg-[#f5f7fb] p-6">
            <div className="mx-auto max-w-5xl">
                <div className="mb-10 flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900">
                            AI Vision Platform
                        </h1>

                        <p className="mt-2 text-gray-600">
                            Upload images, analyze content, and get AI-powered
                            insights.
                        </p>
                    </div>

                    <div className="rounded-2xl bg-black px-5 py-3 text-sm font-medium text-white shadow-lg">
                        Hackathon MVP
                    </div>
                </div>

                <section className="grid gap-6 lg:grid-cols-2">
                    <div className="rounded-3xl bg-white p-6 shadow-xl">
                        <div className="mb-5">
                            <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">
                                Upload Area
                            </span>
                        </div>

                        <h2 className="text-3xl font-semibold text-gray-900">
                            Analyze images with AI
                        </h2>

                        <p className="mt-3 text-gray-600">
                            Upload photos, screenshots, invoices, or documents
                            and let AI extract and analyze the data.
                        </p>

                        <label className="mt-8 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-gray-300 bg-gray-50 p-10 transition hover:border-black hover:bg-gray-100">
                            <div className="text-6xl">📸</div>

                            <p className="mt-4 text-lg font-medium text-gray-800">
                                Click to upload image
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                PNG, JPG, WEBP
                            </p>

                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                            />
                        </label>

                        <button className="mt-6 w-full rounded-2xl bg-black px-6 py-4 text-lg font-semibold text-white transition hover:bg-gray-800">
                            Analyze Image
                        </button>
                    </div>

                    <div className="overflow-hidden rounded-3xl bg-white shadow-xl">
                        <img
                            src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1600&auto=format&fit=crop"
                            alt="AI"
                            className="h-full w-full object-cover"
                        />
                    </div>
                </section>

                <section className="mt-10 grid gap-5 md:grid-cols-3">
                    <div className="rounded-3xl bg-white p-6 shadow-lg">
                        <div className="text-4xl">🤖</div>

                        <h3 className="mt-4 text-xl font-semibold">
                            AI Analysis
                        </h3>

                        <p className="mt-2 text-gray-600">
                            Extract text, detect objects, and summarize content.
                        </p>
                    </div>

                    <div className="rounded-3xl bg-white p-6 shadow-lg">
                        <div className="text-4xl">⚡</div>

                        <h3 className="mt-4 text-xl font-semibold">
                            Fast Processing
                        </h3>

                        <p className="mt-2 text-gray-600">
 </p>
                    </div>

                    <div className="rounded-3xl bg-white p-6 shadow-lg">
                        <div className="text-4xl">🔍</div>

                        <h3 className="mt-4 text-xl font-semibold">
                            Smart Search
                        </h3>

                        <p className="mt-2 text-gray-600">
                            Search through analyzed content using embeddings.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}