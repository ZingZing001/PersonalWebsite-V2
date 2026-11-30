import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownToLine, MessageSquareText, Send } from "lucide-react";
import { SOCIAL } from "@/data/social";
import emailjs from "@emailjs/browser";
import toast from "react-hot-toast";

const EMPTY = { name: "", email: "", message: "" };


export const ContactSection = () => {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle"); // idle | sending | sent

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        { from_name: form.name, from_email: form.email, message: form.message },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      );
      setStatus("sent");
      setForm(EMPTY);
      toast.success("Message sent. I'll reply soon.");
    } catch (err) {
      console.error("Failed to send email:", err);
      setStatus("idle");
      toast.error("That didn't send. Try again, or message me on LinkedIn.");
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="border-t border-border py-20 md:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="contact-title" className="text-4xl font-extrabold md:text-5xl">Contact</h2>
          <p className="mt-5 max-w-[30rem] text-lg leading-relaxed text-muted-foreground">
            Hiring, a project, or a question about something I wrote? Send a message, or ask Virtual Johnson first.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <a href={`${import.meta.env.BASE_URL}Runjia_Zhang_Resume.pdf`} download="Runjia_Zhang_Resume.pdf" className="key key-primary">
              <ArrowDownToLine size={17} aria-hidden="true" />
              Download CV
            </a>
            <Link to="/ask-me" className="key key-ghost">
              <MessageSquareText size={17} aria-hidden="true" />
              Ask Virtual Johnson
            </Link>
          </div>
          <ul className="mt-10 flex flex-col gap-1">
            {SOCIAL.map(({ name, url, icon }) => {
              const Icon = icon;
              return (
              <li key={name}>
                <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-3 font-semibold text-foreground hover:text-primary">
                  <Icon size={18} aria-hidden="true" />
                  <span className="link-draw">{name}</span>
                </a>
              </li>
              );
            })}
          </ul>
        </div>

        <div className="sheet p-6 md:p-8 lg:col-span-6 lg:col-start-7">
          {status === "sent" ? (
            <div className="flex min-h-[22rem] flex-col justify-center" role="status">
              <p className="readout text-muted-foreground">
                <span className="mr-2 inline-block h-2 w-2 rounded-full bg-live" aria-hidden="true" />
                Delivered
              </p>
              <h3 className="mt-3 text-2xl font-bold">Thanks, message received.</h3>
              <p className="mt-2 text-muted-foreground">I'll get back to you soon.</p>
              <button type="button" onClick={() => setStatus("idle")} className="key key-ghost mt-8 self-start">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-semibold text-foreground">Name</label>
                <input id="name" name="name" type="text" autoComplete="name" value={form.name} onChange={onChange} required className="field" />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-semibold text-foreground">Email</label>
                <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} required className="field" />
              </div>
              <div className="space-y-2">
                <label htmlFor="message" className="block text-sm font-semibold text-foreground">Message</label>
                <textarea id="message" name="message" rows={6} value={form.message} onChange={onChange} required className="field resize-y" />
              </div>
              <button type="submit" disabled={status === "sending"} className="key key-primary w-full">
                <Send size={16} aria-hidden="true" />
                {status === "sending" ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
