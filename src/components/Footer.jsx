import { Link } from 'react-router-dom';

const COLS = [
  {
    title: 'EXPLORE',
    links: ['New Arrivals', 'Best Sellers', 'Necklaces', 'Earrings', 'Bracelets', 'Rings', 'Collections'],
  },
  {
    title: 'KNOW YOUR JEWELLERY',
    links: ['Metal Guide', 'Stone Guide', 'Care Instructions', 'Hallmarking', 'Certification'],
  },
  {
    title: 'CUSTOMER SERVICE',
    links: ['Track Order', 'Returns & Exchange', 'Shipping Policy', 'FAQ', 'Size Guide'],
  },
  {
    title: 'CONTACT US',
    links: ['support@estele.in', '+91 98765 43210', 'Mon–Sat: 10am–7pm', 'Live Chat'],
  },
];

export default function Footer() {
  return (
    <footer className="bg-[#1a1208] text-gray-300 pt-14 pb-6">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
        {COLS.map(col => (
          <div key={col.title}>
            <h4 className="text-[#b8860b] font-bold text-xs tracking-widest mb-4">{col.title}</h4>
            <ul className="space-y-2">
              {col.links.map(l => (
                <li key={l}>
                  <Link to="/" className="text-xs text-gray-400 hover:text-[#b8860b] transition-colors">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Social + bottom */}
      <div className="max-w-7xl mx-auto px-6 border-t border-gray-700 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-2xl font-serif font-bold text-[#b8860b]">Estele</p>
        <div className="flex gap-4">
          {['Instagram', 'Facebook', 'Pinterest', 'YouTube'].map(s => (
            <a key={s} href="/" className="text-xs text-gray-400 hover:text-[#b8860b] transition-colors">{s}</a>
          ))}
        </div>
        <p className="text-xs text-gray-500">© {new Date().getFullYear()} Estele. All rights reserved.</p>
      </div>
    </footer>
  );
}
