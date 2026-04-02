"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    // Placeholder: no backend logic yet
    setSubmitted(true);
  }

  return (
    <section className="mt-20 border-t border-neutral-100 pt-12 pb-6">
      <div className="max-w-md">
        {submitted ? (
          <div>
            <p className="font-khand font-bold text-xl text-neutral-900">
              You&apos;re subscribed.
            </p>
            <p className="font-switzer text-sm text-neutral-500 mt-1">
              We&apos;ll keep you updated on new features and improvements.
            </p>
          </div>
        ) : (
          <>
            <h3 className="font-khand font-bold text-xl text-neutral-900 mb-1">
              Stay in the loop
            </h3>
            <p className="font-switzer text-sm text-neutral-500 mb-4">
              Get updates on new AI counsellor features and improvements.
            </p>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="flex-1 font-switzer text-sm border border-neutral-300 rounded-lg px-4 py-2.5 bg-white text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-electric-blue transition-colors"
              />
              <button
                type="submit"
                className="font-switzer font-semibold text-sm bg-neutral-900 text-white px-5 py-2.5 rounded-lg hover:bg-neutral-700 transition-colors whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
