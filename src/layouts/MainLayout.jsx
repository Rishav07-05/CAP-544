import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4EF] text-[#303331]">
      <Navbar />
      <main className="flex-1 animate-page-enter">{children}</main>
      <Footer />
    </div>
  );
}
