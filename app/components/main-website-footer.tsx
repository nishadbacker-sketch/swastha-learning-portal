const logoUrl = "/swastha-official-logo-transparent-20261216.png";

export default function MainWebsiteFooter() {
  return (
    <footer className="swastha-site-footer" aria-label="Swastha Learning Clinic footer">
      <div className="swastha-site-footer__inner">
        <section className="swastha-site-footer__about" aria-label="Swastha Learning Clinic">
          <a href="https://swasthalearning.com/#top" aria-label="Swastha Learning Clinic home" className="swastha-site-footer__logo-link">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt="Swastha Learning Clinic logo"
              width={300}
              height={79}
              loading="lazy"
              className="swastha-site-footer__logo"
            />
          </a>
        </section>

        <nav className="swastha-site-footer__links" aria-label="Footer quick links">
          <h3>Quick Links</h3>
          <ul>
            <li><a href="https://swasthalearning.com/#top">Home</a></li>
            <li><a href="https://swasthalearning.com/#appointment">Go to Free Assessment</a></li>
            <li><a href="https://swasthalearning.com/#appointment">Appointment Details</a></li>
            <li><a href="https://swasthalearning.com/#faq">FAQs</a></li>
          </ul>
        </nav>

        <section className="swastha-site-footer__contact" aria-label="Contact Swastha Learning Clinic">
          <h3>Contact Us</h3>
          <ul>
            <li><a href="tel:+919745333889">Call: +91 97453 33889</a></li>
            <li><a href="https://wa.me/919745333889" target="_blank" rel="noopener noreferrer">WhatsApp: +91 97453 33889</a></li>
            <li><a href="mailto:support@swasthalearning.com">support@swasthalearning.com</a></li>
            <li>
              <address className="swastha-site-footer__address">
                MXVQ+Q66, Perumbadappu,
                <span>Keralam 679580</span>
              </address>
            </li>
          </ul>
        </section>
        <section className="swastha-site-footer__assessment" aria-label="Free assessment">
          <h3>Start with a simple step</h3>
          <p>Tell us about your child and choose a preferred appointment time.</p>
          <a className="swastha-site-footer__action" href="https://swasthalearning.com/#appointment">Go to Free Assessment ↗</a>
        </section>
      </div>
      <div className="swastha-site-footer__bottom">
        <div>© 2026 Swastha Learning Clinic. All rights reserved.</div>
        <div className="swastha-site-footer__credit">
          <span className="swastha-site-footer__credit-label">Website Designed &amp; Developed by</span>
          <a
            className="swastha-site-footer__partner-link"
            href="https://www.crownstun.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Website designed and developed by CROWNSTUN Strategy Group"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="swastha-site-footer__partner-logo"
              src="/crownstun-marketing-partner.svg"
              alt="CROWNSTUN Strategy Group"
              width={86}
              height={55}
              loading="lazy"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
