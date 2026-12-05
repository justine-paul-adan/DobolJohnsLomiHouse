
import CustomerHeader from './components/customer/CustomerHeader.jsx';
import CustomerHero from './components/customer/CustomerHero.jsx';
import CustomerMenu from './components/customer/CustomerMenu.jsx';
import CustomerBenefits from './components/customer/CustomerBenefits.jsx';
import CustomerFooter from './components/customer/CustomerFooter.jsx';

function App() {
  return (
    <div className="app">
      <CustomerHeader />

      <main>
        <CustomerHero />
        <CustomerMenu />
        <CustomerBenefits />
      </main>

      <CustomerFooter />
    </div>
  );
}

export default App;
