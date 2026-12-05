
import { Link } from 'react-router-dom';
import { Phone, MapPin, Clock } from 'lucide-react';
import {
  FaFacebookF,
  FaYoutube,
  FaTiktok,
} from 'react-icons/fa';

import restaurantLogo from '../../assets/logo.webp';

function CustomerFooter() {
  return (
    <footer className="customer-footer">

      {/* Decorative Wave */}
      <div className="customer-footer-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 110" preserveAspectRatio="none">
          <path
            className="footer-wave-yellow"
            d="M0 45 C150 -5 250 90 400 48 S650 10 800 48 S1050 90 1200 42 S1350 10 1440 45 L1440 110 L0 110 Z"
          />
          <path
            className="footer-wave-red"
            d="M0 58 C150 8 250 103 400 61 S650 23 800 61 S1050 103 1200 55 S1350 23 1440 58 L1440 110 L0 110 Z"
          />
          <path
            className="footer-wave-black"
            d="M0 72 C150 22 250 117 400 75 S650 37 800 75 S1050 117 1200 69 S1350 37 1440 72 L1440 110 L0 110 Z"
          />
        </svg>
      </div>

      <div className="customer-footer-main">
        <div className="container customer-footer-grid">

          {/* Brand */}
          <div className="customer-footer-brand">
            <Link to="/" className="customer-footer-logo">
              <img src={restaurantLogo} alt="Dobol John's Lomi House" />
            </Link>

            <div className="customer-footer-brand-text">
              <h3>DOBOL JOHN'S<br />LOMI HOUSE</h3>
              <p>Serving delicious lomi with love.</p>
            </div>
          </div>

          {/* Contact */}
          <div className="customer-footer-column">
            <h4>Contact Us</h4>

            <p>
              <Phone size={17} />
              <span>Contact details to be added</span>
            </p>

            <p>
              <FaFacebookF size={17} />
              <span>Facebook page to be added</span>
            </p>
          </div>

          {/* Location */}
          <div className="customer-footer-column">
            <h4>Our Location</h4>

            <p>
              <MapPin size={19} />
              <span>Restaurant address to be added</span>
            </p>
          </div>

          {/* Hours */}
          <div className="customer-footer-column">
            <h4>Operating Hours</h4>

            <p>
              <Clock size={19} />
              <span>Business hours to be added</span>
            </p>
          </div>

          {/* Social Media */}
          <div className="customer-footer-column customer-footer-social">
            <h4>Follow Us</h4>

            <div className="customer-footer-socials">
              <a href="#facebook" aria-label="Facebook">
                <FaFacebookF />
              </a>

              <a href="#youtube" aria-label="YouTube">
                <FaYoutube />
              </a>

              <a href="#tiktok" aria-label="TikTok">
                <FaTiktok />
              </a>
            </div>
          </div>

          {/* Decorative Lomi Bowl */}
          <div className="customer-footer-bowl" aria-hidden="true">
            <svg viewBox="0 0 220 180" fill="none">
              <g stroke="currentColor" strokeWidth="2.5" opacity="0.55">
                <path d="M25 75 C45 125 175 125 195 75" />
                <path d="M25 75 C60 55 160 55 195 75" />
                <path d="M35 82 C70 100 150 100 185 82" />
                <path d="M45 110 C60 155 160 155 175 110" />
                <path d="M85 54 C65 30 100 25 83 5" />
                <path d="M115 55 C95 28 135 24 115 3" />
                <path d="M145 56 C130 32 165 25 148 8" />
                <path d="M55 72 C80 45 140 45 165 72" />
                <path d="M65 73 C90 90 130 90 155 73" />
                <path d="M75 67 C90 53 125 55 140 69" />
              </g>
            </svg>
          </div>

        </div>

        <div className="customer-footer-bottom">
          <p>
            © {new Date().getFullYear()} Dobol John's Lomi House.
            All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default CustomerFooter;
