
import {
  Utensils,
  BadgeCheck,
  Truck,
  Heart,
} from 'lucide-react';

function CustomerBenefits() {
  const benefits = [
    {
      icon: Utensils,
      title: 'Delicious Food',
      description: 'Enjoy flavorful meals prepared with care.',
    },
    {
      icon: BadgeCheck,
      title: 'Quality Ingredients',
      description: 'We use quality ingredients in every dish.',
    },
    {
      icon: Truck,
      title: 'Fast and Friendly Services',
      description: 'We make every ordering experience easy.',
    },
    {
      icon: Heart,
      title: 'A Taste of Home',
      description: 'Comfort food that brings people together.',
    },
  ];

  return (
    <section className="customer-benefits">
      <div className="container customer-benefits-grid">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;

          return (
            <div className="customer-benefit-item" key={benefit.title}>
              <div className="customer-benefit-icon">
                <Icon size={32} strokeWidth={2} />
              </div>

              <div className="customer-benefit-content">
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default CustomerBenefits;
