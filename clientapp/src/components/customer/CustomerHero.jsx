
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Utensils } from 'lucide-react';
import heroLomi from '../../assets/hero-lomi.webp';

function CustomerHero() {
  return (
    <section className="customer-hero">
      <div className="customer-hero-content">
        <span className="customer-hero-eyebrow">
          WELCOME TO DOBOL JOHN'S
        </span>

        <h1>
          Comfort Food,
          <span>Made with Love.</span>
        </h1>

        <p>
          Enjoy delicious lomi and your favorite Filipino
          comfort food, freshly prepared for you.
        </p>

        <div className="customer-hero-actions">
          <Link to="/#menu" className="customer-hero-button">
            <Utensils size={19} />
            Explore Our Menu
            <ArrowRight size={18} />
          </Link>

          <a
            href="#location"
            className="customer-hero-location-button"
          >
            <MapPin size={19} />
            View Our Location
          </a>
        </div>
      </div>

      <div className="customer-hero-image">
        <img src={heroLomi} alt="A bowl of delicious Dobol John's Lomi" />
      </div>
    </section>
  );
}

export default CustomerHero;
