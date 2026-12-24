"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { site } from "@/lib/site";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubscribe = async () => {
    if (!email.trim()) {
      setMessage("Please enter a valid email.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Subscription successful!");
        setEmail("");
      } else {
        setMessage(data.error || "Subscription failed. Try again.");
      }
    } catch (error) {
      setMessage("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-400">
            <Link href="/projects" className="hover:text-white">Projects</Link>
            <Link href="/youtube" className="hover:text-white">YouTube</Link>
            <Link href="/gallery" className="hover:text-white">Gallery</Link>
            {site.links.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noreferrer" className="hover:text-white">
                {link.label}
              </a>
            ))}
            <a href={`mailto:${site.brand.email}`} className="hover:text-white">Email</a>
          </div>
          <div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                handleSubscribe();
              }}
            >
              <Input
                type="email"
                aria-label="Email for newsletter"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="border-white/15 bg-transparent"
              />
              <Button type="submit" variant="outline" disabled={loading}>
                {loading ? "Subscribing..." : "Subscribe"}
              </Button>
            </form>
            {message && <p role="status" className="mt-2 text-sm text-zinc-400">{message}</p>}
          </div>
        </div>
        <p className="mt-10 text-sm text-zinc-600">
          © {new Date().getFullYear()} Moovendhan V
        </p>
      </div>
    </footer>
  );
}
