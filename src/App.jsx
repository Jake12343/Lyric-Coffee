import Navbar from './components/Navbar';
import Hero from './sections/Hero';
import Products from './sections/Products';
import Story from './sections/Story';
import WhyLyric from './sections/WhyLyric';
import Testimonials from './sections/Testimonials';
import Newsletter from './sections/Newsletter';
import Footer from './sections/Footer';

function App() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Navbar />
      <main>
        <Hero />
        <Products />
        <Story />
        <WhyLyric />
        <Testimonials />
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}

export default App;
