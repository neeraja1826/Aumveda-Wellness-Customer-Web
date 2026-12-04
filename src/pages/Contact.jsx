import { useRef, useState } from "react";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  Clock,
  Headphones,
  Headset,
  Mail,
  MessageCircle,
  Package,
  Phone,
  Send,
} from "lucide-react";
import { Link } from "react-router-dom";

import FAQChatbot from "../components/chatbot/FAQChatbot";
import "../styles/contact.css";

const CONTACT_EMAIL = "support@aumveda.com";
const CONTACT_PHONE = "+919876543210";
const CONTACT_PHONE_DISPLAY = "+91 98765 43210";
const WHATSAPP_URL = "https://wa.me/919876543210";

const ENQUIRY_TOPICS = [
  "General Enquiry",
  "Order & Delivery",
  "Returns & Refunds",
  "Product Information",
  "Payment Support",
  "Other",
];

const FAQ_ITEMS = [
  {
    question: "How can I track my order?",
    answer:
      "You can track your order anytime from the My Orders section in your account using your Order ID. Once dispatched, live tracking updates are also shared via notifications.",
  },
  {
    question: "How can I cancel an order?",
    answer:
      "Orders can be cancelled before they are dispatched directly from your Order Details page, or by reaching out to our support team with your Order ID.",
  },
  {
    question: "What is the return and refund policy?",
    answer:
      "Eligible unopened or damaged items can be requested for return or exchange within the return window shown on your order. Approved refunds are processed back to your original payment method.",
  },
  {
    question: "What payment methods are supported?",
    answer:
      "We support major UPI apps, debit and credit cards, net banking, and Cash on Delivery (where available) through our secure checkout.",
  },
  {
    question: "How can I report a damaged or defective product?",
    answer:
      "Please submit a message using the form above with your Order ID and issue details, or email support@aumveda.com with photos of the item and packaging for prompt assistance.",
  },
];

