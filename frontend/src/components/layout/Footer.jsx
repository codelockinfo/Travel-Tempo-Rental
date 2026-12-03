import { Link } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { ROUTES } from '../../constants/routes';

export function Footer() {
  return (
    <footer className="hidden bg-secondary pb-6 pt-12 text-gray-300 lg:block">
      <div className="mx-auto max-w-[1240px] px-4">
        <div className="mb-8 grid grid-cols-[1.5fr_1fr_1fr_1fr] gap-8">
          <div>
            <div className="mb-3 flex items-center gap-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-secondary">
                <Truck size={20} />
              </div>
              <div>
                <div className="text-base font-bold leading-tight text-white">Happy Traveller</div>
                <div className="text-[11px] text-gray-400">Tempo Rental Near You</div>
              </div>
            </div>
            <p className="max-w-[300px] text-[13px] leading-relaxed">
              Find verified local Mini Tempos, Tata Ace, 12–17 Ft carriers, and Tempo Travellers across Surat, Gujarat with direct owner calling.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-[13px] font-bold text-white">Explore</h4>
            <ul className="flex flex-col gap-2 text-xs">
              <li><Link to={ROUTES.HOME} className="hover:text-white">Home</Link></li>
              <li><Link to={ROUTES.NEARBY_TEMPOS} className="hover:text-white">Nearby Tempos</Link></li>
              <li><Link to={ROUTES.SEARCH_FILTER} className="hover:text-white">Search &amp; Filter</Link></li>
              <li><Link to={ROUTES.REVIEWS} className="hover:text-white">Customer Reviews</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-[13px] font-bold text-white">For Owners</h4>
            <ul className="flex flex-col gap-2 text-xs">
              <li><Link to={ROUTES.ADD_TEMPO} className="hover:text-white">Add Your Tempo</Link></li>
              <li><Link to={ROUTES.MY_VEHICLES} className="hover:text-white">My Vehicles</Link></li>
              <li><Link to={ROUTES.SETTINGS} className="hover:text-white">Settings</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-[13px] font-bold text-white">Contact</h4>
            <ul className="flex flex-col gap-2 text-xs">
              <li>Surat, Gujarat 395009</li>
              <li>support@happytraveller.in</li>
              <li>+91 98765 43210</li>
            </ul>
          </div>
        </div>

        <div className="flex justify-between border-t border-neutral-800 pt-4 text-xs">
          <span>© {new Date().getFullYear()} Happy Traveller. All rights reserved.</span>
          <span>Made for Surat Tempo Owners &amp; Travellers</span>
        </div>
      </div>
    </footer>
  );
}
