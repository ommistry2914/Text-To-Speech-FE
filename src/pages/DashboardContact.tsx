import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  FileText,
  Bot,
  Mic,
  Loader2,
  Headphones,
} from "lucide-react";
import { toast } from "sonner";
import { useAppSelector } from "@/slice/hook";
import { submitContactApi } from "@/service/assistant.service";

const SUBJECT_OPTIONS = [
  "General Inquiry",
  "Technical Support",
  "Plan Upgrade",
  "Feature Request",
  "Feedback",
];

export default function DashboardContact() {
  const user = useAppSelector((state) => state.auth.user);
  const [searchParams] = useSearchParams();
  const defaultName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || "";

  const [formData, setFormData] = useState({
    name: defaultName,
    email: user?.email || "",
    subject: searchParams.get("subject") || "General Inquiry",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const paramSubject = searchParams.get("subject");
    if (paramSubject) {
      setFormData((prev) => ({ ...prev, subject: paramSubject }));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }

    try {
      setIsSubmitting(true);
      await submitContactApi(formData);
      setSubmitted(true);
      toast.success("Message sent successfully!");
    } catch {
      toast.error("Could not submit your message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center text-primary shrink-0">
          <Mail className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-0.5">
            Have a question, feedback, or need support? Our team is ready to help.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Card */}
        <div className="lg:col-span-7">
          <Card className="border-border bg-card h-full flex flex-col">
            <CardHeader>
              <CardTitle className="font-display text-lg">
                Send a Message
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Fill in the form below and we will reply to your email.
              </p>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col">
              {submitted ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h2 className="font-display text-xl font-semibold text-foreground">
                    Message Sent Successfully!
                  </h2>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Thank you for reaching out. We have recorded your inquiry and will respond to{" "}
                    <span className="font-medium text-foreground">
                      {formData.email}
                    </span>{" "}
                    within 24 hours.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData((prev) => ({ ...prev, message: "" }));
                    }}
                    className="rounded-xl mt-2"
                  >
                    Send another message
                  </Button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-4 flex-1 flex flex-col"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-name" className="text-sm">
                        Full Name *
                      </Label>
                      <Input
                        id="contact-name"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Enter your name"
                        className="h-10 rounded-xl"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="contact-email" className="text-sm">
                        Email Address *
                      </Label>
                      <Input
                        id="contact-email"
                        required
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="you@example.com"
                        className="h-10 rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-sm">Subject</Label>
                    <Select
                      value={
                        SUBJECT_OPTIONS.includes(formData.subject)
                          ? formData.subject
                          : "Plan Upgrade"
                      }
                      onValueChange={(val) =>
                        setFormData({ ...formData, subject: val })
                      }
                    >
                      <SelectTrigger className="w-full h-10 rounded-xl">
                        <SelectValue placeholder="Select a subject" />
                      </SelectTrigger>
                      <SelectContent>
                        {SUBJECT_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5 flex-1 flex flex-col">
                    <Label htmlFor="contact-message" className="text-sm">
                      Message *
                    </Label>
                    <Textarea
                      id="contact-message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Write your message..."
                      className="resize-none flex-1 min-h-[130px] rounded-xl"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-11 rounded-xl font-semibold gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Info Column */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="border-border bg-card">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-base flex items-center gap-2">
                <Headphones className="w-4 h-4 text-primary" />
                Other Ways to Reach Us
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <a
                href="mailto:ommistry1376@gmail.com"
                className="flex items-start gap-3 p-3.5 rounded-xl bg-accent/40 hover:bg-accent transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center shrink-0 text-primary">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium text-foreground truncate">
                    ommistry1376@gmail.com
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-accent/40">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center shrink-0 text-emerald-500">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Response Time</p>
                  <p className="text-sm font-medium text-foreground">
                    Usually within 24 hours
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-accent/40">
                <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-500/25 flex items-center justify-center shrink-0 text-sky-500">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="text-sm font-medium text-foreground">
                    Vadodara, Gujarat, India
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/25 bg-gradient-to-br from-primary/10 via-card to-card">
            <CardContent className="p-5 space-y-3">
              <h3 className="font-display text-sm sm:text-base font-semibold text-foreground">
                Included in Your Workspace
              </h3>
              <div className="space-y-2.5 text-sm text-foreground/90">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Doc Analyzer — PDF, DOCX &amp; Text Q&amp;A</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Bot className="w-4 h-4 text-primary shrink-0" />
                  <span>AI Assistant — Conversational AI Workspace</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mic className="w-4 h-4 text-violet-400 shrink-0" />
                  <span>Voice Studio — Bilingual Neural Speech</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