function Contact() {
  const chatbotRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    enquiryType: "",
    orderId: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (submitted) {
      setSubmitted(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const topic = formData.enquiryType || "General Enquiry";
    const subject = formData.orderId
      ? `[${topic}] Order ${formData.orderId.trim()} - AUMVEDA Support`
      : `[${topic}] AUMVEDA Customer Support`;

    const body = [
      `Name: ${formData.name}`,
      `Email: ${formData.email}`,
      `Phone: ${formData.phone || "Not provided"}`,
      `Enquiry Type: ${topic}`,
      `Order ID: ${formData.orderId || "Not provided"}`,
      "",
      "Message:",
      formData.message,
    ].join("\n");

    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    setSubmitted(true);
    window.location.href = mailto;
  }

  function toggleFaq(index) {
    setOpenFaqIndex((current) => (current === index ? null : index));
  }

  return (
    <main className="aumveda-contact-page">
      {/* =====================================================
          HERO BANNER
      ===================================================== */}
      <section className="aumveda-contact-hero">
        <div
          className="aumveda-contact-hero__backdrop"
          style={{ backgroundImage: 'url("/images/contact/contact-hero.jpg")' }}
          aria-hidden="true"
        />
        <div className="aumveda-contact-hero__scrim" aria-hidden="true" />

        <div className="aumveda-contact-container aumveda-contact-hero__inner">
          <div className="aumveda-contact-hero__copy">
            <div className="aumveda-contact-eyebrow-line">
              <span>CONTACT US</span>
              <i aria-hidden="true" />
            </div>

            <h1>How Can We Help You?</h1>

            <p>
              Have a question or need assistance? Our support team is here to
              help make your AUMVEDA shopping experience smooth and convenient.
            </p>
          </div>
        </div>
      </section>

      <div className="aumveda-contact-body">
        {/* =====================================================
            GET IN TOUCH + SEND US A MESSAGE
        ===================================================== */}
        <section className="aumveda-contact-main-section">
          <div className="aumveda-contact-container aumveda-contact-main-grid">
            {/* LEFT: GET IN TOUCH */}
            <div className="aumveda-contact-touch">
              <h2>Get in Touch</h2>
              <p className="aumveda-contact-subtext">
                Choose a support option that works best for you.
              </p>

              <div className="aumveda-contact-cards-grid">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="aumveda-support-card"
                >
                  <div className="aumveda-support-card__icon">
                    <Mail size={21} strokeWidth={1.75} />
                  </div>
                  <h3>Email Support</h3>
                  <p>For general enquiries and assistance.</p>
                  <span className="aumveda-support-card__link">
                    {CONTACT_EMAIL}
                  </span>
                </a>

                <a
                  href={`tel:${CONTACT_PHONE}`}
                  className="aumveda-support-card"
                >
                  <div className="aumveda-support-card__icon">
                    <Phone size={21} strokeWidth={1.75} />
                  </div>
                  <h3>Phone Support</h3>
                  <p>For direct customer assistance.</p>
                  <span className="aumveda-support-card__link">
                    {CONTACT_PHONE_DISPLAY}
                  </span>
                </a>

                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="aumveda-support-card"
                >
                  <div className="aumveda-support-card__icon">
                    <MessageCircle size={21} strokeWidth={1.75} />
                  </div>
                  <h3>WhatsApp Support</h3>
                  <p>Get quick help on your questions.</p>
                  <span className="aumveda-support-card__link">
                    {CONTACT_PHONE_DISPLAY}
                  </span>
                </a>

                <Link to="/orders" className="aumveda-support-card">
                  <div className="aumveda-support-card__icon">
                    <Package size={21} strokeWidth={1.75} />
                  </div>
                  <h3>Order Assistance</h3>
                  <p>For order tracking, delivery, returns and refunds.</p>
                  <span className="aumveda-support-card__link aumveda-support-card__link--arrow">
                    Track Your Order
                    <ArrowRight size={15} strokeWidth={2} />
                  </span>
                </Link>
              </div>

              <button
                type="button"
                className="aumveda-support-card aumveda-support-card--chatbot"
                onClick={() => chatbotRef.current?.open()}
              >
                <div className="aumveda-support-card__icon">
                  <Bot size={21} strokeWidth={1.75} />
                </div>
                <div className="aumveda-chatbot-card__copy">
                  <div className="aumveda-chatbot-card__title-row">
                    <h3>Chat Support</h3>
                    <span className="aumveda-chatbot-badge">Instant Help</span>
                  </div>
                  <p>
                    Get instant answers on orders, delivery, returns and
                    products.
                  </p>
                </div>
                <span className="aumveda-support-card__link aumveda-support-card__link--arrow">
                  Open Chat Support
                  <ArrowRight size={15} strokeWidth={2} />
                </span>
              </button>
            </div>

            {/* RIGHT: SEND US A MESSAGE */}
            <div id="contact-form" className="aumveda-contact-form-card">
              <h2>Send Us a Message</h2>
              <p className="aumveda-contact-subtext">
                Fill in the details below and we&apos;ll get back to you soon.
              </p>

              <form onSubmit={handleSubmit} className="aumveda-contact-form">
                <div className="aumveda-contact-form__row">
                  <label className="aumveda-contact-field">
                    <span>
                      Full Name <em>*</em>
                    </span>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      autoComplete="name"
                      required
                    />
                  </label>

                  <label className="aumveda-contact-field">
                    <span>
                      Email Address <em>*</em>
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      autoComplete="email"
                      required
                    />
                  </label>
                </div>

                <div className="aumveda-contact-form__row">
                  <label className="aumveda-contact-field">
                    <span>
                      Phone Number <small>(Optional)</small>
                    </span>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="Enter your phone number"
                      autoComplete="tel"
                    />
                  </label>

                  <label className="aumveda-contact-field">
                    <span>
                      Enquiry Type <em>*</em>
                    </span>
                    <select
                      name="enquiryType"
                      value={formData.enquiryType}
                      onChange={handleChange}
                      required
                    >
                      <option value="" disabled>
                        Select a topic
                      </option>
                      {ENQUIRY_TOPICS.map((topic) => (
                        <option key={topic} value={topic}>
                          {topic}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="aumveda-contact-field">
                  <span>
                    Order ID <small>(Optional)</small>
                  </span>
                  <input
                    type="text"
                    name="orderId"
                    value={formData.orderId}
                    onChange={handleChange}
                    placeholder="Enter order ID (e.g. AUM12345)"
                  />
                </label>

                <label className="aumveda-contact-field">
                  <span>
                    Your Message <em>*</em>
                  </span>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Type your message here..."
                    rows={4}
                    required
                  />
                </label>

                <button type="submit" className="aumveda-contact-submit">
                  <Send size={15} strokeWidth={2} />
                  <span>Send Message</span>
                </button>

                {submitted && (
                  <div className="aumveda-contact-success" role="status">
                    <CheckCircle2 size={16} />
                    <span>
                      Your email app should open shortly with your message
                      details.
                    </span>
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>

        {/* =====================================================
            FREQUENTLY ASKED QUESTIONS
        ===================================================== */}
        <section className="aumveda-contact-faq-section">
          <div className="aumveda-contact-container aumveda-contact-faq-grid">
            <div className="aumveda-contact-faq__photo">
              <img
                src="/images/contact/contact-faq.jpg"
                alt="Aumveda botanical bottle, cream jar and natural stones"
                loading="lazy"
              />
            </div>

            <div className="aumveda-contact-faq__content">
              <h2>Frequently Asked Questions</h2>
              <p className="aumveda-contact-subtext">
                Find quick answers to common questions.
              </p>

              <div className="aumveda-faq-list">
                {FAQ_ITEMS.map((item, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div
                      key={item.question}
                      className={`aumveda-faq-item ${isOpen ? "is-open" : ""}`}
                    >
                      <button
                        type="button"
                        className="aumveda-faq-trigger"
                        onClick={() => toggleFaq(index)}
                        aria-expanded={isOpen}
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          size={18}
                          strokeWidth={1.8}
                          className="aumveda-faq-chevron"
                        />
                      </button>

                      {isOpen && (
                        <div className="aumveda-faq-answer">
                          <p>{item.answer}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            BOTTOM SUPPORT INFO BAR
        ===================================================== */}
        <section className="aumveda-contact-strip-section">
          <div className="aumveda-contact-container">
            <div className="aumveda-contact-strip">
              <div className="aumveda-contact-strip__item">
                <div className="aumveda-contact-strip__icon">
                  <Headset size={22} strokeWidth={1.7} />
                </div>
                <div>
                  <h3>Customer Support</h3>
                  <p>
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                    <br />
                    <a href={`tel:${CONTACT_PHONE}`}>{CONTACT_PHONE_DISPLAY}</a>
                  </p>
                </div>
              </div>

              <div className="aumveda-contact-strip__item">
                <div className="aumveda-contact-strip__icon">
                  <Clock size={22} strokeWidth={1.7} />
                </div>
                <div>
                  <h3>Support Hours</h3>
                  <p>
                    Mon – Sat: 9:00 AM – 7:00 PM
                    <br />
                    (IST)
                  </p>
                </div>
              </div>

              <div className="aumveda-contact-strip__item">
                <div className="aumveda-contact-strip__icon">
                  <Headphones size={22} strokeWidth={1.7} />
                </div>
                <div>
                  <h3>We&apos;re Here to Help</h3>
                  <p>
                    Our team is committed to providing a quick and helpful
                    response.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <FAQChatbot ref={chatbotRef} />
    </main>
  );
}

export default Contact;
