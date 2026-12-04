import {
  ArrowRight,
  Headset,
  Layers,
  Leaf,
  Package,
  ShoppingBag,
} from "lucide-react";

import { Link } from "react-router-dom";

import "../styles/about.css";

const WHY_SHOP_ITEMS = [
  {
    icon: ShoppingBag,
    title: "Diverse\nProduct Collections",
    description: "A wide range of products for your daily needs.",
  },
  {
    icon: Layers,
    title: "Multiple\nBrands",
    description: "Explore and choose from a variety of trusted brands.",
  },
  {
    icon: Leaf,
    title: "Easy\nDiscovery",
    description: "Find the right products with a simple and intuitive experience.",
  },
  {
    icon: Package,
    title: "Convenient\nOrder Management",
    description: "Track orders and manage your purchases with ease.",
  },
  {
    icon: Headset,
    title: "Customer\nSupport",
    description: "A supportive team to help you whenever you need it.",
  },
];

function About() {
  return (
    <main className="aumveda-about-page">
      {/* =====================================================
          HERO BANNER
      ===================================================== */}
      <section className="aumveda-about-hero">
        <div
          className="aumveda-about-hero__backdrop"
          style={{ backgroundImage: 'url("/images/about/about-hero.jpg")' }}
          aria-hidden="true"
        />
        <div className="aumveda-about-hero__scrim" aria-hidden="true" />

        <div className="aumveda-about-container aumveda-about-hero__inner">
          <div className="aumveda-about-hero__copy">
            <div className="aumveda-about-eyebrow-line">
              <span>ABOUT AUMVEDA</span>
              <i aria-hidden="true" />
            </div>

            <h1>
              Everyday Wellness,
              <br />
              All in One Place.
            </h1>

            <p>
              Discover a wide range of wellness, beauty, personal care and
              lifestyle products for your everyday needs.
            </p>

            <Link to="/products" className="aumveda-about-cta">
              <span>Explore Our Collections</span>
              <ArrowRight size={16} strokeWidth={2} />
            </Link>
          </div>
        </div>
      </section>

      <div className="aumveda-about-body">
        {/* =====================================================
            MORE CHOICES, MORE POSSIBILITIES
        ===================================================== */}
        <section className="aumveda-about-split-section">
          <div className="aumveda-about-container aumveda-about-split-grid">
            <div className="aumveda-about-photo-card">
              <img
                src="/images/about/about-collections.jpg"
                alt="Curated wellness, beauty and personal care bottles"
                loading="lazy"
              />
            </div>

            <div className="aumveda-about-bordered-copy">
              <span className="aumveda-about-kicker">ABOUT AUMVEDA</span>
              <h2>More Choices, More Possibilities</h2>
              <p>
                AUMVEDA is a curated online shopping destination that brings
                together a diverse range of products across wellness, beauty,
                personal care and lifestyle categories.
              </p>
            </div>
          </div>
        </section>

        {/* =====================================================
            A BETTER SHOPPING EXPERIENCE
        ===================================================== */}
        <section className="aumveda-about-approach-section">
          <div className="aumveda-about-container">
            <div className="aumveda-about-approach-card">
              <div
                className="aumveda-about-approach-card__media"
                style={{
                  backgroundImage: 'url("/images/about/about-approach.jpg")',
                }}
                aria-hidden="true"
              />
              <div
                className="aumveda-about-approach-card__mask"
                aria-hidden="true"
              />

              <div className="aumveda-about-approach-card__copy">
                <span className="aumveda-about-kicker">
                  OUR APPROACH TO QUALITY
                </span>
                <h2>A Better Shopping Experience</h2>
                <p>
                  We focus on a reliable and customer-friendly shopping
                  experience with clear product information, trusted brands and
                  a wide selection of quality products.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            CARE FOR YOU, INSIDE AND OUT
        ===================================================== */}
        <section className="aumveda-about-split-section">
          <div className="aumveda-about-container aumveda-about-split-grid">
            <div className="aumveda-about-photo-card">
              <img
                src="/images/about/about-lifestyle.jpg"
                alt="Mindful everyday wellness in natural sunlight"
                loading="lazy"
              />
            </div>

            <div className="aumveda-about-bordered-copy">
              <span className="aumveda-about-kicker">
                WELLNESS FOR EVERYDAY LIVING
              </span>
              <h2>Care for You, Inside and Out</h2>
              <p>
                From skincare and haircare to personal care, herbal wellness and
                everyday essentials — find products that fit your lifestyle and
                goals.
              </p>
            </div>
          </div>
        </section>

        {/* =====================================================
            WHY SHOP WITH AUMVEDA?
        ===================================================== */}
        <section className="aumveda-about-why-section">
          <div className="aumveda-about-container">
            <h2 className="aumveda-about-why-heading">
              Why Shop with AUMVEDA?
            </h2>

            <div className="aumveda-about-why-grid">
              {WHY_SHOP_ITEMS.map((item) => {
                const IconComponent = item.icon;
                return (
                  <article key={item.title} className="aumveda-about-why-item">
                    <div className="aumveda-about-why-icon">
                      <IconComponent size={24} strokeWidth={1.65} />
                    </div>
                    <h3>
                      {item.title.split("\n").map((line, index) => (
                        <span key={line}>
                          {line}
                          {index === 0 ? <br /> : null}
                        </span>
                      ))}
                    </h3>
                    <p>{item.description}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* =====================================================
            OUR PROMISE BANNER
        ===================================================== */}
        <section className="aumveda-about-promise-section">
          <div className="aumveda-about-container">
            <div className="aumveda-about-promise-card">
              <div
                className="aumveda-about-promise-card__media"
                style={{
                  backgroundImage: 'url("/images/about/about-promise.jpg")',
                }}
                aria-hidden="true"
              />
              <div
                className="aumveda-about-promise-card__scrim"
                aria-hidden="true"
              />

              <div className="aumveda-about-promise-card__copy">
                <h2>Our Promise</h2>
                <p>
                  To make product discovery and online shopping simple,
                  convenient and trustworthy, with a focus on quality,
                  transparency and a great customer experience.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default About;
